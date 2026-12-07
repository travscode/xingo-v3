import { v } from "convex/values";
import { formatLanguageName } from "../lib/languages";
import { LEGAL_VERSION } from "../lib/legal";
import {
  internalMutation,
  internalQuery,
  mutation,
  query,
  type MutationCtx,
} from "./_generated/server";
import {
  getClerkIdFromIdentity,
  getUserByClerkId,
  requireUser,
} from "./model/auth";
import { getEntitlement } from "./model/entitlements";
import { activateInvitesForUser } from "./model/orgs";
import { applyBetaInviteForEmail } from "./model/beta";
import { queueEmail } from "./model/notify";
import { newUserFreeMinutes } from "./model/settings";
import { marketplaceOpenFor } from "./model/courses";
import { isHeardAboutId } from "../lib/heard-about";

const languagePreference = v.object({
  sourceLanguage: v.string(),
  targetLanguage: v.string(),
});

const platformRole = v.union(
  v.literal("interpreter"),
  v.literal("student"),
  v.literal("organization_admin"),
  v.literal("platform_admin"),
);

const subscriptionStatus = v.union(
  v.literal("free"),
  v.literal("professional"),
  v.literal("organization"),
);

/**
 * Applies a pending admin invite (role) to a user. `verifiedEmail` must come from
 * the Clerk identity token, never from client arguments.
 */
async function applyPendingInvite(ctx: MutationCtx, clerkId: string, verifiedEmail: string) {
  const invites = await ctx.db
    .query("invites")
    .withIndex("by_email", (q) => q.eq("email", verifiedEmail))
    .collect();
  const invite = invites
    .filter((candidate) => candidate.status === "pending")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];

  if (!invite) {
    return;
  }

  const user = await getUserByClerkId(ctx, clerkId);

  if (!user) {
    return;
  }

  const now = new Date().toISOString();
  await ctx.db.patch(user._id, { role: invite.role, updatedAt: now });
  await ctx.db.patch(invite._id, { status: "accepted", acceptedAt: now });
}

function cleanLanguagePairs(
  pairs: Array<{ sourceLanguage: string; targetLanguage: string }>,
) {
  return pairs
    .map((pair) => ({
      sourceLanguage: formatLanguageName(pair.sourceLanguage),
      targetLanguage: formatLanguageName(pair.targetLanguage),
    }))
    .filter((pair) => pair.sourceLanguage && pair.targetLanguage)
    .slice(0, 10);
}

export const current = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      return null;
    }

    return getUserByClerkId(ctx, getClerkIdFromIdentity(identity));
  },
});

/**
 * Everything the app shell needs about the signed-in user in one subscription:
 * profile, plan and remaining practice minutes.
 */
export const me = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      return null;
    }

    const user = await getUserByClerkId(ctx, getClerkIdFromIdentity(identity));

    if (!user) {
      return null;
    }

    return {
      user,
      entitlement: await getEntitlement(ctx, user),
      /** Marketplace links and pages show only when this is true (D-043). */
      marketplaceOpen: marketplaceOpenFor(user),
    };
  },
});

/**
 * Creates or refreshes the signed-in user's profile from their Clerk identity.
 *
 * Roles are never accepted from the client; they are changed only through
 * `users:setRole` (internal, run from the Convex dashboard or CLI).
 */
