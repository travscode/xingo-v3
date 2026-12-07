import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requirePlatformAdmin } from "./model/auth";
import { getAppSettings, newUserFreeMinutes } from "./model/settings";
import { NEW_USER_FREE_MINUTES_MAX, NEW_USER_FREE_MINUTES_MIN, isMinutesInRange } from "../lib/plans";

/** Admin-editable settings (D-059). */

export const get = query({
  args: {},
  handler: async (ctx) => {
    await requirePlatformAdmin(ctx);
    const row = await getAppSettings(ctx);
    return { newUserFreeMinutes: await newUserFreeMinutes(ctx), updatedAt: row?.updatedAt ?? null };
  },
});

/** Free minutes for accounts created from now on. Existing accounts keep what they got. */
export const setNewUserFreeMinutes = mutation({
  args: { minutes: v.number() },
  handler: async (ctx, args) => {
    const admin = await requirePlatformAdmin(ctx);
    if (!isMinutesInRange(args.minutes, NEW_USER_FREE_MINUTES_MIN, NEW_USER_FREE_MINUTES_MAX)) {
      throw new ConvexError("FREE_MINUTES_INVALID");
    }

    const fields = { newUserFreeMinutes: args.minutes, updatedAt: new Date().toISOString(), updatedByClerkId: admin.clerkId };
    const row = await getAppSettings(ctx);
    if (row) await ctx.db.patch(row._id, fields);
    else await ctx.db.insert("appSettings", fields);
    return { minutes: args.minutes };
  },
});
