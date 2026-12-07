import { ConvexError } from "convex/values";
import { BETA_MAX_MINUTES, NEW_USER_FREE_MINUTES_MAX, NEW_USER_FREE_MINUTES_MIN } from "./plans";

export type AppErrorCode =
  | "PREMIUM_REQUIRED"
  | "OUT_OF_MINUTES"
  | "BILLING_NOT_CONFIGURED"
  | "ALREADY_SUBSCRIBED"
  | "NO_BILLING_ACCOUNT"
  | "VOICE_NOT_CONFIGURED"
  | "VOICE_UNAVAILABLE"
  | "MIC_BLOCKED"
  | "MIC_NOT_FOUND"
  | "EMAIL_NOT_CONFIGURED"
  | "COURSE_UNAVAILABLE"
  | "COURSE_COMING_SOON"
  | "MARKETPLACE_CLOSED"
  | "PREVIEW_MODE"
  | "COURSE_INCOMPLETE"
  | "GUIDELINES_REQUIRED"
  | "PAYOUTS_NOT_CONFIGURED"
  | "ALREADY_REPORTED"
  | "TERMS_REQUIRED"
  | "RATING_NEEDS_PRACTICE"
  | "RATING_NOT_ALLOWED"
  | "ACCOUNT_PAUSED"
  | "ORG_NOT_FOUND"
  | "ORG_FORBIDDEN"
  | "ORG_LIMIT"
  | "ORG_LAST_OWNER"
  | "ORG_INVITE_INVALID"
  | "ORG_TOO_MANY_INVITES"
  | "ORG_MINUTES_INVALID"
  | "FREE_MINUTES_INVALID"
  | "BETA_MINUTES_INVALID"
  | "HANDLE_INVALID"
  | "HANDLE_TAKEN"
  | "FEATURE_INVALID"
  | "BETA_ONLY"
  | "BETA_INVITE_INVALID"
  | "BETA_INVITE_USED"
  | "FEEDBACK_EMPTY"
  | "DICTATION_FAILED"
  | "EMAIL_SUBJECT_REQUIRED"
  | "EMAIL_BODY_REQUIRED"
  | "EMAIL_LINK_INVALID"
  | "EMAIL_TOO_LONG"
  | "SURVEY_INVALID";

const messages: Record<AppErrorCode, string> = {
  BETA_ONLY: "This is only available to private beta testers.",
  BETA_INVITE_INVALID: "This invite link isn't valid. Check you used the full link from your email.",
  BETA_INVITE_USED: "This invite has already been used by another account. Sign in with that account, or ask us for a new invite.",
  FEEDBACK_EMPTY: "Write or say something first.",
  DICTATION_FAILED: "We couldn't turn that into text. Please try again, or type your feedback.",
  EMAIL_SUBJECT_REQUIRED: "Add a subject line.",
  EMAIL_BODY_REQUIRED: "The email needs some text.",
  EMAIL_LINK_INVALID: "The button needs a link that starts with / (a XINGO page) or https://.",
  EMAIL_TOO_LONG: "That's too long. Shorten the subject, preview text, button or body.",
  SURVEY_INVALID: "Please answer all five questions.",
  COURSE_UNAVAILABLE: "This course isn't available right now. It may have been unpublished by its creator.",
  COURSE_COMING_SOON: "This course is coming soon. For now you can practise NAATI CCL.",
  MARKETPLACE_CLOSED: "The marketplace isn't open yet.",
  PREVIEW_MODE: "You're previewing as a member, so nothing is charged. Exit the preview to buy for real.",
  COURSE_INCOMPLETE: "Add a title, a one-line summary and at least one scenario before publishing.",
  GUIDELINES_REQUIRED: "Please confirm the creator guidelines before publishing.",
  PAYOUTS_NOT_CONFIGURED: "Payouts aren't switched on yet. Your earnings are safe and will be paid once they are.",
  RATING_NEEDS_PRACTICE: "Finish a session in this course first, then you can rate it.",
  RATING_NOT_ALLOWED: "You can't rate your own course.",
  ORG_NOT_FOUND: "We couldn't find that organisation or collection.",
  ORG_FORBIDDEN: "You don't have permission to do that for this organisation.",
  ORG_LIMIT: "You can own up to 5 organisations. Email hello@xingo.ai if you need more.",
  ORG_LAST_OWNER: "An organisation needs at least one owner. Make someone else an owner first.",
  ORG_INVITE_INVALID: "This invitation is no longer valid. Ask the organisation to send a new one.",
  ORG_TOO_MANY_INVITES: "You can invite up to 200 people at a time.",
  FREE_MINUTES_INVALID: `Enter whole minutes from ${NEW_USER_FREE_MINUTES_MIN} to ${NEW_USER_FREE_MINUTES_MAX}.`,
  BETA_MINUTES_INVALID: `Enter whole minutes from 1 to ${BETA_MAX_MINUTES}.`,
  ORG_MINUTES_INVALID: "Enter a monthly minute pool between 0 and 100,000.",
  HANDLE_INVALID: "Use 3–30 lowercase letters, numbers, dots, dashes or underscores, and a name.",
  HANDLE_TAKEN: "That handle is taken. Try another.",
  FEATURE_INVALID: "Add a title and a link that starts with / or https://.",
  ACCOUNT_PAUSED: "Practice is paused on your account. Email hello@xingo.ai and we'll sort it out.",
  TERMS_REQUIRED: "Please accept the Terms of Service and Privacy Policy to continue.",
  ALREADY_REPORTED: "Thanks, you've already reported this course. We'll review it.",
  PREMIUM_REQUIRED: "This dialogue is part of a premium course. Upgrade or buy a minute pack to unlock it.",
  OUT_OF_MINUTES: "You've used all your practice minutes. Top up to keep going.",
  BILLING_NOT_CONFIGURED: "Payments aren't switched on yet. Please try again soon.",
  ALREADY_SUBSCRIBED: "You already have Pro. Manage it from Plan & billing.",
  NO_BILLING_ACCOUNT: "You don't have any purchases yet.",
  VOICE_NOT_CONFIGURED:
    "Voice practice is switched off on our side right now (server configuration). You haven't been charged — please try again a little later.",
  VOICE_UNAVAILABLE:
    "We couldn't reach the voice service. You haven't been charged. Check your connection and try again in a moment.",
  MIC_BLOCKED:
    "Your browser is blocking the microphone. Click the camera/mic icon in the address bar, allow the microphone, then start again.",
  EMAIL_NOT_CONFIGURED:
    "Email sending isn't set up yet: add RESEND_API_KEY and EMAIL_FROM_ADDRESS to Convex (see docs/runbooks/email-setup.md).",
  MIC_NOT_FOUND: "We couldn't find a microphone. Plug in a headset or check your sound settings, then start again.",
};

export function getErrorCode(error: unknown): AppErrorCode | null {
  if (error instanceof DOMException || (error instanceof Error && /Permission|NotAllowed/i.test(error.name))) {
    if (error.name === "NotAllowedError" || error.name === "SecurityError") return "MIC_BLOCKED";
    if (error.name === "NotFoundError" || error.name === "NotReadableError") return "MIC_NOT_FOUND";
  }

  if (error instanceof ConvexError && typeof error.data === "string" && error.data in messages) {
    return error.data as AppErrorCode;
  }

  return null;
}

/** A sentence safe to show a learner. */
export function friendlyError(error: unknown, fallback = "Something went wrong. Please try again.") {
  const code = getErrorCode(error);

  if (code) {
    return messages[code];
  }

  if (error instanceof ConvexError && typeof error.data === "string") {
    return error.data;
  }

  return fallback;
}
