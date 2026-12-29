// The founder confirmation on a live-site build (VERCEL_ENV=production), in a
// real browser, with the e-mail captured as it is sent.
//
//   1. E-mail wording not set: the page and the e-mail are exactly today's,
//      and the build log says "placeholders hidden: confirmation-email".
//   2. E-mail wording set: the page shows the new confirmation, the e-mail
//      carries the wording and the new subject, and the build log says
//      "placeholders hidden: none".
//
// Formspree and Resend are stood in for by a local server, so nothing is
// saved and no e-mail leaves this machine. Every entry and every wording here
// is made up. Each case builds the site into its own folder, so the ordinary
// build used by the other tests is left alone.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";
import { chromium } from "playwright";
import { ROOT, startSite } from "../protected-page/helpers.mjs";

const TODAY_EMAIL = JSON.parse(
  readFileSync(join(ROOT, "tests", "join-form", "fixtures", "today-founder-email.json"), "utf8"),
);
const TODAY_HEADING = "You’re on the list.";
const TODAY_MESSAGE = "We’ll email you when a program or event fits your company.";
const NEW_HEADING = "You’re signed up.";
const NEW_MESSAGE =
  "Your invitation, with a personal code, arrives by e-mail within a day. It comes from founders@notify.fndryx.io, so check your spam folder if you do not see it. The assessment takes about 10 minutes.";
const NEW_SUBJECT = "You're signed up for FNDRYx";
const MADE_UP_WORDING = "Made-up final wording for this test only.";

function build(distDir, wording) {
  const result = spawnSync(
    process.execPath,
    [join(ROOT, "node_modules", "next", "dist", "bin", "next"), "build"],
    {
      cwd: ROOT,
      encoding: "utf8",
      env: {
        PATH: process.env.PATH,
        HOME: process.env.HOME,
        NEXT_TELEMETRY_DISABLED: "1",
        VERCEL_ENV: "production",
        FOUNDER_CONFIRMATION_EMAIL_WORDING: wording,
        FNDRYX_TEST_DIST_DIR: distDir,
      },
    },
  );
  const log = `${result.stdout}\n${result.stderr}`;
  assert.equal(result.status, 0, `live build failed:\n${log}`);
  return log;
}

// Every file the browser can download from the build.
function browserFiles(distDir) {
  const out = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else out.push(readFileSync(p, "utf8"));
    }
  };
  walk(join(ROOT, distDir, "static"));
  return out.join("\n");
}

// Stands in for Formspree (any path but /emails) and Resend (/emails).
async function startStandIn() {
  const emails = [];
  const server = createServer((req, res) => {
    let body = "";
    req.on("data", (d) => (body += d));
    req.on("end", () => {
      res.setHeader("content-type", "application/json");
      if (req.url === "/emails") {
        emails.push(JSON.parse(body));
        res.end('{"id":"stand-in-email"}');
      } else {
        res.end('{"ok":true}');
      }
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  return { base, emails, close: () => new Promise((r) => server.close(r)) };
}

async function signUpAsFounder(browser, site) {
  const page = await browser.newPage();
  await page.goto(`${site.base}/#join`);
  const form = page.locator("form").filter({ has: page.locator("#nm") });
  await form.locator("#role").selectOption("founder");
  await form.locator("#nm").fill("Test Person");
  await form.locator("#em").fill("test.person@example.com");
  await form.locator("#co").fill("Example Test Co");
  await form.locator("#st").selectOption({ index: 1 });
  await form.locator('button[type="submit"]').click();
  const panel = page.locator('[aria-live="polite"]');
  await panel.locator("h3").waitFor();
  const heading = (await panel.locator("h3").textContent()).trim();
  const paragraphs = (await panel.locator("p").allTextContents()).map((t) => t.replace(/\s+/g, " ").trim());
  await page.close();
  return { heading, paragraphs };
}

const CASES = [
  {
    name: "e-mail wording not set: today's page and today's e-mail, exactly",
    distDir: ".next-test-live-hidden",
    wording: "",
    logLine: "placeholders hidden: confirmation-email",
    heading: TODAY_HEADING,
    paragraphs: [TODAY_MESSAGE],
    email: TODAY_EMAIL,
  },
  {
    name: "e-mail wording set: the new page and the new e-mail",
    distDir: ".next-test-live-final",
    wording: MADE_UP_WORDING,
    logLine: "placeholders hidden: none",
    heading: NEW_HEADING,
    paragraphs: [NEW_MESSAGE],
    email: null,
  },
];

describe("live-site build", () => {
  let browser;
  // Building into another folder makes Next.js add that folder to
  // tsconfig.json; put the file back afterwards.
  const tsconfigPath = join(ROOT, "tsconfig.json");
  const tsconfig = readFileSync(tsconfigPath, "utf8");
  before(async () => {
    browser = await chromium.launch(
      process.env.PLAYWRIGHT_CHROMIUM_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } : {},
    );
  });
  after(async () => {
    await browser?.close();
    for (const c of CASES) rmSync(join(ROOT, c.distDir), { recursive: true, force: true });
    writeFileSync(tsconfigPath, tsconfig);
  });

  for (const c of CASES) {
    test(c.name, async () => {
      const log = build(c.distDir, c.wording);
      const lines = log.split("\n").filter((l) => l.startsWith("placeholders hidden:"));
      assert.deepEqual(lines, [c.logLine]);

      // Nothing marked as a placeholder can reach a visitor's browser.
      assert.doesNotMatch(browserFiles(c.distDir), /\[placeholder/i);

      const standIn = await startStandIn();
      const site = await startSite({
        file: false,
        env: {
          VERCEL_ENV: "production",
          FNDRYX_TEST_DIST_DIR: c.distDir,
          FORMSPREE_ENDPOINT: `${standIn.base}/formspree`,
          RESEND_API_KEY: "re_stand_in_key",
          RESEND_BASE_URL: standIn.base,
        },
      });
      try {
        const shown = await signUpAsFounder(browser, site);
        assert.equal(shown.heading, c.heading);
        assert.deepEqual(shown.paragraphs, c.paragraphs);

        assert.equal(standIn.emails.length, 1);
        const sent = standIn.emails[0];
        assert.deepEqual(sent.to, ["test.person@example.com"]);
        if (c.email) {
          assert.equal(sent.subject, c.email.subject);
          assert.equal(sent.html, c.email.html);
          assert.equal(sent.text, c.email.text);
        } else {
          assert.equal(sent.subject, NEW_SUBJECT);
          assert.match(sent.text, new RegExp(MADE_UP_WORDING));
          assert.match(sent.html, new RegExp(MADE_UP_WORDING));
          assert.doesNotMatch(`${sent.text}\n${sent.html}`, /placeholder|January 2027/i);
        }
      } finally {
        await site.stop();
        await standIn.close();
      }
    });
  }
});
