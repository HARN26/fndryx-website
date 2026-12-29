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
      assert.ok(pages["/founders"].html.includes("Know where you stand. Know what to work on next."));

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
    name: "preview, nothing set: the founder page loads, with 'Wording to come'",
    distDir: ".next-test-founders-preview-switch",
    extra: { VERCEL_ENV: "preview" },
    check(log, pages) {
      assert.ok(!log.includes("placeholders hidden:"), "a preview build prints no launch-check line");
      assert.equal(pages["/founders"].status, 200);
      assert.ok(pages["/founders"].html.includes("Wording to come"));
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
