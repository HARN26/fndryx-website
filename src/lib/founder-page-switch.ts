// Whether the founder page (/founders) is published.
//
// It follows the new founder sign-up: published when the sign-up is ON (all
// four wordings set: the form's three and the confirmation's), and on every
// preview. On the live site while the sign-up is OFF:
//
//   - /founders answers "page not found";
//   - the home page keeps today's founder form and today's text;
//   - nothing links to /founders. Every link that would falls back to what it
//     did before the founder page.
//
// next.config.ts decides this once per build (FNDRYX_FOUNDER_PAGE), with the
// sign-up itself, so the page, the links and the form can never disagree.
// The founder page's own two wordings do not affect it: each hides only its
// own line (src/lib/founder-placeholders.ts).

export const FOUNDER_PAGE_ON = process.env.FNDRYX_FOUNDER_PAGE === "on";

// Where a "For founders" link goes: the founder page when it is published,
// the home page (as before) when it is not.
export const FOR_FOUNDERS_HREF = FOUNDER_PAGE_ON ? "/founders" : "/";
