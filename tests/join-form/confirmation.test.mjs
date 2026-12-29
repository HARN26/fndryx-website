// The new founder sign-up (the form's new questions and the new
// confirmation, page and e-mail) on five builds of the site, in a real
// browser, with each saved entry and each e-mail captured:
//
//   1. Preview, nothing set: the new sign-up, with the confirmation marked as
//      a placeholder on the page and in the e-mail. Entries go to the test
//      form only.
//   2. Live site, nothing set: today's form, page and e-mail, exactly.
//   3. Live site, the three form wordings set, the e-mail wording not: still
//      today's form, page and e-mail, exactly.
//   4. Live site, the e-mail wording set, the form wordings not: still
//      today's form, page and e-mail, exactly.
//   5. Live site, all four set: the new form, page, subject and wording.
//
// The text beside the form keeps today's founder line while the new sign-up
// is off (cases 2 to 4) and loses it once it is on (cases 1 and 5).
//
// Each live build's log line is checked word for word. In every build,
// program and investor entries show and get their confirmation as before.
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
const JOIN_TEXT_TODAY =
  "FNDRYx opens through partner programs and events. Tell us who you are. Founders hear from us when a partner program or event opens. Programs and investors hear from Patrick or Kevin.";
// Once the new sign-up is on, the home page text is the founder page's
// approved wording, with a "For founders" button under it.
const JOIN_TEXT_NEW = "Tell us who you are. Programs and investors hear from Patrick or Kevin.";
const OTHER_HEADING = "Thanks for reaching out.";
const OTHER_MESSAGE = "We’ll reply personally within two business days.";
const OTHER_SUBJECT = "Your FNDRYx inquiry";

const FORM_FINAL = {
  FOUNDER_AGE_WORDING: "Made-up age line.",
  FOUNDER_US_WORDING: "Made-up place line.",
  FOUNDER_PRIVACY_WORDING: "Made-up privacy line, see the Privacy Policy for more.",
};
const NOTHING_SET = {
  FOUNDER_AGE_WORDING: "",
  FOUNDER_US_WORDING: "",
  FOUNDER_PRIVACY_WORDING: "",
  FOUNDER_CONFIRMATION_EMAIL_WORDING: "",
};
const MADE_UP = [...Object.values(FORM_FINAL), MADE_UP_WORDING];

const todaysEmail = (sent) => {
  assert.equal(sent.subject, TODAY_EMAIL.subject);
  assert.equal(sent.html, TODAY_EMAIL.html);
  assert.equal(sent.text, TODAY_EMAIL.text);
};
const TODAY = { newForm: false, founder: { heading: TODAY_HEADING, paragraphs: [TODAY_MESSAGE] }, founderEmail: todaysEmail };

