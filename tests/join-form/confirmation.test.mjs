// The home page form's confirmation, per role, on three builds of the site,
// in a real browser, with each saved entry and each e-mail captured:
//
//   1. Preview, e-mail wording not set: the new founder confirmation, marked
//      as a placeholder on the page and in the e-mail. Entries go to the test
//      form only.
//   2. Live site, e-mail wording not set: the founder page and e-mail are
//      exactly today's, and the build log says the confirmation is hidden.
//   3. Live site, e-mail wording set: the new founder page, subject and
//      wording, and the build log no longer names the confirmation.
//
// In every build, program and investor entries show and get their
// confirmation as before.
//
// The live form, the test form and Resend are stood in for by a local server,
// so nothing is saved and no e-mail leaves this machine. Every entry and every
// wording here is made up. Each build goes into its own folder, so the
// ordinary build used by the other tests is left alone.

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
const PREVIEW_NOTE =
  "[Placeholder: preview only. The live site keeps today’s confirmation until the e-mail wording is final.]";
const EMAIL_PLACEHOLDER_LINE = "[PLACEHOLDER: the wording of this e-mail is not final.]";
const MADE_UP_WORDING = "Made-up final wording for this test only.";
const OTHER_HEADING = "Thanks for reaching out.";
const OTHER_MESSAGE = "We’ll reply personally within two business days.";
const OTHER_SUBJECT = "Your FNDRYx inquiry";

const CASES = [
  {
    name: "preview, e-mail wording not set",
    distDir: ".next-test-preview",
    env: { VERCEL_ENV: "preview", FOUNDER_CONFIRMATION_EMAIL_WORDING: "" },
    savesTo: "test",
    logLine: null,
    founder: { heading: NEW_HEADING, paragraphs: [NEW_MESSAGE, PREVIEW_NOTE] },
    founderEmail: (sent) => {
      assert.equal(sent.subject, NEW_SUBJECT);
      assert.ok(sent.text.startsWith(`${EMAIL_PLACEHOLDER_LINE}\n\n`), sent.text);
      assert.ok(sent.text.includes(NEW_MESSAGE), sent.text);
      assert.ok(sent.html.includes(EMAIL_PLACEHOLDER_LINE));
    },
  },
  {
    name: "live site, e-mail wording not set: today's page and today's e-mail, exactly",
    distDir: ".next-test-live-hidden",
    env: { VERCEL_ENV: "production", FOUNDER_CONFIRMATION_EMAIL_WORDING: "" },
    savesTo: "live",
    logLine: /^placeholders hidden: (.+, )?confirmation-email$/,
    founder: { heading: TODAY_HEADING, paragraphs: [TODAY_MESSAGE] },
    founderEmail: (sent) => {
      assert.equal(sent.subject, TODAY_EMAIL.subject);
      assert.equal(sent.html, TODAY_EMAIL.html);
      assert.equal(sent.text, TODAY_EMAIL.text);
    },
  },
  {
    name: "live site, e-mail wording set: the new page and the new e-mail",
    distDir: ".next-test-live-final",
    env: { VERCEL_ENV: "production", FOUNDER_CONFIRMATION_EMAIL_WORDING: MADE_UP_WORDING },
    savesTo: "live",
    // The founder form's own wordings are not set here, so the line may still
    // name them, but never the confirmation.
    logLine: /^placeholders hidden: (?!.*confirmation-email).+$/,
    founder: { heading: NEW_HEADING, paragraphs: [NEW_MESSAGE] },
    founderEmail: (sent) => {
      assert.equal(sent.subject, NEW_SUBJECT);
      assert.ok(sent.text.includes(MADE_UP_WORDING), sent.text);
      assert.ok(sent.html.includes(MADE_UP_WORDING));
      assert.doesNotMatch(`${sent.text}\n${sent.html}`, /placeholder|January 2027/i);
    },
  },
];

function build(distDir, env) {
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
        FNDRYX_TEST_DIST_DIR: distDir,
        ...env,
      },
    },
  );
  const log = `${result.stdout}\n${result.stderr}`;
  assert.equal(result.status, 0, `build failed:\n${log}`);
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

