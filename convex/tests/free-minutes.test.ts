import { describe, expect, test, vi } from "vitest";
import { api } from "../_generated/api";
import { getEntitlement } from "../model/entitlements";
import { NEW_USER_FREE_MINUTES_MAX, plans } from "../../lib/plans";
import { seedUser, setup } from "./setup.helpers";

type T = ReturnType<typeof setup>;

async function signUp(t: T, clerkId: string) {
  const as = t.withIdentity({ subject: clerkId, tokenIdentifier: `test|${clerkId}` });
  await as.mutation(api.users.syncCurrentUser, { email: `${clerkId}@example.com`, name: clerkId });
  return t.run(async (ctx) => {
    const user = (await ctx.db.query("users").withIndex("by_clerkId", (q) => q.eq("clerkId", clerkId)).unique())!;
    return { user, entitlement: await getEntitlement(ctx, user) };
  });
}

describe("free minutes for new accounts (D-059)", () => {
  test("default to the Free plan's minutes", async () => {
    vi.useFakeTimers();
    const t = setup();
    const { user, entitlement } = await signUp(t, "first");
    expect(user.freeMinutes).toBe(plans.free.monthlyMinutes);
    expect(entitlement.remainingMinutes).toBe(plans.free.monthlyMinutes);
    vi.useRealTimers();
  });

  test("an admin change applies to new accounts only", async () => {
    vi.useFakeTimers();
    const t = setup();
    const admin = await seedUser(t, "admin", { role: "platform_admin" });
    await seedUser(t, "older");
    await admin.mutation(api.settings.setNewUserFreeMinutes, { minutes: 12 });
    expect((await admin.query(api.settings.get, {})).newUserFreeMinutes).toBe(12);

    const { user, entitlement } = await signUp(t, "newer");
    expect(user.freeMinutes).toBe(12);
    expect(entitlement.allowanceRemaining).toBe(12);

    const older = await t.run(async (ctx) => {
      const row = (await ctx.db.query("users").withIndex("by_clerkId", (q) => q.eq("clerkId", "older")).unique())!;
      return getEntitlement(ctx, row);
    });
    expect(older.allowanceRemaining).toBe(plans.free.monthlyMinutes);
    vi.useRealTimers();
  });

  test("only admins can change it, within 1 to 15 whole minutes", async () => {
    const t = setup();
    const admin = await seedUser(t, "admin", { role: "platform_admin" });
    const learner = await seedUser(t, "learner");
    await expect(learner.mutation(api.settings.setNewUserFreeMinutes, { minutes: 10 })).rejects.toThrow();
    for (const minutes of [0, NEW_USER_FREE_MINUTES_MAX + 1, 7.5]) {
      await expect(admin.mutation(api.settings.setNewUserFreeMinutes, { minutes })).rejects.toThrow("FREE_MINUTES_INVALID");
    }
    await admin.mutation(api.settings.setNewUserFreeMinutes, { minutes: NEW_USER_FREE_MINUTES_MAX });
  });
});
