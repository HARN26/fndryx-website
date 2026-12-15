// Protected page: in a real browser (Chromium via Playwright), at desktop and
// phone width. Web font requests are answered locally with a made-up font, so
// the test needs no network but still proves no header blocks them.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";
import { chromium } from "playwright";
import {
  ADDRESS,
  LIVE_ENV,
  MARKERS,
  PASSWORD_A,
  ROOT,
  SCRIPT_MARKER,
  WRONG_PASSWORD,
  findTraces,
  startSite,
} from "./helpers.mjs";

const FONT = readFileSync(join(ROOT, "node_modules", "@fontsource", "dm-sans", "files", "dm-sans-latin-400-normal.woff2"));
const FONT_CSS = `@font-face {
  font-family: "Stand In Sans";
  font-style: normal;
  font-weight: 400;
  src: url(https://fonts.gstatic.com/s/standinsans/v1/stand-in.woff2) format("woff2");
}`;

const VIEWPORTS = [
  { name: "desktop", viewport: { width: 1280, height: 800 } },
  { name: "phone", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 },
];

describe("in a browser", () => {
  let site;
  let browser;
  before(async () => {
    site = await startSite({ env: LIVE_ENV });
    browser = await chromium.launch(
      process.env.PLAYWRIGHT_CHROMIUM_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } : {},
    );
  });
  after(async () => {
    await browser?.close();
    await site?.stop();
  });

  for (const v of VIEWPORTS) {
    test(`${v.name}: the form, then the whole stand-in page with its fonts, styles and script`, async () => {
      const { name, ...options } = v;
      let visitor = 0;
      const context = await browser.newContext({
        ...options,
        extraHTTPHeaders: { "x-forwarded-for": `192.0.2.${name === "desktop" ? 10 : 20}${visitor++}` },
      });
      const page = await context.newPage();
      const problems = [];
      page.on("console", (m) => {
        if (m.type() === "error") problems.push(`console: ${m.text()}`);
      });
      page.on("pageerror", (e) => problems.push(`page error: ${e.message}`));
      page.on("requestfailed", (r) => problems.push(`request failed: ${r.url()} ${r.failure()?.errorText}`));
      const fontRequests = [];
      await context.route("https://fonts.googleapis.com/**", (route) => {
        fontRequests.push(route.request().url());
        return route.fulfill({ status: 200, contentType: "text/css", body: FONT_CSS, headers: { "access-control-allow-origin": "*" } });
      });
      await context.route("https://fonts.gstatic.com/**", (route) => {
        fontRequests.push(route.request().url());
        return route.fulfill({ status: 200, contentType: "font/woff2", body: FONT, headers: { "access-control-allow-origin": "*" } });
      });

      // 1. The form: nothing of the page.
      await page.goto(site.base + ADDRESS);
      assert.deepEqual(findTraces(await page.content()), []);
      assert.equal(await page.locator("input").count(), 1);
      assert.equal(await page.locator("input").getAttribute("type"), "password");

      // 2. A wrong password: still nothing of the page.
      await page.fill("input[type=password]", WRONG_PASSWORD);
      await Promise.all([page.waitForLoadState("load"), page.click("button[type=submit]")]);
      await page.waitForSelector("text=That password did not work.");
      assert.deepEqual(findTraces(await page.content()), []);

      // 3. The right password: the whole stand-in page. (The refusal above is
      // logged by the browser as a failed load; only what follows counts.)
      problems.length = 0;
      await page.fill("input[type=password]", PASSWORD_A);
      await Promise.all([page.waitForURL(site.base + ADDRESS), page.click("button[type=submit]")]);
      await page.waitForSelector(`text=${SCRIPT_MARKER}`);
      await page.evaluate(() => document.fonts.ready);

      const text = await page.innerText("body");
      for (const m of [...MARKERS, SCRIPT_MARKER]) assert.ok(text.includes(m), `${name}: shows "${m}"`);

      // Its own styles apply.
      const box = await page.evaluate(() => getComputedStyle(document.getElementById("styled-box")).backgroundColor);
      assert.equal(box, "rgb(12, 34, 56)", `${name}: the page's own styles apply`);
      // Its web fonts load from fonts.googleapis.com and fonts.gstatic.com.
      assert.ok(fontRequests.some((u) => u.startsWith("https://fonts.googleapis.com/")), "font CSS requested");
      assert.ok(fontRequests.some((u) => u.startsWith("https://fonts.gstatic.com/")), "font file requested");
      const fontLoaded = await page.evaluate(() =>
        [...document.fonts].some((f) => f.family.replace(/"/g, "") === "Stand In Sans" && f.status === "loaded"),
      );
      assert.ok(fontLoaded, `${name}: the web font loaded`);
      // Nothing blocked or broken, and it fits the screen.
      assert.deepEqual(problems, [], `${name}: no blocked requests or errors`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert.ok(overflow <= 0, `${name}: no sideways scrolling (overflow ${overflow}px)`);

      await context.close();
    });
  }
});
