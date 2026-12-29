# The founder page

fndryx.io/founders. The visible text is the approved copy, word for word. The home page, the Programs page and the Summit page send founders here. The sign-up form at the bottom is the site's existing form, set to founders only.

## When the page is published

The founder page follows the new founder sign-up (the sign-up form's three wordings and the confirmation's e-mail wording, four settings in all).

- **New sign-up ON** (all four set), **and on every preview:** the page is published, and the home page, the Programs page and the rest of the site link to it.
- **New sign-up OFF on the live site** (any of the four missing): /founders answers "page not found", and nothing links to it. The home page keeps today's founder form and today's text, and every "For founders" link goes to the home page, as before.

The page's own two wordings (below) never switch the page off: each hides only its own line.

The build log's one line ends with `founder page: PUBLISHED` or `founder page: NOT PUBLISHED`.

## Settings

| Setting | What it does | When it is empty |
|---|---|---|
| `SUMMIT_TICKET_LINK` | The ticket page's full address, starting `https://`. The same setting as the Summit page. The "Reserve now" button opens it in a new tab. | The Summit section is left off the page. |
| `SUMMIT_SALES_CLOSED` | `on` takes the Summit section off this page. The same setting as the Summit page. | Off: the section shows, as long as the ticket link is set. |
| `FOUNDERS_WHO_SEES_WORDING` | The answer to "Who sees my answers?", exactly as it should read. | Placeholder (below). |
| `FOUNDERS_ELIGIBILITY_WORDING` | The small line under the cost sentence at the top of the page, exactly as it should read. | Placeholder (below). |

A ticket link that is not a full `https://` address, or that contains a square bracket, counts as empty. There is no date logic: after the Summit, turn `SUMMIT_SALES_CLOSED` on.

## Placeholders

While a wording setting is empty, its item is a placeholder. A value that holds a square bracket, "placeholder" or "wording to come" counts as empty.

- **Live site:** the item is left off the page. For "Who sees my answers?", the question and its answer both go, and the other questions close up.
- **Previews:** the drafted text shows, with a note saying it is a placeholder. Only a Vercel preview counts as one: a build that does not say which copy of the site it is treats the item as live, and hides it.

Each live build prints one line in the build log that names every placeholder still hidden across the site: the sign-up form's, the confirmation's and these two. For example `placeholders hidden: founders-who-sees, founders-eligibility`, or `placeholders hidden: none` once everything is set.

| Short name | Item | Setting |
|---|---|---|
| `founders-who-sees` | "Who sees my answers?" with its answer | `FOUNDERS_WHO_SEES_WORDING` |
| `founders-eligibility` | The eligibility line at the top | `FOUNDERS_ELIGIBILITY_WORDING` |

## Changing a setting

1. Vercel → project `fndryx-website-brpv` → Settings → Environment Variables.
2. Add or edit the setting by the name above. Choose Production for the live site, Preview for preview links. The two are separate.
3. Deployments → the newest one of that kind → ⋯ → Redeploy, with "Use existing Build Cache" unchecked. Nothing changes until this finishes.

## For developers

The page is `src/app/founders/page.tsx` with `src/components/founders/Sections.tsx`. The Summit settings are read in `src/lib/founders.ts`. The placeholders are listed in `src/lib/founder-placeholders.ts`, and `next.config.ts` decides each one's mode once per build. Whether the page is published is decided in `src/lib/founder-page-switch.ts`, from the value `next.config.ts` builds in. `node --test tests/founders/placeholders.test.mjs` and `node --test tests/founders/switch.test.mjs` each build the site three ways and check each.