// Stands in for the live form (/live), the test form (/test) and Resend
// (/emails).
async function startStandIn() {
  const got = { live: [], test: [], emails: [] };
  const server = createServer((req, res) => {
    let body = "";
    req.on("data", (d) => (body += d));
    req.on("end", () => {
      const kind = { "/live": "live", "/test": "test", "/emails": "emails" }[req.url];
      if (kind) got[kind].push(JSON.parse(body));
      res.writeHead(kind ? 200 : 404, { "content-type": "application/json" });
      res.end('{"id":"stand-in"}');
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  return { base, got, close: () => new Promise((r) => server.close(r)) };
}

async function signUp(browser, site, role) {
  const page = await browser.newPage();
  // Founders sign up on /founders; programs and investors on the home page.
  await page.goto(role === "founder" ? `${site.base}/founders#sign-up` : `${site.base}/#join`);
  const form = page.locator("form").filter({ has: page.locator("#nm") });
  if (role !== "founder") await form.locator("#role").selectOption(role);
  await form.locator("#nm").fill("Test Person");
  await form.locator("#em").fill("test.person@example.com");
  await form.locator("#co").fill("Example Test Co");
  if (role === "founder") {
    if ((await form.locator("#ag").count()) > 0) {
      // The founder form's new questions (shown on previews).
      await form.locator("#ag").check();
      await form.locator("#us").check();
      await form.locator("#nc").selectOption({ index: 1 });
      await form.locator("#cs").selectOption({ index: 1 });
      await form.locator("#hf").selectOption({ index: 1 });
    } else {
      await form.locator("#st").selectOption({ index: 1 });
    }
  }
  await form.locator('button[type="submit"]').click();
  const panel = page.locator('[aria-live="polite"]');
  await panel.locator("h3").waitFor();
  const heading = (await panel.locator("h3").textContent()).trim();
  const paragraphs = (await panel.locator("p").allTextContents()).map((t) => t.replace(/\s+/g, " ").trim());
  await page.close();
  return { heading, paragraphs };
}

describe("join form confirmation", () => {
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
      const log = build(c.distDir, c.env);
      const lines = log.split("\n").filter((l) => l.startsWith("placeholders hidden:"));
      if (c.logLine) {
        assert.equal(lines.length, 1, lines.join("\n"));
        assert.match(lines[0], c.logLine);
      } else {
        assert.deepEqual(lines, []);
      }
      if (c.env.VERCEL_ENV === "production") {
        // Nothing marked as a placeholder can reach a visitor's browser.
        assert.doesNotMatch(browserFiles(c.distDir), /\[placeholder/i);
      }

      const standIn = await startStandIn();
      const site = await startSite({
        file: false,
        env: {
          VERCEL_ENV: c.env.VERCEL_ENV,
          FNDRYX_TEST_DIST_DIR: c.distDir,
          FORMSPREE_ENDPOINT: `${standIn.base}/live`,
          FORMSPREE_TEST_ENDPOINT: `${standIn.base}/test`,
          RESEND_API_KEY: "re_stand_in_key",
          RESEND_BASE_URL: standIn.base,
        },
      });
      try {
        const founder = await signUp(browser, site, "founder");
        assert.equal(founder.heading, c.founder.heading);
        assert.deepEqual(founder.paragraphs, c.founder.paragraphs);
        if (c.founder.heading === NEW_HEADING) {
          // Names the sender and "within a day"; no date, event or capital.
          assert.match(founder.paragraphs[0], /founders@notify\.fndryx\.io/);
          assert.match(founder.paragraphs[0], /within a day/);
          assert.doesNotMatch(founder.paragraphs[0], /20\d\d|January|event|capital|fund/i);
        }

        for (const role of ["operator", "capital_provider"]) {
          const shown = await signUp(browser, site, role);
          assert.equal(shown.heading, OTHER_HEADING);
          assert.deepEqual(shown.paragraphs, [OTHER_MESSAGE]);
        }

        // Saved to the right form only: the test form on a preview, the live
        // form on the live site.
        const other = c.savesTo === "live" ? "test" : "live";
        assert.equal(standIn.got[c.savesTo].length, 3);
        assert.equal(standIn.got[other].length, 0);
        assert.deepEqual(standIn.got[c.savesTo].map((e) => e.role), ["founder", "operator", "capital_provider"]);

        assert.equal(standIn.got.emails.length, 3);
        for (const sent of standIn.got.emails) assert.deepEqual(sent.to, ["test.person@example.com"]);
        c.founderEmail(standIn.got.emails[0]);
        for (const sent of standIn.got.emails.slice(1)) assert.equal(sent.subject, OTHER_SUBJECT);
      } finally {
        await site.stop();
        await standIn.close();
      }
    });
  }
});
