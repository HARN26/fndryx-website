// The home page form's confirmation, per role, in a real browser, on the
// ordinary build (`npm run build`: not the live site, e-mail wording not set),
// which is what a preview shows. The form's call to /api/founder-forge is
// answered in the browser, so nothing is saved and no e-mail is sent. Every
// entry here is made up. The live site is tested in live-build.test.mjs.

import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { chromium } from "playwright";
import { startSite } from "../protected-page/helpers.mjs";

const FOUNDER_HEADING = "You’re signed up.";
const FOUNDER_MESSAGE =
  "Your invitation, with a personal code, arrives by e-mail within a day. It comes from founders@notify.fndryx.io, so check your spam folder if you do not see it. The assessment takes about 10 minutes.";
const PREVIEW_NOTE =
  "[Placeholder: preview only. The live site keeps today’s confirmation until the e-mail wording is final.]";
const OTHER_HEADING = "Thanks for reaching out.";
const OTHER_MESSAGE = "We’ll reply personally within two business days.";

const ENTRIES = [
  { role: "founder", heading: FOUNDER_HEADING, message: FOUNDER_MESSAGE },
  { role: "operator", heading: OTHER_HEADING, message: OTHER_MESSAGE },
  { role: "capital_provider", heading: OTHER_HEADING, message: OTHER_MESSAGE },
];

describe("join form confirmation", () => {
  let site;
  let browser;
  before(async () => {
    site = await startSite({ file: false });
    browser = await chromium.launch(
      process.env.PLAYWRIGHT_CHROMIUM_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } : {},
    );
  });
  after(async () => {
    await browser?.close();
    await site?.stop();
  });

  for (const entry of ENTRIES) {
    test(`${entry.role}: shows its confirmation`, async () => {
      const page = await browser.newPage();
      const sent = [];
      await page.route("**/api/founder-forge", (route) => {
        sent.push(route.request().postDataJSON());
        return route.fulfill({ status: 200, contentType: "application/json", body: '{"success":true}' });
      });
      await page.goto(`${site.base}/#join`);
      const form = page.locator("form").filter({ has: page.locator("#nm") });
      await form.locator("#role").selectOption(entry.role);
      await form.locator("#nm").fill("Test Person");
      await form.locator("#em").fill("test.person@example.com");
      await form.locator("#co").fill("Example Test Co");
      if (entry.role === "founder") await form.locator("#st").selectOption({ index: 1 });
      await form.locator('button[type="submit"]').click();

      const panel = page.locator('[aria-live="polite"]').filter({ hasText: entry.heading });
      await panel.waitFor();
      assert.equal((await panel.locator("h3").textContent())?.trim(), entry.heading);
      const paragraphs = (await panel.locator("p").allTextContents()).map((t) => t.replace(/\s+/g, " ").trim());
      assert.equal(paragraphs[0], entry.message);
      // On a preview, the new founder confirmation is marked as a placeholder.
      assert.deepEqual(paragraphs.slice(1), entry.role === "founder" ? [PREVIEW_NOTE] : []);
      assert.equal(sent.length, 1);
      assert.equal(sent[0].role, entry.role);

      const text = paragraphs[0];
      if (entry.role === "founder") {
        assert.match(text, /founders@notify\.fndryx\.io/);
        assert.match(text, /within a day/);
      }
      // No date, no event, nothing about capital.
      assert.doesNotMatch(text, /20\d\d|January|event|capital|fund/i);
      await page.close();
    });
  }
});
