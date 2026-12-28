// What a founder sees after signing up: on the page (src/components/JoinForm.tsx)
// and in the confirmation e-mail (src/app/api/founder-forge/route.ts).
// Program and investor confirmations are not here and do not change.

// On the page. Approved wording, word for word.
export const FOUNDER_CONFIRMATION_HEADING = "You’re signed up.";
export const FOUNDER_CONFIRMATION_SENTENCES = [
  "Your invitation, with a personal code, arrives by e-mail within a day.",
  "It comes from founders@notify.fndryx.io, so check your spam folder if you do not see it.",
  "The assessment takes about 10 minutes.",
] as const;

// In the e-mail. PLACEHOLDER: this wording is not final.
//
// While FOUNDER_EMAIL_IS_PLACEHOLDER is true:
//   - every founder confirmation e-mail opens with the line below, so a test
//     e-mail from a preview is plainly marked;
//   - a build of the live site stops with an error (see next.config.ts), so
//     the placeholder can never reach fndryx.io. Previews and checks still
//     build.
// When the wording is final: put it in FOUNDER_EMAIL_SENTENCES and set the
// flag to false, in the same change.
export const FOUNDER_EMAIL_IS_PLACEHOLDER = true;
export const FOUNDER_EMAIL_PLACEHOLDER_LINE =
  "[PLACEHOLDER: the wording of this e-mail is not final.]";
export const FOUNDER_EMAIL_SENTENCES: readonly string[] =
  FOUNDER_CONFIRMATION_SENTENCES;
