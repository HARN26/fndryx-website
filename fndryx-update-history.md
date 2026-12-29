# FNDRYx Website Update History

## Migration from Squarespace → Next.js + Vercel

**Started:** April 24, 2026
**Production cutover completed:** April 24, 2026
**Status:** Live at https://fndryx.io

### Phase 1: Repo + Scaffold ✅
- [x] Created GitHub repo `HARN26/fndryx-website`
- [x] Scaffolded Next.js 16 + TypeScript + Tailwind v4 project locally at `C:\Users\Kevin\OneDrive\Desktop\fndryx-website`
- [x] Initial git commit and push to GitHub
- [x] Connected Vercel project `fndryx-website-brpv` to repo for auto-deploys
- [x] Verified preview URL at `fndryx-website-brpv.vercel.app`

### Phase 2: Form Service Setup ✅
- [x] Formspree account, "Founder Forge Access Request" form created
- [x] Resend account, fndryx.io domain verified, API key generated
- [x] Both `FORMSPREE_ENDPOINT` and `RESEND_API_KEY` set in `.env.local` and Vercel (all three environments)
- [x] Confirmation emails configured for both `Founder` and `Capital Provider` roles

### Phase 3: Brand System + Layout Shell ✅
- [x] Loaded Syne (display), DM Sans (body), Playfair Display (italic accent) via `next/font/google`
- [x] Defined Steel / Fire / Brass color palettes per FNDRYx Brand System v2.0
- [x] Set up Tailwind v4 `@theme` tokens in `globals.css`
- [x] Built Logo, Button, Nav, Footer components
- [x] Built Hero section
- Phase 3.5–3.7: spacing polish, headline sizing, footer logo scaling

### Phase 4: Page Build + Form Wiring ✅
- [x] Problem section with italic-orange "filters" treatment and pull-quote
- [x] How It Works 3-card grid with oversized faded numerals
- [x] Audiences 2-card grid with decorative typography
- [x] Founder Forge form with conditional Stage/Type fields by role
- [x] **Phase 4C migration:** moved from direct-to-Formspree to a Vercel serverless function at `/api/founder-forge` that forwards to Formspree AND sends role-specific Resend confirmation emails

### Phase 5: QA, SEO, A11y, Performance ✅
- [x] **5.1:** Metadata API (title template, descriptions, OG, Twitter cards), site-wide OG image route via ImageResponse, branded favicons (icon.tsx + apple-icon.tsx), removed default `favicon.ico` so branded icon wins
- [x] **5.1.5:** OG fonts loaded as static WOFFs from `@fontsource/*` packages (variable fonts crashed Satori; static per-weight WOFFs render reliably). Description tightened to 131 chars.
- [x] **5.2:** Dynamic sitemap, robots.txt, JSON-LD Organization + WebSite schema with verified LinkedIn URL
- [x] **5.3:** Custom 404 page (`not-found.tsx`) with brand-styled "Signal lost." treatment, reuses Nav + Footer
- [x] **5.4:** Mobile responsiveness pass — Hero logo responsive sizing, Nav button responsive label, Problem H2 mobile sizing, badge tilde fix
- [x] **5.5:** Accessibility — focus rings on all 14 interactive elements, aria-live on form error/success, skip-to-content link, contrast bumps (steel-600 → steel-400 on footer copyright, steel-500 → steel-400 on form subtext), Hero CTA wired with onClick (was broken — no handler), Button defaults to `type="button"`, decorative numerals `aria-hidden`, form inputs got proper focus-visible rings
- [x] **5.6:** Build verification (660KB / 210KB gzipped, no warnings, Lighthouse Mobile 92/96/100/100, Desktop 100/96/100/100), Turbopack NFT warning fixed via `new URL(..., import.meta.url)`, `/blog` removed from sitemap until Phase 6 ships

### Phase 6: MDX Blog Infrastructure ✅
- [x] **6.1:** `src/lib/blog.ts` with `getAllPosts`, `getPostBySlug`, `getAllSlugs` (all React-cached). Seed post `welcome-to-the-fndryx-journal.mdx`
- [x] **6.2:** `/blog` listing page with brand-card grid, empty state, dynamic sitemap re-includes `/blog` + per-post URLs
- [x] **6.3:** `/blog/[slug]` post page with `generateStaticParams`, `generateMetadata` (article OG type with publishedTime + authors), MDX prose styling for h2/h3/p/a/strong/em/lists/blockquote/code/pre/hr/img with brand tokens
- [x] **6.4:** Journal link in Nav (md+ only) and Footer

### Phase 6.5: Per-post OG + RSS ✅
- [x] Per-post OG image route at `src/app/blog/[slug]/opengraph-image.tsx` — left-aligned brand-distinct treatment (FNDRYx — Journal wordmark + Syne title + DM Sans date)
- [x] RSS 2.0 feed at `/feed.xml` with atom self-link, CDATA-wrapped excerpts, RFC 822 dates, 1-hour revalidate
- [x] `<link rel="alternate" type="application/rss+xml">` discovery in root layout
- [x] "Subscribe via RSS →" inline link on `/blog` hero with Rss icon

### Phase 7: DNS Cutover from Squarespace ✅
- [x] Domains added in Vercel project (`fndryx.io` canonical, `www` 307→apex)
- [x] Squarespace Defaults preset deleted at registrar
- [x] New DNS records added at Squarespace:
  - A `@` → `216.150.1.1`
  - CNAME `www` → `3333cb27a330f94e.vercel-dns-016.com`
- [x] Critical TXT/MX records preserved: Resend DKIM (`resend._domainkey`), Resend SPF (`send` TXT), Resend bounce MX (`send` MX), `_dmarc`, Google Workspace MX, Google site verification, vercel-dns-017.com CNAMEs (other Vercel apps)
- [x] SSL provisioned automatically by Vercel
- [x] Verified production at https://fndryx.io: homepage, /blog, /blog/welcome-to-the-fndryx-journal, /feed.xml, www → apex redirect

---

## Post-Launch Punch List

- [ ] Submit `https://fndryx.io/sitemap.xml` to Google Search Console (verify ownership via DNS TXT record at Squarespace)
- [ ] Update LinkedIn FNDRYx company page → website URL = `https://fndryx.io`
- [ ] After 24–48hrs of stability, cancel Squarespace **hosting** subscription (registration stays — Squarespace remains the registrar)
- [x] Delete the lingering `fndryx-website` (non-brpv) Vercel project — deleted 2026-10-07. It was not empty: it was git-connected and built every push to its `.vercel.app` URL only. `fndryx-website-brpv` is now the only project deploying this repo and serves fndryx.io / www.fndryx.io.

## Deferred Items (intentional)