export const syncCurrentUser = mutation({
  args: {
    email: v.string(),
    name: v.string(),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Not authenticated");
    }

    const clerkId = getClerkIdFromIdentity(identity);
    const existing = await getUserByClerkId(ctx, clerkId);
    const now = new Date().toISOString();
    const verifiedEmail =
      identity.email && identity.emailVerified !== false ? identity.email.trim().toLowerCase() : null;
    const email = (verifiedEmail ?? args.email).trim().toLowerCase();
    const name = args.name.trim().slice(0, 120) || "Interpreter";

    if (existing) {
      if (
        existing.email !== email ||
        existing.name !== name ||
        existing.imageUrl !== args.imageUrl ||
        existing.emailVerified !== Boolean(verifiedEmail)
      ) {
        await ctx.db.patch(existing._id, {
          email: email || existing.email,
          emailVerified: Boolean(verifiedEmail),
          name,
          imageUrl: args.imageUrl ?? existing.imageUrl,
          updatedAt: now,
        });
      }

      if (verifiedEmail) {
        await applyPendingInvite(ctx, clerkId, verifiedEmail);
        await activateInvitesForUser(ctx, clerkId, verifiedEmail);
        if (!existing.betaCohort) await applyBetaInviteForEmail(ctx, clerkId, verifiedEmail);
      }

      return { created: false };
    }

    const freeMinutes = await newUserFreeMinutes(ctx);
    await ctx.db.insert("users", {
      clerkId,
      email,
      emailVerified: Boolean(verifiedEmail),
      name,
      imageUrl: args.imageUrl,
      role: "interpreter",
      subscriptionStatus: "free",
      languagePreferences: [],
      freeMinutes,
      createdAt: now,
      updatedAt: now,
    });

    if (verifiedEmail) {
      await applyPendingInvite(ctx, clerkId, verifiedEmail);
      await activateInvitesForUser(ctx, clerkId, verifiedEmail);
      await applyBetaInviteForEmail(ctx, clerkId, verifiedEmail);
    }

    await queueEmail(ctx, { clerkId, email: { kind: "welcome", freeMinutes }, dedupeKey: `welcome-${clerkId}` });

    return { created: true };
  },
});

export const updateLanguagePreferences = mutation({
  args: {
    languagePreferences: v.array(languagePreference),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);

    await ctx.db.patch(user._id, {
      languagePreferences: cleanLanguagePairs(args.languagePreferences),
      updatedAt: new Date().toISOString(),
    });

    return { ok: true };
  },
});

/** Saves the answers from the first-run welcome flow. */
export const completeOnboarding = mutation({
  args: {
    practiceGoal: v.string(),
    languagePair: languagePreference,
    heardAbout: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const [pair] = cleanLanguagePairs([args.languagePair]);

    if (!pair) {
      throw new Error("Choose a language pair to continue.");
    }

    const otherPairs = (user.languagePreferences ?? []).filter(
      (existing) =>
        existing.sourceLanguage.toLowerCase() !== pair.sourceLanguage.toLowerCase() ||
        existing.targetLanguage.toLowerCase() !== pair.targetLanguage.toLowerCase(),
    );
    const now = new Date().toISOString();

    await ctx.db.patch(user._id, {
      practiceGoal: args.practiceGoal.trim().slice(0, 60),
      languagePreferences: [pair, ...otherPairs].slice(0, 10),
      onboardedAt: user.onboardedAt ?? now,
      // First answer wins; unknown values are ignored rather than stored.
      ...(args.heardAbout && isHeardAboutId(args.heardAbout) && !user.heardAbout ? { heardAbout: args.heardAbout } : {}),
      updatedAt: now,
    });

    return { ok: true };
  },
});

/**
 * "How did you hear about XINGO?", asked on the setting-up screen after onboarding
 * (D-055). First answer wins; unknown values are ignored.
 */
export const setHeardAbout = mutation({
  args: { heardAbout: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    if (!isHeardAboutId(args.heardAbout) || user.heardAbout) return { saved: false };
    await ctx.db.patch(user._id, { heardAbout: args.heardAbout, updatedAt: new Date().toISOString() });
    return { saved: true };
  },
});

/** Records that the user read and accepted the current Terms and Privacy Policy. */
export const acceptTerms = mutation({
  args: { version: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);

    // Only the current version can be accepted; an old tab can't record a stale one.
    if (args.version !== LEGAL_VERSION) {
      throw new Error("These terms have been updated. Reload the page to see the latest version.");
    }

    const now = new Date().toISOString();
    await ctx.db.patch(user._id, { termsVersion: LEGAL_VERSION, termsAcceptedAt: now, updatedAt: now });
    return { ok: true };
  },
});

/** Applies a pending invite to an existing account (invited after signing up). */
export const applyInviteForEmail = internalMutation({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const email = args.email.trim().toLowerCase();
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();

    if (user?.emailVerified) {
      await applyPendingInvite(ctx, user.clerkId, email);
    }
  },
});

export const getByClerkIdInternal = internalQuery({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => getUserByClerkId(ctx, args.clerkId),
});

export const getByStripeCustomerIdInternal = internalQuery({
  args: { stripeCustomerId: v.string() },
  handler: async (ctx, args) =>
    ctx.db
      .query("users")
      .withIndex("by_stripeCustomerId", (q) =>
        q.eq("stripeCustomerId", args.stripeCustomerId),
      )
      .unique(),
});

