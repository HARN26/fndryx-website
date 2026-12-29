// Whether the founder page is published (src/lib/founder-page-switch.ts).
//
//   1. Live, new sign-up OFF (no wording set): /founders answers "page not
//      found", nothing links to it, the home page keeps today's founder form
//      and today's text, and the build log says "founder page: NOT PUBLISHED".
//   2. Live, new sign-up ON (all four wordings set): /founders loads, the home
//      page and the Programs page link to it, the home form is for programs
//      and investors only, and the build log says "founder page: PUBLISHED".
//   3. Preview, nothing set: /founders loads, with "Wording to come".
//
// Every wording here is made up. Each case builds the site into its own
// folder, so the ordinary build is left alone. Nothing is sent anywhere.
//
// Run: node --test tests/founders/switch.test.mjs

import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { dirname, join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const NEXT = join(ROOT, "node_modules", "next", "dist", "bin", "next");
const TSCONFIG = join(ROOT, "tsconfig.json");

const SIGN_UP_ON = {
  FOUNDER_AGE_WORDING: "Made-up age line.",
  FOUNDER_US_WORDING: "Made-up place line.",
  FOUNDER_PRIVACY_WORDING: "Made-up privacy line, see the Privacy Policy.",
  FOUNDER_CONFIRMATION_EMAIL_WORDING: "Made-up confirmation line.",
};

// The approved copy, word for word, in page order (preview with a ticket link,
// so the Summit section shows). Every line must be on the page.
const COPY = [
  "What is your biggest challenge right now, and what is in your way?",
  "Know where you stand. Know what to work on next.",
  "Take the FNDRYx assessment in about 10 minutes and get your own report: what is in place, what to work on next, and a first step for each.",
  "Sign up",
  "There is no charge to founders for the assessment, the report or check-ins.",
  "What you get",
  "Your report",
  "What is in place, what to work on next, and a first step for each. It is a report, not a rating.",
  "A check-in every 21 days",
  "About 5 minutes. It shows what moved since last time and what to work on next. You can stop at any time.",
  "A record that is yours",
  "Your report and every check-in, kept in one place over time.",
  "How it works",
  "Tell us who you are and where you are building.",
  "Get your invitation",
  "We e-mail you a personal code within a day.",
  "Take the assessment",
  "About 10 minutes.",
  "Get your report, then check in",
  "Your report comes first. A short check-in follows every 21 days.",
  "Work on it together",
  "Founders Summit - Cincinnati, Wednesday, February 24, 2027",
  "Bring your biggest challenge. Leave with your next move and a 90-day plan. An afternoon of work at a table of four or five founders, in Cincinnati, open to founders from across the region. In collaboration with Midwest House.",
  "Reserve now",
  "$50. Seats are limited.",
  "Cincinnati is the first Founders Summit. The next one goes where founders sign up.",
  "Questions",
  "What does it cost?",
  "Is this a score or a rating?",
  "No. It is a report on what is in place and what to work on next. FNDRYx does not publish a score, a rank or a label on any founder.",
  "Will this get me funded?",
  "No. Taking the assessment is not an application for capital, and FNDRYx makes no promise about funding.",
  "What happens after the report?",
  "A short check-in every 21 days. You can stop them at any time.",
];
// Removed from the page (Kevin, Dec 29): the "It has run before" section.
const REMOVED = ["It has run before", "58 founders", "Grand Rapids"];

// The page's visible text, one space between words.
const pageText = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<!-- -->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");
const headings = (html) =>
  [...html.matchAll(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/g)].map((m) => pageText(m[1]).trim());

// The pages a visitor can reach from the header, the footer and the home page.
const PAGES = ["/", "/programs", "/privacy", "/sitemap.xml", "/a-page-that-does-not-exist"];

const linksToFounderPage = (html) => /href="\/founders[#?"]/.test(html) || html.includes("fndryx.io/founders");

function build(env) {
  // Next.js adds a build folder that is not .next to tsconfig.json; put the
  // file back exactly as it was.
  const tsconfig = readFileSync(TSCONFIG, "utf8");
  let result;
  try {
    result = spawnSync(process.execPath, [NEXT, "build"], { cwd: ROOT, encoding: "utf8", env });
  } finally {
    writeFileSync(TSCONFIG, tsconfig);
  }
  const log = `${result.stdout}\n${result.stderr}`;
  assert.equal(result.status, 0, `build failed:\n${log}`);
  return log;
}