const CASES = [
  {
    name: "preview, nothing set: the new sign-up, confirmation marked as a placeholder",
    distDir: ".next-test-preview",
    env: { ...NOTHING_SET, VERCEL_ENV: "preview" },
    savesTo: "test",
    logLine: null,
    newForm: true,
    founder: { heading: NEW_HEADING, paragraphs: [NEW_MESSAGE, PREVIEW_NOTE] },
    founderEmail: (sent) => {
      assert.equal(sent.subject, NEW_SUBJECT);
      assert.ok(sent.text.startsWith(`${EMAIL_PLACEHOLDER_LINE}\n\n`), sent.text);
      assert.ok(sent.text.includes(NEW_MESSAGE), sent.text);
      assert.ok(sent.html.includes(EMAIL_PLACEHOLDER_LINE));
    },
  },
  {
    name: "live site, nothing set: today's form, page and e-mail, exactly",
    distDir: ".next-test-live-none",
    env: { ...NOTHING_SET, VERCEL_ENV: "production" },
    savesTo: "live",
    logLine:
      "placeholders hidden: age-tickbox, us-tickbox, privacy-line, confirmation-email, founders-who-sees, founders-eligibility | new founder sign-up: OFF, missing FOUNDER_AGE_WORDING, FOUNDER_US_WORDING, FOUNDER_PRIVACY_WORDING, FOUNDER_CONFIRMATION_EMAIL_WORDING | founder page: NOT PUBLISHED",
    ...TODAY,
  },
  {
    name: "live site, form wordings set, e-mail wording not: today's form, page and e-mail, exactly",
    distDir: ".next-test-live-form-only",
    env: { ...NOTHING_SET, ...FORM_FINAL, VERCEL_ENV: "production" },
    savesTo: "live",
    logLine:
      "placeholders hidden: confirmation-email, founders-who-sees, founders-eligibility | new founder sign-up: OFF, missing FOUNDER_CONFIRMATION_EMAIL_WORDING | founder page: NOT PUBLISHED",
    ...TODAY,
  },
  {
    name: "live site, e-mail wording set, form wordings not: today's form, page and e-mail, exactly",
    distDir: ".next-test-live-email-only",
    env: { ...NOTHING_SET, FOUNDER_CONFIRMATION_EMAIL_WORDING: MADE_UP_WORDING, VERCEL_ENV: "production" },
    savesTo: "live",
    logLine:
      "placeholders hidden: age-tickbox, us-tickbox, privacy-line, founders-who-sees, founders-eligibility | new founder sign-up: OFF, missing FOUNDER_AGE_WORDING, FOUNDER_US_WORDING, FOUNDER_PRIVACY_WORDING | founder page: NOT PUBLISHED",
    ...TODAY,
  },
  {
    name: "live site, all four set: the new form, page and e-mail",
    distDir: ".next-test-live-all",
    env: { ...FORM_FINAL, FOUNDER_CONFIRMATION_EMAIL_WORDING: MADE_UP_WORDING, VERCEL_ENV: "production" },
    savesTo: "live",
    // The founder page's own two wordings are not set here.
    logLine: "placeholders hidden: founders-who-sees, founders-eligibility | new founder sign-up: ON | founder page: PUBLISHED",
    newForm: true,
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

// founderPage: whether /founders is published in this build. While it is
// not, founders sign up on the home page, as before.
async function signUp(browser, site, role, founderPage) {
  const page = await browser.newPage();
  // The text beside the home page's form, read first.
  await page.goto(`${site.base}/#join`);
  const joinText = (await page.locator("#join h2 + p").innerText()).replace(/\s+/g, " ").trim();
  // Then the form: founders sign up on /founders while it is published.
  const onFounderPage = role === "founder" && founderPage;
  if (onFounderPage) await page.goto(`${site.base}/founders#sign-up`);
  const form = page.locator("form").filter({ has: page.locator("#nm") });
  if (!onFounderPage) await form.locator("#role").selectOption(role);
  await form.locator("#nm").fill("Test Person");
  await form.locator("#em").fill("test.person@example.com");
  await form.locator("#co").fill("Example Test Co");
  const newForm = (await form.locator("#ag").count()) > 0;
  if (role === "founder") {
    if (newForm) {
      // The founder form's new questions (shown on previews).
      await form.locator("#ag").check();
      await form.locator("#us").check();
      await form.locator("#nc").selectOption({ index: 1 });
      const zip = form.locator("#zp");
      if (await zip.count()) await zip.fill("02139");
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
  return { heading, paragraphs, newForm, joinText };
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
      assert.deepEqual(lines, c.logLine ? [c.logLine] : []);
      if (c.env.VERCEL_ENV === "production") {
        // Nothing marked as a placeholder can reach a visitor's browser, and
        // while the new sign-up is off, no new wording either.
        const files = browserFiles(c.distDir);
        assert.doesNotMatch(files, /\[placeholder|wording to come/i);
        if (!c.newForm) for (const w of MADE_UP) assert.ok(!files.includes(w), w);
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
        const founder = await signUp(browser, site, "founder", c.newForm);
        assert.equal(founder.newForm, c.newForm, "new founder questions shown");
        // The text beside the form: today's while the new sign-up is off,
        // without the founder line once it is on.
        assert.equal(founder.joinText, c.newForm ? JOIN_TEXT_NEW : JOIN_TEXT_TODAY);
        assert.equal(founder.heading, c.founder.heading);
        assert.deepEqual(founder.paragraphs, c.founder.paragraphs);
        if (c.founder.heading === NEW_HEADING) {
          // Names the sender and "within a day"; no date, event or capital.
          assert.match(founder.paragraphs[0], /founders@notify\.fndryx\.io/);
          assert.match(founder.paragraphs[0], /within a day/);
          assert.doesNotMatch(founder.paragraphs[0], /20\d\d|January|event|capital|fund/i);
        }

        for (const role of ["operator", "capital_provider"]) {
          const shown = await signUp(browser, site, role, c.newForm);
          assert.equal(shown.heading, OTHER_HEADING);
          assert.deepEqual(shown.paragraphs, [OTHER_MESSAGE]);
        }

        // Saved to the right form only: the test form on a preview, the live
        // form on the live site.
        const other = c.savesTo === "live" ? "test" : "live";
        assert.equal(standIn.got[c.savesTo].length, 3);
        assert.equal(standIn.got[other].length, 0);
        assert.deepEqual(standIn.got[c.savesTo].map((e) => e.role), ["founder", "operator", "capital_provider"]);
        // Today's form saves the company stage; the new one saves the new
        // questions instead.
        const founderEntry = standIn.got[c.savesTo][0];
        assert.equal("age18" in founderEntry, c.newForm);
        assert.equal("stage" in founderEntry, !c.newForm);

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