- [ ] **White-on-orange button contrast** (Phase 5 item 7) — fails WCAG AA (~2.80:1–3.56:1). Brand-level decision pending. Lighthouse doesn't flag it (gradient backgrounds aren't reliably auditable). Three viable fixes when revisited: darken gradient, add subtle text-shadow, or bump weight/size to qualify as "large text" at 3:1.
- [ ] **Decorative-text axe false positives** (Lighthouse a11y 96 instead of 100) — the oversized `text-steel-700` "01"/"02"/"03" numerals and "FNDRY"/"x" backgrounds in Audiences cards are `aria-hidden` but axe-core doesn't exempt them from contrast checks. Real-world a11y impact is zero. Future cleanup: move decoration to CSS `::before` content or SVG.
- [ ] **Mobile Performance LCP 3.2s** (Lighthouse Mobile 92) — dominated by CPU-throttled font loading. Fine for a marketing site. Self-hosting Syne/DM Sans/Playfair locally would push it toward 100 if ever desired.
- [ ] **Tag index pages** (`/blog/tag/[tag]`) — only worth building once 5+ posts exist
- [ ] **Reading time / word count** on post cards and headers — small UX polish
- [ ] **Code-block syntax highlighting** via `@shikijs/rehype` — only if technical posts start being published
- [ ] **Per-post analytics** (Plausible/Umami, not GA) — punted until launch dust settles
- [ ] **Draft preview route** for sharing in-progress posts with reviewers
- [ ] **`lucide-react` version pin** — currently on unusual `^1.x` line (historical packages live on `0.x`). Worth pinning to a known-good version at next dep audit.
- [ ] **Per-post OG image ≠ glyph fallback** — the per-post OG image route at `src/app/blog/[slug]/opengraph-image.tsx` loads only Syne via `@fontsource`, which lacks U+2260 (≠). Posts with ≠ in their titles (currently just `building-ready-vs-investor-ready`) render the glyph as a tofu box on social-share previews. Fix: load DejaVu Sans or another fallback font with broad Unicode coverage in the OG route, ordered after Syne. ~10 lines of change.

---

## Key Decisions and Lessons Learned

**Tailwind v4 has no `tailwind.config.ts`** — theme tokens live in CSS via `@theme` in `globals.css`. The original Phase 3 prompt assumed v3 config; Claude Code caught and adapted.

**Form architecture pivoted mid-build.** Initially direct-to-Formspree (`NEXT_PUBLIC_FORMSPREE_ENDPOINT`). Migrated to a serverless API route + Resend confirmation emails to (a) keep Formspree URL server-side, (b) send role-specific transactional emails on a verified domain, and (c) future-proof for Apollo CRM integration.

**Vercel "Sensitive" env vars are write-only.** Opening an env var in the dashboard shows a placeholder, not the saved value. Saving on top of the placeholder overwrites the real value with empty. Don't reopen sensitive vars unless re-entering the value. After adding/updating, redeploy with "Use existing Build Cache" unchecked.

**ImageResponse needs static-weight WOFFs, not variable fonts.** Variable-font TTFs crash Satori with `Cannot read properties of undefined (reading '261')`. Static per-weight WOFFs from `@fontsource/*` packages render reliably.

**Turbopack NFT warning** on `process.cwd()` — fixed by switching to `new URL(..., import.meta.url)` for static path resolution. Now the canonical pattern for any server-side asset reads.

**Path depth in OG image routes matters.** Root OG at `src/app/opengraph-image.tsx` uses `../../node_modules/...`. Per-post OG at `src/app/blog/[slug]/opengraph-image.tsx` is one level deeper, so `../../../../node_modules/...`. Easy to copy-paste wrong.

**`lucide-react@^1.x` is unusual.** Package historically published on `0.x`. The `1.x` install resolved and rendered fine, but worth pinning at next dep audit.

**Always commit + push at the end of each phase.** Phase 6.5 was reported as "verified locally" but never pushed for ~30 minutes — production was serving Phase 6 while local had 6.5. Caught when `/feed.xml` and `/blog/.../opengraph-image` 404'd in production.

**Local DNS cache survives even incognito.** After flipping fndryx.io DNS at Squarespace, Windows held the Squarespace IP in `dnscache` and incognito kept hitting it. `ipconfig /flushdns` from Admin Command Prompt resolved instantly.

**Vercel canonical domain matters across the build.** `fndryx.io` is canonical (Production), `www.fndryx.io` 307s to apex. The sitemap, JSON-LD, and OG metadata all reference the apex form. Never reverse this without updating those files.

**Squarespace registrar quirks.** DNS Settings groups records into "presets" that can only be deleted as a unit (no individual row deletion). Squarespace Defaults bundle = 4 A records + www CNAME + HTTPS — replace as one. Custom records beneath are per-row editable.

---

## Ongoing Updates

_New entries added here as updates ship after migration, most recent first._

### November 2, 2026 — PR 7f: Grand Rapids venue photo

