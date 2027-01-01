# The Summit page

fndryx.io/summit, and one line on the home page that links to it. The visible text is the approved copy, word for word. The page sells and collects nothing: every button opens the ticket page.

## Settings

| Setting | What it does | When it is empty |
|---|---|---|
| `SUMMIT_TICKET_LINK` | The ticket page's full address, starting `https://`. Every "Reserve now" button, the header's too, opens it in a new tab. | The page is not published: its address says "page not found", and the home page line is hidden. |
| `SUMMIT_VENUE` | The address shown under "Where" in the facts. | "Where" does not show. The facts are When, Who and Seat. |
| `SUMMIT_SPONSOR` | The sponsor's name only. The page writes the sentence: "Thank you to (name), the sponsor of the Founders Summit in Cincinnati." | That sentence does not show. |
| `SUMMIT_LOCAL_PARTNERS` | The whole line about local partners, exactly as it should read. | That line does not show. |
| `SUMMIT_TABLE_LEADS` | One person per line: `Name \| Company \| One line about them`. | No table leads show. If the fireside speaker is empty too, "Who leads the tables" does not show at all. |
| `SUMMIT_FIRESIDE_SPEAKER` | The whole line about the fireside speaker, exactly as it should read. Shows under the table leads. | That line does not show. |
| `SUMMIT_HAPPY_HOUR` | The whole 5:00 row, exactly as it should read, with the place in it. | The row reads "Happy hour and Founder Mic". |
| `SUMMIT_EXTRA_QUESTION` | One more question, shown third: `Question \| Answer`. Both parts are needed. | Questions shows its four fixed questions. |
| `SUMMIT_FOUNDER_BLOCK` | `on` shows "Not coming to Cincinnati?" at the bottom, which links to `/founders`. Turn it on only once that page is live. | Off: the block does not show. |
| `SUMMIT_SALES_CLOSED` | `on` replaces every "Reserve now" button, the header's too, with "Ticket sales have closed." and removes "$50. Seats are limited." The page stays up. Keep the ticket link set. | Off: the buttons show. |
| `SUMMIT_HOME_LINE` | `off` removes the Summit line from the home page. It does not switch itself off: set it after February 24. | On: the line shows, as long as the ticket link is set. |

A value that contains a square bracket counts as empty, so a note or placeholder can never show.

## Changing a setting

1. Vercel → project `fndryx-website-brpv` → Settings → Environment Variables.
2. Add or edit the setting by the name above. Choose Production for the live site, Preview for preview links. The two are separate.
3. Deployments → the newest one of that kind → ⋯ → Redeploy, with "Use existing Build Cache" unchecked. Nothing changes until this finishes.

## The two PDFs

These are files, not settings. Each link shows only when its file is in the repository, under exactly this name:

- `public/summit/challenge-sheet.pdf`: "Your challenge sheet (PDF)"
- `public/summit/worked-example.pdf`: "See a worked example (PDF). It is fictional."

Adding or replacing one is a small pull request.

## For developers

Settings are read in `src/lib/summit.ts` at build time. The page is `src/app/summit/page.tsx` with `src/components/summit/Sections.tsx`; the home page line is `src/components/home/SummitLine.tsx`. `npm run test:summit` builds the site in four settings states and checks each.