/**
 * Promotes or demotes a user. Run from the Convex dashboard or CLI, e.g.
 * `npx convex run users:setRole '{"email":"you@example.com","role":"platform_admin"}'`
 */
export const setRole = internalMutation({
  args: { email: v.string(), role: platformRole },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email.trim().toLowerCase()))
      .unique();

    if (!user) {
      throw new Error(`No user with email ${args.email}`);
    }

    await ctx.db.patch(user._id, {
      role: args.role,
      updatedAt: new Date().toISOString(),
    });

    return { ok: true, clerkId: user.clerkId };
  },
});

export const setStripeCustomerId = internalMutation({
  args: { clerkId: v.string(), stripeCustomerId: v.string() },
  handler: async (ctx, args) => {
    const user = await getUserByClerkId(ctx, args.clerkId);

    if (!user) {
      throw new Error("User not found");
    }

    await ctx.db.patch(user._id, {
      stripeCustomerId: args.stripeCustomerId,
      updatedAt: new Date().toISOString(),
    });
  },
});

/** Applies a Stripe subscription state change. Called only from the webhook. */
export const applySubscription = internalMutation({
  args: {
    clerkId: v.optional(v.string()),
    stripeCustomerId: v.optional(v.string()),
    stripeSubscriptionId: v.optional(v.string()),
    stripeSubscriptionStatus: v.optional(v.string()),
    subscriptionStatus,
    /** When a cancelled subscription ends (ISO). Absent = not cancelling; null = resumed. */
    cancelAt: v.optional(v.union(v.string(), v.null())),
  },
  handler: async (ctx, args) => {
    let user = args.clerkId ? await getUserByClerkId(ctx, args.clerkId) : null;

    if (!user && args.stripeCustomerId) {
      user = await ctx.db
        .query("users")
        .withIndex("by_stripeCustomerId", (q) =>
          q.eq("stripeCustomerId", args.stripeCustomerId!),
        )
        .unique();
    }

    if (!user) {
      return { updated: false };
    }

    const before = { plan: user.subscriptionStatus, stripeStatus: user.stripeSubscriptionStatus, cancelAt: user.subscriptionCancelAt };
    const subscriptionId = args.stripeSubscriptionId ?? user.stripeSubscriptionId ?? "none";

    await ctx.db.patch(user._id, {
      subscriptionStatus: args.subscriptionStatus,
      stripeCustomerId: args.stripeCustomerId ?? user.stripeCustomerId,
      stripeSubscriptionId: args.stripeSubscriptionId ?? user.stripeSubscriptionId,
      stripeSubscriptionStatus:
        args.stripeSubscriptionStatus ?? user.stripeSubscriptionStatus,
      ...(args.cancelAt !== undefined ? { subscriptionCancelAt: args.cancelAt ?? undefined } : {}),
      updatedAt: new Date().toISOString(),
    });

    // Customer emails for real changes only (Stripe sends overlapping events).
    const clerkId = user.clerkId;
    const failing = (status?: string) => status === "past_due" || status === "unpaid";
    if (before.plan !== "professional" && args.subscriptionStatus === "professional") {
      await queueEmail(ctx, { clerkId, email: { kind: "pro_started" }, dedupeKey: `pro_started-${subscriptionId}` });
    } else if (before.plan === "professional" && args.subscriptionStatus === "free") {
      await queueEmail(ctx, { clerkId, email: { kind: "pro_ended" }, dedupeKey: `pro_ended-${subscriptionId}` });
    }
    if (args.subscriptionStatus === "professional" && failing(args.stripeSubscriptionStatus) && !failing(before.stripeStatus)) {
      await queueEmail(ctx, {
        clerkId,
        email: { kind: "payment_failed" },
        dedupeKey: `payment_failed-${subscriptionId}-${new Date().toISOString().slice(0, 10)}`,
      });
    }
    if (args.cancelAt && args.cancelAt !== before.cancelAt && args.subscriptionStatus === "professional") {
      await queueEmail(ctx, {
        clerkId,
        email: { kind: "pro_cancelling", endsAt: args.cancelAt },
        dedupeKey: `pro_cancelling-${subscriptionId}-${args.cancelAt}`,
      });
    }

    return { updated: true };
  },
});