- **Road photo replaced** with a photo of The Theater at Bamboo, the Summit venue (supplied by Kevin).
- **Event on the screen:** a FNDRYx slide is placed on the projection screen, matched to its angle: "Grand Rapids · Dec 2–3", "Midwest House Summit", "Founder Track", "Powered by FNDRYx" (top and bottom lines enlarged after Kevin's review).
- **Cropped** to remove the stairway and the open side door (a sliver of handrail retouched out).
- **Layout:** from 1280px the photo fills the section behind the text with a navy fade on the left (same treatment as the road photo); below that, a closer crop of the stage sits above the text so the screen stays readable on phones.
- A first attempt (our own vector drawing of the Bamboo building, based on Midwest House's Summit graphic) was rejected by Kevin and not shipped.
- Deleted `public/images/home/midwest-road.jpg`. The small gray Midwest House logo next to "Live now" stays (Kevin).
- PR 8 will need a past-tense version of the screen slide.

### November 2, 2026 — PR 7e: Kevin's final review

- **Summit bar removed** from every page, so nothing competes with the FNDRYx logo.
- **Bigger wordmark:** nav logo 24px → 32px (28px on phones under 380px wide); new large wordmark left-aligned above the hero headline (48px phones, 72px desktop); footer wordmark 36px → 48px and its tagline 16px → 20px.
- **Facts row:** "About 40 founders through our first version" and "v2 rebuilt under a written measurement standard" removed. Only "Live now with the Midwest House Grand Rapids Summit" remains, with the stacked gray Midwest House logo beside it.
- **Founder report section removed** ("Synthetic example" images were cheapening the report). Its two sample images are deleted. "Software can be copied..." moved up into its place.
- **Consent reworked:** no more "groups of five" anywhere public (the consent column, both "Who it's for" lines and the capital-partner confirmation email). New consent line: "Founders decide who sees their record. Nothing with their name on it is shared until they opt in, and they can always see who's following." New G4 diagram: one founder connected only to the organizations they opted in to. Kevin picked the line; it was tightened to "nothing with their name on it" because the Privacy Policy always shares combined, unnamed cohort results with programs. The Privacy Policy itself still states the five-founder minimum (counsel's wording, untouched).
- **"What FNDRYx doesn't do" removed.** The broker-dealer disclaimer stays in the footer.
- **Team section off the site** until the two advisors are added. `Team.tsx` and the headshots stay in the repo; Team links removed from the nav and footer.
- **Footer:** Midwest House "Partner" mark removed.
- **Privacy page:** email links now underlined (styling only; wording untouched).
- PR 8 no longer needs to remove the Summit bar.

### November 2, 2026 — PR 7d: Journal share images fixed (Journal file, approved by Kevin)

- `src/app/blog/[slug]/opengraph-image.tsx` only; Journal pages, posts and listing untouched.
- **Spaces:** words next to orange accent words lost their spaces ("BusinessReady", "TheCincinnati", "What anEfficient"). Fixed by laying titles out word by word.
- **Wordmark:** "Welcome to the FNDRYx Journal" put the x on its own line. FNDRY and its x now always stay together.
- **≠:** "Business Ready ≠ Investment Ready" showed an empty box (no bundled font has ≠). It's now drawn as a shape.
- **Label:** "FNDRYX — JOURNAL" (sans-serif capital X) is now "FNDRY" + italic Playfair x + "— JOURNAL", per the brand rule.
### November 2, 2026 — PR 7c: Vercel Web Analytics

- **Added** Vercel Web Analytics (cookieless page views), approved by Kevin. One small component in the root layout; applies to every page, Journal included.
- **Privacy guard:** unsubscribe pages are never counted (their links carry a personal token), and query strings and `#fragments` are stripped from every other URL before sending.
- **Privacy Policy:** no wording change needed; the existing "Information collected automatically" and service-provider (analytics, Vercel) language covers it.
- **Kevin's step:** enable Analytics in the Vercel dashboard (Project → Analytics → Enable). Nothing is recorded until then.
- Road photo: Kevin confirmed he doesn't have the original Unsplash link; noted in the technical reference.

### November 2, 2026 — PR 7b: stacked Midwest House logo everywhere

- **Summit bar:** the one-line Midwest House logo from PR 6b is replaced by the stacked gray logo, given its own space at the left of the bar with a thin divider instead of squeezed into the sentence (Kevin: "lets try not to squeeze it in"). The sentence still leaves out the words "Midwest House" so the name doesn't repeat; screen readers hear the full sentence.
- **Size:** the stacked logo is 32px tall in the bar (28px on phones), the Grand Rapids section and the footer, up from 28px, so it reads clearly. Still gray and smaller than the text around it.
- **Removed:** `public/images/home/midwest-house-logo-gray-horizontal.png` (no longer used).
- **Docs:** also cleaned up the PR 7 icon notes in the technical reference (duplicate icon lines).

### November 2, 2026 — PR 7: finish (share image, 404, cleanup, performance, phone pass)

- **Share image:** official wordmark SVG and "The readiness record for early-stage capital." on navy with the Milwaukee pour photo; "Capital-Readiness Infrastructure" is gone. The Privacy page and Twitter cards reuse it. Journal post share images untouched. (First version rebuilt the wordmark from fonts and the x collided with the Y; Kevin caught it in review.)
- **Icons:** the 180px home-screen icon (also the structured-data logo) set FNDRY too large and was cut off at both edges; it now uses the official wordmark SVG, fitted. The icon and favicon fetched fonts from Google at build time; they now read them from @fontsource.
- **Found, not fixed (Journal file):** on Journal post share images, a title with the FNDRYx wordmark (e.g. "Welcome to the FNDRYx Journal") wraps the x onto its own line. Lives in `src/app/blog/[slug]/opengraph-image.tsx`.
- **404:** "Signal lost." with the plan's body and a "Back to FNDRYx" button in the new style (no more button-inside-link).
- **Cleanup:** removed `/accelerators` and `/capital-partners` page code (redirects kept), the five starter SVGs and the default README text (new short README).
- **Short link:** `/grand-rapids` → `/#grand-rapids` for slides and QR codes (point at `/` after Dec 3).
- **Performance:** fonts moved to self-hosted variable files (3 files, ~92KB, down from 13 files, ~215KB) with preload kept to avoid layout shift; also ends the Google Fonts fetch at build time that once failed CI. Hero gets a wide crop for phones via an art-directed `<picture>`. Local phone Lighthouse on the homepage went from 85 to a median of 95 (93/95/97), LCP from 4.4s to about 2.9s, layout shift 0; desktop 100 on all four.
- **Tried and dropped:** AVIF images (slow first-time encoding on the Journal's large covers, small gain); a newer browserslist target (the 14KB of "legacy JavaScript" Lighthouse flags is Next.js's built-in polyfills, which ship regardless).
- **Phone pass:** all pages at 320, 360, 390 and 414px: no sideways scrolling, no text under 12px. Footer links got a little more height for easier tapping.
- **Contrast:** Grand Rapids text over the road photo dropped to 2.3:1 at 1024px wide; the navy fade is deeper between 1024 and 1280px, now at least 4.8:1 everywhere.
- **Found, not fixed (Privacy page is counsel's):** email links in the Privacy Policy rely on color alone (Lighthouse Accessibility 96 on that page, same as before). A styling-only fix is one class.

### November 2, 2026 — PR 6b: Midwest House logo in the Summit bar

- The Summit bar now shows a one-line gray Midwest House logo in place of the words "Midwest House" (no repetition). Alt text keeps the sentence whole for screen readers.
- The one-line logo is FNDRYx's rearrangement of Midwest House's stacked logo, approved by Kevin. Replace it with an official horizontal file if Midwest House sends one.
- Bar text is 13px on phones so the bar stays at two lines.

### November 2, 2026 — PR 6: trust and join (who it's for, why it holds, team, join)

- Counsel (Jake) cleared the three group-of-five lines; Patrick approved his bio. All ship word for word.
- **Who it's for:** three open columns with links to the form; "Talk to us" and "Stay in touch" open the form on the program or investor role.
- **Why it holds:** Time / Consent / Discipline with small inline-SVG diagrams (G3, G4, G5), then "What FNDRYx doesn't do". The old "What FNDRYx Is Not" section (`AntiClaim.tsx`) is removed.
- **Team:** Kevin and Patrick with photos, titles and bios; "Based in Covington, Kentucky." Photos show at 144px because the source files are 280px and 220px.
- **Join:** promise left, form panel right. Success messages are plain headings; the check-circle and chevron icons from lucide-react are replaced (lucide stays installed because the Journal uses its RSS icon).
- **Nav:** adds Who it's for and Team. With five links, the inline nav starts at 1024px; smaller screens use the Menu. **Footer:** adds Team.
- **Capital confirmation email:** adds the cleared sentence "Today, investors see aggregates only, in groups of five or more."

### November 2, 2026 — PR 5b: Midwest House logo

- Kevin confirmed Midwest House cleared their logo for fndryx.io (the plan's original OK was text only).
- One-color gray version (steel-400), 28px tall, in two places: beside "Live now" in the Grand Rapids section, and as a "Partner" mark in the footer on every page (Journal included).

### November 2, 2026 — PR 5: the product (how it works, founder report, Grand Rapids)

- **How it works:** "Three steps, then a record." Assess / Report / Check in in open columns joined by a thin line, plus the G2 record strip (17 bars, a year of 21-day check-ins). The old card grid is gone.
- **The founder report:** the two synthetic report images overlapping, an always-visible "Synthetic example, not a real founder" tag, and three numbered notes.
- **Grand Rapids:** "Live now" section on the road photo with a navy fade, the plan's copy and the attendee note. No deadline printed.
- **Ted-cleared items now live:** Summit bar above the nav (every page), Grand Rapids in the nav and footer, hero link "Going to Grand Rapids?", the founder thank-you line "Attending Midwest House Summit? …" and the matching paragraph in the founder confirmation email.
- Page order now: hero, facts, the gap, the problem, how it works, the founder report, Grand Rapids, then the old What FNDRYx Is Not and the form (both rebuilt in PR 6).

### November 2, 2026 — PR 4: top of page (hero, facts row, gap, problem)

- **Hero:** new H1 "The readiness record for early-stage capital." and subhead from the plan, solid "Join the founder list" button and a "How it works" text link. Server component. The foundry photo bleeds off the right from `lg` up (navy fade on its left edge) and becomes a band under the text below `lg`. No second logo, no orange wash, no min-height screen.
- **Hero photo:** Quang Vuong's Milwaukee night pour on Pexels (29442931), chosen by Kevin over the deck's unsourced pour image. Caution tape and bucket cropped off. Source and license recorded under Image sources in the technical reference.
- **Facts row:** three facts split by hairlines. Ted cleared naming Midwest House on Nov 2; the third fact reads "Live now with the Midwest House Grand Rapids Summit" (Kevin's wording) and links to the Luma event page.
- **The gap:** 16% / 9%, the 28-state line, the US map and legend, the sources footnote.
- **The problem:** new heading and body on steel-950, plus the G1 signal timeline (inline SVG, seven markers on desktop, four on phones).
- The old "filters" Problem section, its pull-quote styling and the "Here's why" link are gone.
- Hero text link stays "How it works" until the Grand Rapids section ships in PR 5, then becomes "Going to Grand Rapids?".

### November 2, 2026 — PR 3: foundation (tokens, type scale, button, Nav, Footer)

- `globals.css`: base styles moved into `@layer base` (heading color classes now work); new `steel-950`, type scale (`text-h1` … `text-footnote`), `max-w-content`, and `section-label`, `btn-primary` and `text-link` utilities. Smooth scroll respects reduced motion.
- `Button.tsx`: primary is now the solid fire-400 button; secondary is a text link; the unused orange outline variant is gone.
- `Nav.tsx`: server component, solid background, no scroll listener. Desktop shows How it works and Journal; phones get "Join" plus a no-JavaScript Menu with every link (the Journal link no longer disappears on phones).
- `Footer.tsx`: left-aligned columns with the plan's tagline, links, contact emails, disclaimer and address. The self-link to fndryx.io and the "Measurement infrastructure" line are gone.
- Join form: submit button uses `btn-primary`; placeholders are steel-400.
- Not yet in the nav and footer: Grand Rapids (waits on Ted), Who it's for and Team (PR 6).
- Journal check: main content of the Journal listing and two posts compared to the pixel before and after. Privacy and the long essay are identical. The listing and the Welcome post differ in 50–80 pixels by 1–4 shades out of 255 (anti-aliasing from the page shifting with the shorter nav). Nothing visible changed. The nav and footer changed on every page, as intended. The 404 and unsubscribe buttons use the new button style.

### November 2, 2026 — PR 2: guardrails (CI, claim check, Lighthouse on previews)

- New GitHub Actions workflow `CI`: lint, claim check and build on every pull request and every push to `main`.
- New `scripts/claim-check.mjs` (`npm run claim-check`) enforcing the plan's claim rules on the homepage, form, emails and metadata. Journal excluded. The never-name list comes from the `CLAIM_CHECK_PRIVATE_TERMS` secret so names never appear in this public repo or its logs. Run against the pre-PR 1 code, it flags all 29 old claims.
- New workflow `Lighthouse (preview)`: waits for each pull request's Vercel preview, runs Lighthouse (3 mobile, 1 desktop) and posts scores to the run summary. Report only.
- Fixed the one existing lint error: the join form now reads `?role=` with `useSyncExternalStore` instead of setting state inside an effect. Same behavior for visitors; a role the visitor picks still wins.
- See "Automated Checks" in the technical reference for secrets and how to read results.

### November 2, 2026 — PR 1: truth fixes (copy, form, emails, metadata)

First of eight PRs from the Nov 2 audit and upgrade plan. Words and form behavior only, inside the current layout. Lines marked [Ted] or [Counsel] in the plan are left out until cleared.

**Homepage copy.**
- Hero eyebrow is now "The readiness record for early-stage capital." Subhead is the new site description. CTA is "Join the founder list." Headline unchanged.
- How It Works steps are now Assess / Report / Check in with the plan's copy. Ghost numerals and badges ("Free for Founders", "Scored on Submission", "Capital Access") removed.
- For Founders card (`Audiences.tsx`) deleted, with its "Request Access" link.
- Problem section: pull quote and the unsourced "vast majority of venture capital" sentence removed.
- What FNDRYx Is Not: body replaced with the plain disclaimer paragraph.
- Nav CTA reads "Join" on phones and "Join the founder list" from `sm` up, linking to `/#join`.

**Form (interest list, not an access request).**
- Heading "Get on the list." with the partner-programs line. Retired "Capital Readiness Assessment" label removed.
- New role labels; role values unchanged. "Company" is now "Company or organization". Organization types add Event organizer and Economic development organization.
- Shared validation in `src/lib/join-form.ts`, run on the page and again on the server, now including stage and capital type. Visitors only ever see plain messages; technical detail is logged server-side.
- Note under the button: "We use this to contact you about FNDRYx." plus a Privacy Policy link. "Free for founders" and "48 hours" removed.
- Role-specific success headings and messages. Section id is now `join`; an empty `founder-forge` anchor keeps old links working.

**Confirmation emails.** All three replaced with the plan's text. Reply-To changed from forge@fndryx.io to kevin@fndryx.io. Sender unchanged.

**Metadata.** New title and description. Keywords list deleted. JSON-LD uses the new description, names FNDRYx, Inc., adds the Covington address, and points the logo at `/apple-icon` (180px) instead of `/icon` (32px).

**Left for later PRs, per the plan:** footer tagline still says "Measurement infrastructure" (PR 3, Foundation); share image still says "Capital-Readiness Infrastructure" and the 404 body is unchanged (PR 7, Finish); old `/accelerators` and `/capital-partners` page code still present behind redirects (PR 7). `npm run lint` already failed on `main` (setState in the form's URL-role effect); PR 2 fixes it when lint goes into CI.

### October 22, 2026 — Shared Twitter base + doubled title suffix fixed

**Twitter metadata.**
- The root layout's `twitter` carried the homepage title and description, so every page that didn't set its own `twitter` (including `/blog` and `/privacy`) emitted the homepage's `twitter:title`/`twitter:description`.
- `src/lib/shared-metadata.ts` now also exports `baseTwitter` (`card: "summary_large_image"`, the only site-wide twitter field the site sets; no `site`/`creator` handle exists). The layout's `twitter` is now just `baseTwitter`. Blog posts spread it into their own `twitter`. No `images` in the base, for the same reason as `baseOpenGraph`.
- With nothing page-specific in the layout, Next fills `twitter:title`/`twitter:description` from the page's og:title/description, falling back to its own `title`/`description`. `/blog` now shows "Journal — FNDRYx" and its own description, and `/privacy` shows "Privacy Policy — FNDRYx" and its own description.
- **No twitter-image re-exports were needed.** `/blog` and `/privacy` don't set their own `twitter`, so they still inherit the root `twitter-image` route (verified in the build: `https://fndryx.io/twitter-image?…`, a 1200×630 PNG). Blog posts keep their cover image as `twitter:image`. A page that *does* set its own `twitter` without `images` gets its og:image instead (Next's autofill), not the root twitter-image.

**Doubled title suffix.**
- `/accelerators` (`"For Accelerators — FNDRYx"`) and `/unsubscribe/confirm` (`"Unsubscribe · FNDRYx"`) hard-coded the suffix, and the root `%s — FNDRYx` template added it again. Titles are now `"For Accelerators"` and `"Unsubscribe"`, rendering "For Accelerators — FNDRYx" and "Unsubscribe — FNDRYx".
- `/privacy` moved off `title.absolute` "Privacy Policy | FNDRYx" to plain `"Privacy Policy"`, so the template renders "Privacy Policy — FNDRYx" like every other page. Its og:title and twitter:title aren't set explicitly and follow the page title, so all three now read "Privacy Policy — FNDRYx".
- Audited every built route's `<title>`: each carries the suffix once, in the same "— FNDRYx" form.

**Lessons / notes:**
- Page `title` strings never include "FNDRYx"; the root template adds it. No page uses `title.absolute` any more; it bypasses the template, so reach for it only when a title must differ from the house form.
- `/unsubscribe/confirm` and the 404 page set no `description`, so they still inherit the homepage description, including in `twitter:description`. Both are `noindex`.

### October 22, 2026 — Per-page og:url + shared Open Graph base; /unsubscribe/confirm noindexed

**The problem.** Same shallow-merge shape as the canonical fix below. The root layout's `openGraph` carried the homepage's `url`, `title`, and `description`, so `/blog` and `/privacy` emitted `og:url` = `https://fndryx.io` and the homepage's og:title/description. Blog posts set their own `openGraph`, which replaced the layout's whole object, so they had no `og:url`, `og:site_name`, or `og:locale`.

**The fix.**
- `src/lib/shared-metadata.ts` now also exports `baseOpenGraph` (`type: "website"`, `siteName: "FNDRYx"`, `locale: "en_US"`). The root layout's `openGraph` is now just `baseOpenGraph`. The homepage `url`/`title`/`description` were removed from the layout: Next fills og:title/description from each page's own `title`/`description` when `openGraph` doesn't set them, so keeping them in the layout is what leaked the homepage copy.
- Every page that sets `openGraph` spreads `baseOpenGraph` and sets `url` to match its canonical: `/` (`src/app/page.tsx`), `/blog`, `/blog/<slug>` (keeps `type: "article"`, `publishedTime`, `authors`, cover images), and `/privacy`.
- **og:image kept working.** A segment's own `openGraph` replaces the parent's resolved object, root `opengraph-image` included, so `/blog` and `/privacy` initially lost og:image entirely. Fixed with one-line re-exports `src/app/blog/opengraph-image.tsx` and `src/app/privacy/opengraph-image.tsx` (`export { default, alt, size, contentType } from "../opengraph-image"`, the same pattern as `twitter-image.tsx`). Both render byte-identical PNGs to the root image.
- `/unsubscribe/confirm`: now `robots: { index: false, follow: false }`; its canonical was removed.

**Lessons / notes:**
- Never put `images` in `baseOpenGraph`. Next applies a segment's file-based `opengraph-image` only if that segment's own `openGraph` has no `images` key, so a shared `images` would silently suppress every `opengraph-image` route, including the per-post `/blog/[slug]/opengraph-image` fallback for posts without a cover.
- Any new segment that sets `openGraph` and has no `opengraph-image` of its own loses og:image. Add the re-export, then check the built HTML.
- The build failed twice on Windows file locks. First, OneDrive had turned `.next/static/<buildId>` into a reparse point, so Node tried to `unlink` it as a symlink (EPERM). Deleting that one stale folder fixed it. Second, a shell's working directory was inside `.next/server/app` (EBUSY).
- Still open: `twitter` has the same inheritance shape. `/blog` and `/privacy` still emit the homepage's `twitter:title`/`twitter:description`. Separately, `/accelerators` and `/unsubscribe/confirm` set titles that already end in "— FNDRYx" or "· FNDRYx", so the root `%s — FNDRYx` template doubles the suffix.

### October 22, 2026 — Per-page canonical tags (inherited homepage canonical removed)

**The problem.** `src/app/layout.tsx` set `alternates.canonical` to `https://fndryx.io`, and Next merges metadata shallowly, so every page that didn't set its own `alternates` inherited it. `/blog`, every `/blog/[slug]` post, and the other pages all told search engines they were duplicates of the homepage.

**The fix.**
- Root layout: `canonical` removed from `alternates`; `metadataBase` stays `https://fndryx.io`. The RSS `alternates.types` entry stays in the layout so pages that don't set `alternates` keep the auto-discovery `<link>`.
- New `src/lib/shared-metadata.ts` exports `rssAlternateTypes`. Because a page's `alternates` replaces the layout's whole object, every page that sets a canonical spreads this in too (the shared-variable pattern from the Next 16 metadata docs).
- Canonicals now set per page, as paths resolved against `metadataBase`: `/` (`src/app/page.tsx`, which had no metadata export before), `/blog`, `/blog/<slug>` (in `generateMetadata`), and `/unsubscribe/confirm` (canonical drops the `?t=` token). `/privacy` was already correct and is unchanged.
- No canonical, deliberately: the 404 page; `/accelerators` and `/capital-partners`, which are `noindex` and are also redirected to `/` in `next.config.ts`, so their pages are never served at those URLs; `/raise-right`, which is a permanent redirect with no page.

**Verified from the build output:** each page's canonical is its own URL, the homepage alone carries `https://fndryx.io`, and the RSS `<link>` is present on `/`, `/blog`, and every post.

**Lessons / notes:**
- Any page that sets `alternates` must spread `rssAlternateTypes` or it silently loses the RSS `<link>`. `/privacy` sets `alternates` without it and currently has no RSS `<link>`.
- `openGraph.url` in the root layout has the same inheritance shape: `/blog` and other pages that don't override `openGraph` still emit `og:url` = `https://fndryx.io`. Not changed here.

### October 22, 2026 — Privacy Policy page + footer link + sitemap entry

**Published the Privacy Policy at `/privacy`.**
- New static server component `src/app/privacy/page.tsx`, converted from `fndryx-privacy-policy-v3.html` (Last Updated: October 20, 2026). Legal text is verbatim — headings, section numbers 1–14, bold terms, quotation marks, the Section 3 sharing table, and the `mailto:privacy@fndryx.io` links are unchanged from the source. The source file's `<style>` block and wrapper div were discarded; the source file was deleted from the project root and is not committed.
- Styled with Tailwind brand tokens only (no inline styles, no new CSS): steel-900 background, `max-w-3xl` container with the same padding as `/blog/[slug]`, Syne H1/H2/H3 at 36/28/20px, DM Sans 16px body in steel-200 with bold terms in steel-100, fire-400 links with underline on hover. H1 renders the "x" in FNDRYx with the wordmark treatment (Playfair italic 400, fire-400).
- Section 3 table sits in an `overflow-x-auto` wrapper with `min-w-[520px]`, so it scrolls horizontally on phones instead of breaking the layout.
- Metadata: `title.absolute` "Privacy Policy | FNDRYx" (bypasses the root `%s — FNDRYx` template), description "How FNDRYx collects, uses, shares, and protects personal information.", canonical `https://fndryx.io/privacy`.

**Footer link.**
- `Footer.tsx` now carries a "Privacy Policy" `next/link` to `/privacy` beside the copyright line, using the same class string as the Journal link. It appears on every page that renders `<Footer />`, including `/blog` and `/blog/[slug]`.

**Sitemap.**
- `src/app/sitemap.ts` adds `https://fndryx.io/privacy` (apex) with `lastModified` 2026-10-20, `changeFrequency: "yearly"`, `priority: 0.3`.

### May 8, 2026 — Essay #03 published + full-bleed figure utility + cover render script

**Published "Build Ready ≠ Investor Ready."**
- New post at `/blog/building-ready-vs-investor-ready` — essay distinguishing build readiness from investor readiness, introducing the four-quadrant Forged / Tempering / Hot Iron / Ore framework. Author: FNDRYx.
- Cover graphic: `public/images/blog/building-ready-vs-investor-ready-cover.png` (2400×1260, brand-styled following the Common Sense for Founders editorial template — left-aligned title, top-left FNDRYx + "AN ESSAY" subtitle, decorative italic Playfair "x" watermark on the right, italic description + orange separator + fire-400 italic pull-quote, bottom-right FNDRYX.IO).
- Inline figure: `public/images/blog/readiness-quadrants-2026-05-08.svg` — four-quadrant 2×2 matrix with brand-styled labels, axes, and quadrant cards. Rendered full-bleed inside the post body.
- Tags: `readiness`, `capital-readiness`, `founders`, `build-readiness`.
- Closing CTA: "Take the Capital Readiness Assessment →" links to `https://assess.fndryx.io/` (external, new tab), brand-styled with fire-400 text and a border-bottom underline.

**Body terminology canonicalization: "Building Readiness" → "Build Readiness."**
- Original draft used "Building Readiness" throughout; title rendered as "Build Ready ≠ Investor Ready" for editorial punch.
- Resolved by canonicalizing body on "Build Readiness" — full sweep of `Building Readiness`, `Building-readiness`, `Building Ready`, `building readiness`, `building-ready` across the MDX post and the inline SVG labels (subtitle, y-axis label, quadrant card titles).
- Slug retained as `building-ready-vs-investor-ready` — deliberate accept, slugs are forever and the URL stem isn't surfaced in any UI.

**New CSS utility: `.full-bleed-figure`.**
- Added to `src/app/globals.css` inside `@layer utilities`. Lets inline figures escape the `max-w-3xl` post container constraint and render up to 1400px wide on desktop, viewport-wide on mobile, centered relative to the article.
- Pattern: `width: min(1400px, calc(100vw - 2rem)); position: relative; left: 50%; transform: translateX(-50%)`. The transform-based centering anchors to the parent container's center (correct for prose) rather than viewport center (which would shift on layouts with scrollbars).
- Reusable for any future post that needs a wide visual. Apply via `<img className="full-bleed-figure rounded-xl" />` (the `rounded-xl` must be re-included since `MdxComponents.tsx` `<img>` props spread order means MDX className REPLACES the component default rather than merging).

**Cover render script.**
- Python + Pillow script produces the brand-styled 2400×1260 PNG cover from a configurable template. Pulls Syne 800, DM Sans 400, and Playfair Italic 400 fonts via `@fontsource/*` npm packages, converts WOFF→TTF for Pillow compatibility, and renders all editorial elements (wordmark, subtitle, multi-line title with orange-Syne or italic-Playfair accents, description, pull-quote, footer URL).
- `≠` (U+2260) is drawn as primitive shapes (rounded rectangles + rotated slash) because none of the brand fonts include the glyph. The `draw_neq_block(cx, cy, scale, color)` helper renders a typographic-quality ≠ at any scale.
- Future journal cover graphics can reuse this script as a template. Kept on disk locally; not in the repo.

**Polish passes during publish:**
- Removed decorative tagline "MEASUREMENT INFRASTRUCTURE BETWEEN FOUNDERS AND CAPITAL" from the quadrant SVG (was competing visually with the `INVESTOR READINESS →` axis label).
- Recolored both axis labels (`BUILD READINESS ↑`, `INVESTOR READINESS →`) from steel-500 to fire-400.
- Standardized all four quadrant title labels (TEMPERING, FORGED, ORE, HOT IRON) to fire-400 — were previously inconsistent (amber, orange, grey, dark amber).
- Inline-styled the four bucket names in the numbered list (Forged, Tempering, Hot Iron, Ore) to fire-400 via `<span className="text-fire-400">`, matching the SVG.
- Closing italic outro paragraph rewritten as raw `<p>` JSX so the leading "FNDRYx" wordmark renders with proper logo treatment (FNDRY in Syne 800, x in Playfair italic fire-400). Markdown `*...*` italic wraps the entire paragraph in `<em>`, which prevents granular per-word styling — the JSX `<p>` with conditional `not-italic` inner spans is the workaround.

**Lessons / notes:**
- **MDX inline `style={{...}}` doesn't reliably reach the rendered element when used inside post content.** Three iterations of an inline-style breakout pattern silently failed — DevTools showed `element.style { }` empty on the rendered `<img>`. The component override at `src/components/blog/MdxComponents.tsx:99` does spread `{...props}` to the underlying `<img>` correctly, but `next-mdx-remote/rsc` parses JSX-style style objects differently than standard React JSX, and the attribute is dropped or stringified somewhere in the pipeline. Working pattern: define styles as a CSS class in `globals.css` and apply via `className`. `className` passes through reliably; `style` does not.
- **Tailwind v4 strips custom CSS rules emitted outside any `@layer` directive.** The `.full-bleed-figure` rule appended to the end of `globals.css` was syntactically valid but didn't appear in DevTools at all — the rule was being tree-shaken by the v4 build pipeline. Wrapping in `@layer utilities { ... }` made it emit. v4 docs reference this as an escape hatch for custom CSS; in practice it's a hard requirement, not a stylistic choice.
- **Full-bleed inside `mx-auto max-w-3xl` works with transform-based centering, not negative-margin viewport math.** First attempt used `margin-left: calc(50% - 50vw + 1rem)` (canonical CSS-Tricks pattern), which centers on the viewport. The article is `mx-auto`, so its center follows the viewport on a normal page — but viewport center shifts when scrollbars appear, and the figure offsets relative to the prose. `transform: translateX(-50%)` anchored to the parent stays aligned with the article regardless.
- **`{...props}` spread order replaces, doesn't merge, the className.** `<img className="rounded-xl my-8" {...props} />` means `props.className` REPLACES the literal "rounded-xl my-8" — adjacent JSX className attributes with the same name aren't merged by React. To preserve component defaults when supplying a custom className from MDX, include them explicitly (e.g., `className="full-bleed-figure rounded-xl"`).
- **None of the brand fonts include `≠` (U+2260).** Syne, DM Sans, and Playfair Display Italic all lack the glyph. Browser HTML rendering substitutes from system fonts automatically (fine for post H1, listing card, RSS title, browser tab title), but Satori (used by `ImageResponse` for OG images) has no system font fallback — the auto-generated 1200×630 social-share preview for this post likely renders ≠ as a tofu box. Added to deferred list.
- **Two valid cover-graphic accent treatments coexist in the journal.** "The Most Inefficient Market in America" uses Playfair italic for accents (matches the asterisk-accent system in `title-utils.ts`). "Common Sense for Founders" and this post use orange Syne. The asterisk system always renders Playfair italic — so the post-page H1, listing card, RSS title, and OG image render "Build" and "Investor" in Playfair italic, while the cover graphic shows them in orange Syne. Known design-system fork; not blocking. Future cleanup: pick one convention and standardize across covers.

### April 25, 2026 — First essay published + title accent system + cover-as-title layout

**Published "The Most Inefficient Market in America."**
- New post at `/blog/the-most-inefficient-market-in-america` — long-form essay on why startup capital is the most inefficient capital market in America, the four conditions for an efficient market, and how the FNDRYx exchange addresses the diagnosis.
- Cover graphic: `public/images/blog/the-most-inefficient-market-in-america-cover.png` (2400×1260, brand-styled title card on steel-900 with italic-orange "Inefficient" treatment).
- Tags: `markets`, `capital-readiness`, `exchange`, `capital`, `founders`, `efficiency`.
- Internal cross-links to `/blog/the-cincinnati-blueprint` and `/blog/common-sense-for-founders` in the closing section.
- Closing CTA links to `/` (homepage) — chose internal homepage link over self-referencing `[fndryx.io](http://fndryx.io)` URL since this is on the same domain.

**Title accent system (reusable, all posts going forward).**
- New utility at `src/lib/title-utils.ts` exports `parseTitleAccents(title)` and `stripTitleAccents(title)`.
- Authors mark accent words by wrapping them in single asterisks in the frontmatter `title` field — e.g., `title: "The Most *Inefficient* Market in America"`.
- Wrapped portions render in Playfair Display Italic 400 + `fire-400`, matching the FNDRYx brand accent treatment used for the logo "x". Plain segments stay in Syne 800.
- Wired into 5 places so asterisks never leak as literal text: post page H1 (when visible), `/blog` listing cards, per-post OG image (Satori inline styles since Tailwind isn't supported), `feed.xml` RSS, and `generateMetadata` for browser tabs / social previews.
- Convention: every post should have at least one accent word in its title. Multi-word accents (e.g., `*Capital Markets*`) and multiple separate accents in a single title both supported.

**Cover-as-title layout for post pages.**
- `src/app/blog/[slug]/page.tsx` now renders the `coverImage` as the visual title above byline + tags when one exists. Visible text H1 is replaced; an `<h1 className="sr-only">{stripTitleAccents(title)}</h1>` is retained for SEO + screen reader navigation.
- Posts WITHOUT a `coverImage` fall back to the existing visible text H1 with the accent render (Welcome post uses this path).
- Cover image rendered with `next/image` priority, `border border-steel-700`, `rounded-lg`.

**Welcome card centering.**
- `/blog` listing cards without a `coverImage` get `text-center` on their description paragraph.
- Currently affects only the Welcome card. Future bare-cover posts inherit the same treatment automatically.

**Retrofitted existing post titles to the accent convention.**
- `welcome-to-the-fndryx-journal.mdx`: `"Welcome to the FNDRY*x* Journal"` (orange "x" matches the brand wordmark).
- `the-cincinnati-blueprint.mdx`: `"The *Cincinnati* Blueprint: How a Regional Exchange Reinvented Capital Markets"`.
- `common-sense-for-founders.mdx`: `"Common Sense for *Founders*"`.

**Lessons / notes:**
- Satori (used by `ImageResponse` for OG images) doesn't support Tailwind classes — accent segments in OG images need inline styles: `{ fontFamily: 'Playfair Display', fontStyle: 'italic', fontWeight: 400, color: '#f97316' }`. The italic Playfair WOFF must be loaded explicitly via `@fontsource/playfair-display/files` using the `new URL(..., import.meta.url)` pattern (Turbopack-safe).
- Strip vs parse: `stripTitleAccents` is for any plain-text context (HTML tab title, OG metadata `title`, RSS `<title>`, image `alt`, sr-only H1). `parseTitleAccents` is for any rendered context (post H1, card titles, OG image render). Mixing these wrong leaks asterisks into browser tabs or social previews.
- The `*x*` wrapping in card titles renders the "x" in Playfair italic + fire-400 but doesn't reproduce the tight-tucked spacing (`margin-left: -0.05em`, `top: 0.05em`) of the full brand wordmark treatment. At card-title scale the slight gap isn't visually jarring, but if it ever needs to match the brand mark exactly (e.g., on a future hero-scale render), the accent system would need a special case for single-character "x" preceded by "FNDRY".
- Cover-as-title pattern reduces duplication (text title + identical title graphic was redundant) and lets the brand-styled cover graphic carry visual weight on the post page. SEO/a11y preserved via `sr-only` H1.
- Editorial convention going forward: every post gets a cover graphic in the same brand template (steel-900 background, italic-orange accent on a single word, FNDRYx — Journal wordmark, essay number + category, date footer). The frontmatter `title` mirrors the accent word from the cover graphic so card and cover stay consistent.

### April 25, 2026 — Journal rebrand + LinkedIn integration

**Journal rebranded to FNDRYx authorship.**
- All blog posts now author as "FNDRYx" instead of "Kevin." Welcome post body fully rewritten to reflect the broader content mix (long-form essays, field notes, announcements, guest pieces) instead of the original "short notes" framing.
- Blog index H1 ("The FNDRYx Journal") now renders the FNDRYx wordmark inline with the brand logo treatment — FNDRY in Syne 800 + italic Playfair x in fire-400 — instead of plain text.
- Blog index tagline updated from "Short notes from the FNDRYx team..." to "Articles, announcements, and field notes from the FNDRYx team..." to match the broader content mix.
- Post template byline (`/blog/[slug]`) updated so when `author === "FNDRYx"`, the byline renders "by " + the inline FNDRYx wordmark treatment. Plain-text fallback retained for any future guest authors.

**LinkedIn URL added site-wide.**
- Canonical URL: `https://www.linkedin.com/company/109594033`
- Added LinkedIn icon link in `Footer.tsx` alongside Journal / fndryx.io, with `text-steel-400` → `hover:text-fire-400` transition and full a11y (`aria-label`, `target="_blank"`, `rel="noopener noreferrer"`, focus-visible ring).
- Welcome post body links: "subscribe via RSS" → `/feed.xml` (internal, same-tab), "follow us on LinkedIn" → company URL (external, new tab).
- `MdxComponents.tsx` updated so any `a` href starting with `http://` or `https://` auto-applies `target="_blank"` and `rel="noopener noreferrer"`. Internal links stay same-tab.
- JSON-LD Organization `sameAs` in `src/app/layout.tsx` corrected from stale `/company/fndryx` slug → canonical `/company/109594033`. Important for entity verification by search engines.

**Lessons / notes:**
- `lucide-react@1.11.0` does not export brand icons (LinkedIn isn't in the package). Used an inline SVG in `Footer.tsx` with `currentColor` so the hover color transition works identically to a lucide icon. Reinforces the existing punch-list item to pin lucide to a known-good version at next dep audit.
- When extending the FNDRYx logo treatment beyond the `<Logo />` component (e.g., inline in headings or bylines), use Tailwind utilities directly: `font-display font-extrabold tracking-[-0.03em]` for FNDRY and `font-serif italic font-normal text-fire-400 -ml-[0.05em] relative top-[0.05em] inline-block` for the x. The `top` offset (0.05em) is tuned for the wordmark; if it ever looks optically off at very large or very small sizes, that's the value to nudge.

### December 2026 — Launch redesign: home page (Issue #17)

Rebuilt the home page to the Dec 9 final launch design (`design/fndryx-launch-home-2026-12-09.html`), ahead of the Substack article on the Grand Rapids Summit.

- New tagline everywhere: "The data layer of the startup ecosystem." (H1, page title, meta description, footer, link preview image).
- Sections: hero with the map, The problem (two panels), How it works + Who it's for (one section), What FNDRYx is and is not, Get on the list.
- Removed: the Midwest House strip, The gap, Why it holds, the Grand Rapids section, team photos, the foundry and theater photos, kevin@fndryx.io.
- Steel palette; orange `#c2410c` for the x and buttons, `#ea580c` for small labels.
- Movement: five scroll-triggered sequences behind one switch (`src/lib/motion.ts`). Reduced motion, no JavaScript or `?motion=off` show the finished state.
- Phone layout designed for this build (the design file was desktop only).
- Form: roles relabelled, "organization type" and "capital type" dropped on the home form, new revenue-band labels, a failed save now shows the error message instead of a false confirmation.
- Confirmation wording: removed the Summit invitation sentence (page and email), removed two out-of-date sentences from the investor email, check-ins "starting January 2027" in the founder email.
- `/grand-rapids` now goes to the top of the home page.

### December 2026 — Launch redesign: Programs page (Issue #18)

New page at `/programs`, "For programs and regions", built to the Dec 9 final launch design (`design/fndryx-launch-programs-2026-12-09.html`).

- Sections: hero, The job (five rows), What you get, Ways to work with us (four offers, no prices), How it works (four steps), Contact FNDRYx.
- Movement: two sequences (What you get, How it works) on the same switch as the home page.
- Form: Full name, Email, Company or organization, Organization type (six options), "What are you planning?" (five options), "About how many founders?" (optional). All saved to the same Formspree inbox, role `operator`, `source: programs`. The form handler used to drop fields it did not know; it now passes these on.
- The page does not use the word "your", including in its form messages.
- Added to the sitemap and to the wording check.

### December 10, 2026 — Launch redesign: changes from Kevin's review

- Only one travelling x at a time: parts play strictly in turn, and corners hand the x over at the same instant and spot.
- One pace setting for all movement (`PACE` in `src/lib/motion.ts`), set about 12% quicker than the design files.
- Home page, Programs and regions card: the label "COMBINED, NO NAMES" is now "AGGREGATE", and the sentence ends at "as a group." (the design file in `design/` still shows the old wording).
- Programs page: in What you get and How it works, the x lands at the end of the line and stays.
- Home page hero: the line "Founders never pay for their own assessment." was removed (it stays in the "is not" list).
- Home page, "FNDRYx is": "Combined results for programs" is now "Aggregate results for programs", and its sentence "No founder names and no company names." was cut.
- "Aggregate results" replaces "combined results" in the home page's meta description (the Privacy Policy keeps "combined results").
- Programs page: "aggregate results" replaces "combined results" (headline now "An aggregate picture of where founders stand."); four lines about using the results say plain "the results". One "combined" stays as a verb in the first What you get card.

### December 15, 2026 — A protected page

New address `/brief`, readable only with a password (HARN26/fndryx-assessment#185). How it works, Kevin's steps, adding or removing a password and the one-step takedown: `docs/protected-page.md`.

- The password is checked on the server. Until it matches, no response contains anything from the page. Wrong passwords are slowed; more than 10 tries in 10 minutes locks a visitor out.
- The page file is not in the repository. It lives in a private Vercel Blob store and is read with Vercel's short-lived token.
- Live site only: previews answer "not found". Never cached by a shared cache; marked noindex.
- Not in the sitemap, menu, footer or `robots.txt`; the rest of the site is unchanged.
- New tests (`npm test`, `npm run test:store`) run in CI after the build.

### December 15, 2026 — A protected page: fixes from the dry run

- Guide (`docs/protected-page.md`): warns that creating the test store from inside the project connects it, and says how to check and disconnect it; never set a prefix when Vercel asks for one. Firewall rule wording now matches the screen ("with rate limit ID", "1 Keys: API controlled").
- Check script: confirms the phrase is in the local file before sending any request; the right-password line now reads "your phrase was found, as expected".

### January 2027 — Summit page

New page at `/summit` for the Founders Summit in Cincinnati (February 24, 2027), and one line above the home page hero that links to it. Settings and how to change them: `docs/summit-page.md`.

- The headline is "Bring your biggest challenge. Leave with your next move and a 90-day plan."
- Every "Reserve now" button opens the ticket page in a new tab. Without a ticket link the page is not published and the home page line is hidden.
- No form and no movement on the page.
- The wording check covers the page, with one exception for the $50 seat price there and in the home page line.
- New tests (`npm run test:summit`) run in CI.
