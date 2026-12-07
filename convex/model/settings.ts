import type { MutationCtx, QueryCtx } from "../_generated/server";
import { plans } from "../../lib/plans";

/** The single settings row, or null before an admin first saves one (D-059). */
export async function getAppSettings(ctx: QueryCtx | MutationCtx) {
  return ctx.db.query("appSettings").first();
}

/** One-time Free minutes a brand-new account gets right now. */
export async function newUserFreeMinutes(ctx: QueryCtx | MutationCtx) {
  return (await getAppSettings(ctx))?.newUserFreeMinutes ?? plans.free.monthlyMinutes;
}