async function freePort() {
  return new Promise((resolve) => {
    const srv = createServer();
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

// Starts the built site, fetches each path, stops the site.
async function fetchPages(env, paths) {
  const port = await freePort();
  const child = spawn(process.execPath, [NEXT, "start", "-p", String(port), "-H", "127.0.0.1"], {
    cwd: ROOT,
    env,
    stdio: "ignore",
  });
  const base = `http://127.0.0.1:${port}`;
  try {
    for (let i = 0; ; i++) {
      if (await fetch(`${base}/robots.txt`).then((r) => r.ok, () => false)) break;
      if (i > 120) throw new Error("the site did not start");
      await new Promise((r) => setTimeout(r, 250));
    }
    const out = {};
    for (const path of paths) {
      const res = await fetch(base + path);
      out[path] = { status: res.status, html: (await res.text()).replace(/&#x27;|&#39;/g, "'") };
    }
    return out;
  } finally {
    child.kill();
  }
}

const CASES = [
  {
    name: "live, new sign-up OFF: no founder page, nothing links to it, today's home page",
    distDir: ".next-test-founders-off",
    extra: { VERCEL_ENV: "production" },
    check(log, pages) {
      const line = log.split("\n").filter((l) => l.startsWith("placeholders hidden:"));
      assert.equal(line.length, 1, line.join("\n"));
      assert.match(line[0], / \| new founder sign-up: OFF, .* \| founder page: NOT PUBLISHED$/);

      assert.equal(pages["/founders"].status, 404);
      for (const path of PAGES) {
        assert.ok(!linksToFounderPage(pages[path].html), `${path} links to /founders`);
      }

      const home = pages["/"].html;
      // Today's home page: the founder buttons go to the form on the page.
      assert.ok(home.includes("Join the founder list"));
      assert.ok(!home.includes("See how it works for founders"));
      assert.ok(home.includes("FNDRYx opens through partner programs and events."));
      assert.ok(home.includes("Founders hear from us when a partner program or event opens."));
      // Today's form: Founder is a choice, and the first one.
      const roles = [...home.matchAll(/<option value="(founder|operator|capital_provider)"/g)].map((m) => m[1]);
      assert.deepEqual(roles, ["founder", "operator", "capital_provider"]);

      // The Programs page's "For founders" goes to the home page, as today.
      assert.match(pages["/programs"].html, /href="\/"[^>]*>For founders</);
    },
  },
  {
    name: "live, new sign-up ON: the founder page loads and is linked",
    distDir: ".next-test-founders-on",
    extra: { VERCEL_ENV: "production", ...SIGN_UP_ON },
    check(log, pages) {
      const line = log.split("\n").filter((l) => l.startsWith("placeholders hidden:"));
      assert.equal(line.length, 1, line.join("\n"));
      assert.match(line[0], / \| new founder sign-up: ON \| founder page: PUBLISHED$/);

      assert.equal(pages["/founders"].status, 200);
      // No ticket link here: no Summit section. How it works runs straight
      // into Questions.
      assert.deepEqual(headings(pages["/founders"].html), [
        "Know where you stand. Know what to work on next.",
        "What you get",
        "How it works",
        "Questions",
        "Sign up",
      ]);
      for (const gone of REMOVED) assert.ok(!pageText(pages["/founders"].html).includes(gone), gone);

      const home = pages["/"].html;
      assert.ok(home.includes("See how it works for founders"));
      assert.ok(!home.includes("Founders hear from us"));
      assert.ok(linksToFounderPage(home));
      // The home form is for programs and investors only.
      const roles = [...home.matchAll(/<option value="(founder|operator|capital_provider)"/g)].map((m) => m[1]);
      assert.deepEqual(roles, ["operator", "capital_provider"]);

      assert.match(pages["/programs"].html, /href="\/founders"[^>]*>For founders</);
    },
  },
  {
    name: "preview, ticket link set: the founder page loads, every approved line in order, with 'Wording to come'",
    distDir: ".next-test-founders-preview-switch",
    extra: { VERCEL_ENV: "preview", SUMMIT_TICKET_LINK: "https://example.com/made-up-tickets" },
    check(log, pages) {
      assert.ok(!log.includes("placeholders hidden:"), "a preview build prints no launch-check line");
      assert.equal(pages["/founders"].status, 200);
      assert.ok(pages["/founders"].html.includes("Wording to come"));
      const text = pageText(pages["/founders"].html);
      let from = 0;
      for (const line of COPY) {
        const at = text.indexOf(line, from);
        assert.ok(at >= 0, `missing or out of order: ${line}`);
        from = at + line.length;
      }
      for (const gone of REMOVED) assert.ok(!text.includes(gone), gone);
      // With the Summit section, How it works runs straight into it.
      assert.deepEqual(headings(pages["/founders"].html), [
        "Know where you stand. Know what to work on next.",
        "What you get",
        "How it works",
        "Founders Summit - Cincinnati, Wednesday, February 24, 2027",
        "Questions",
        "Sign up",
      ]);
      assert.ok(linksToFounderPage(pages["/"].html));
    },
  },
];

describe("founder page switch", () => {
  for (const c of CASES) {
    test(c.name, { timeout: 600_000 }, async () => {
      const env = {
        PATH: process.env.PATH,
        HOME: process.env.HOME,
        NEXT_TELEMETRY_DISABLED: "1",
        FNDRYX_TEST_DIST_DIR: c.distDir,
        ...c.extra,
      };
      rmSync(join(ROOT, c.distDir), { recursive: true, force: true });
      try {
        const log = build(env);
        const pages = await fetchPages(env, ["/founders", ...PAGES]);
        c.check(log, pages);
      } finally {
        rmSync(join(ROOT, c.distDir), { recursive: true, force: true });
      }
    });
  }
});
