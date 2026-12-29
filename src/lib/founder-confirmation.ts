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
// Vercel). The new confirmation switches together with the founder form's new
// questions (see next.config.ts):
//
//   - live site: shown only when all four wordings are final (the three form
//     wordings and this one). Otherwise founders see and get exactly today's
//     form and today's confirmation, on the page and by e-mail.
//   - previews: shown. If this wording is not set, it is marked as a
//     placeholder and the page sentences stand in for the e-mail wording.
//
// next.config.ts decides the mode once per build and the page and the e-mail
// both read that one decision. To switch on: put the final wording in all
// four live settings, then redeploy.
export type FounderConfirmationMode = "today" | "placeholder" | "final";
