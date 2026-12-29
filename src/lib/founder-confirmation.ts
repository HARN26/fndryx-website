// What a founder sees after signing up: on the page (src/components/JoinForm.tsx)
// and in the confirmation e-mail (src/app/api/founder-forge/route.ts).
// Program and investor confirmations are not here and do not change.

// The new confirmation on the page. Approved wording, word for word.
export const FOUNDER_CONFIRMATION_HEADING = "You’re signed up.";
export const FOUNDER_CONFIRMATION_SENTENCES = [
  "Your invitation, with a personal code, arrives by e-mail within a day.",
  "It comes from founders@notify.fndryx.io, so check your spam folder if you do not see it.",
  "The assessment takes about 10 minutes.",
] as const;

// The e-mail wording is a setting, FOUNDER_CONFIRMATION_EMAIL_WORDING (in
// Vercel). Until it holds final wording, the new confirmation is a placeholder:
//
//   - live site: hidden. Founders see and get exactly today's confirmation,
//     on the page and by e-mail.
//   - previews: shown, marked as a placeholder, with the page sentences
//     standing in for the e-mail wording.
//
// The page and the e-mail always switch together: next.config.ts decides the
// mode once per build and both read that one decision. To switch on: put the
// final wording in the live setting, then redeploy.
export type FounderConfirmationMode = "today" | "placeholder" | "final";

// Empty, the placeholder marker, "Wording to come" or any square bracket
// counts as not set.
export function isWordingSet(value: string | undefined): boolean {
  const v = (value ?? "").trim();
  if (v === "") return false;
  if (v.includes("[") || v.includes("]")) return false;
  if (/placeholder|wording to come/i.test(v)) return false;
  return true;
}

// Previews (VERCEL_ENV "preview" or "development") show the placeholder.
// Everywhere else, including when Vercel does not say which copy of the site
// this is, an unset wording keeps today's confirmation: the same rule as the
// founder form (src/lib/founder-form-settings.ts).
export function founderConfirmationMode(options: {
  preview: boolean;
  wording: string | undefined;
}): FounderConfirmationMode {
  if (isWordingSet(options.wording)) return "final";
  return options.preview ? "placeholder" : "today";
}
