// The Summit page and its home page line (docs/summit-page.md). Settings are
// read when the site is built, so the site is built once per state below, each
// in its own temporary copy, at the same time. Every value here is made up.

import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { chromium } from "playwright";
import { readSummitSettings } from "../../src/lib/summit.ts";
import { COPY, DESCRIPTION, HOME_LINE, TITLE } from "./copy.mjs";

const run = promisify(execFile);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const TICKET = "https://tickets.example.com/made-up-summit";
const CLOSED = "Ticket sales have closed.";

const FULL = {
  SUMMIT_TICKET_LINK: TICKET,
  SUMMIT_VENUE: "Made-up Hall, 1 Example Street, Cincinnati",
  SUMMIT_SPONSOR: "Example Sponsor Co",
  SUMMIT_LOCAL_PARTNERS: "A made-up line about local partners.",
  SUMMIT_TABLE_LEADS:
    "Pat Example | Example Works | Made-up line one.\nSam Sample | Sample Labs | Made-up line two.",
  SUMMIT_FIRESIDE_SPEAKER: "A made-up line about the speaker.",
  SUMMIT_HAPPY_HOUR: "A made-up happy hour row",
  SUMMIT_EXTRA_QUESTION: "Is this a made-up question? | Yes, a made-up answer.",
  SUMMIT_FOUNDER_BLOCK: "on",
};
const STATES = {
  empty: { env: {} },
  ticketOnly: { env: { SUMMIT_TICKET_LINK: TICKET } },
  full: { env: FULL, pdfs: true },
  closed: { env: { ...FULL, SUMMIT_SALES_CLOSED: "on", SUMMIT_HOME_LINE: "off" } },
};

test("settings: empty, bracketed or malformed values count as not set", () => {
  const none = readSummitSettings({});
  assert.equal(none.ticketLink, null);
  assert.equal(none.homeLine, false);
  assert.equal(none.salesClosed, false);
  assert.equal(none.founderBlock, false);
  const bad = readSummitSettings({
    SUMMIT_TICKET_LINK: "javascript:alert(1)",
    SUMMIT_VENUE: "  ",
    SUMMIT_SPONSOR: "[sponsor's name]",
    SUMMIT_TABLE_LEADS: "\n[Name] | Company | Line\n",
    SUMMIT_EXTRA_QUESTION: "A question with no answer?",
    SUMMIT_HOME_LINE: "on",
  });
  assert.equal(bad.ticketLink, null);
  assert.equal(bad.venue, null);
  assert.equal(bad.sponsor, null);
  assert.deepEqual(bad.tableLeads, []);
  assert.equal(bad.extraQuestion, null);
  assert.equal(bad.homeLine, false, "no home page line while the page is unpublished");
  assert.equal(
    readSummitSettings({ SUMMIT_EXTRA_QUESTION: "Q? | Answer [to confirm]" }).extraQuestion,
    null,
  );
});

async function freePort() {
  return new Promise((resolve, reject) => {
    const srv = createServer();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

async function buildAndStart(work, name, { env, pdfs }) {
  const dir = join(work, name);
  mkdirSync(dir);
  for (const f of ["src", "public", "package.json", "package-lock.json", "next.config.ts", "postcss.config.mjs", "tsconfig.json"])
    cpSync(join(ROOT, f), join(dir, f), { recursive: true });
  // Start from no PDFs, whatever the repository holds.
  rmSync(join(dir, "public", "summit"), { recursive: true, force: true });
  if (pdfs) {
    mkdirSync(join(dir, "public", "summit"));
    for (const f of ["challenge-sheet.pdf", "worked-example.pdf"])
      writeFileSync(join(dir, "public", "summit", f), "%PDF-1.4 made up");
  }
  // Hard links are instant; copy if the temporary folder is on another disk.
  const from = join(ROOT, "node_modules");
  const to = join(dir, "node_modules");
  await run("cp", ["-al", from, to]).catch(async () => {
    rmSync(to, { recursive: true, force: true });
    await run("cp", ["-a", from, to]);
  });
  const childEnv = {
    PATH: process.env.PATH,
    HOME: process.env.HOME,
    NODE_ENV: "production",
    NEXT_TELEMETRY_DISABLED: "1",
    ...env,
  };
  const next = join(dir, "node_modules", "next", "dist", "bin", "next");
  await run(process.execPath, [next, "build"], { cwd: dir, env: childEnv, maxBuffer: 1 << 26 });
  const port = await freePort();
  const child = spawn(process.execPath, [next, "start", "-p", String(port), "-H", "127.0.0.1"], {
    cwd: dir,
    env: childEnv,
    stdio: "ignore",
  });
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; ; i++) {
    if (await fetch(`${base}/robots.txt`).then((r) => r.ok, () => false)) break;
    if (i > 240 || child.exitCode !== null) throw new Error(`${name}: the site did not start`);
    await new Promise((r) => setTimeout(r, 250));
  }
  return { base, child };
}

describe("the built site", () => {
  const sites = {};
  let work;
  let browser;
  before(async () => {
    work = mkdtempSync(join(tmpdir(), "summit-test-"));
    const results = await Promise.allSettled(
      Object.entries(STATES).map(async ([name, state]) => {
        sites[name] = await buildAndStart(work, name, state);
      }),
    );
    const failed = results.find((r) => r.status === "rejected");
    if (failed) throw failed.reason;
    browser = await chromium.launch(
      process.env.PLAYWRIGHT_CHROMIUM_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } : {},
    );
  });
  after(async () => {
    await browser?.close();
    for (const { child } of Object.values(sites)) {
      child.kill();
      await new Promise((r) => (child.exitCode !== null || child.signalCode ? r() : child.once("exit", r)));
    }
    if (work) rmSync(work, { recursive: true, force: true });
  });

  async function open(state, path, width = 390) {
    const page = await browser.newPage({ viewport: { width, height: 844 } });
    const res = await page.goto(sites[state].base + path);
    return { page, status: res.status() };
  }
  // The text of every line in <main>, in page order.
  const lines = (page) =>
    page.$$eval("main :is(h1,h2,h3,p,li,dt,dd,a.btn-primary,a.lnk)", (els) =>
      els.filter((e) => !e.querySelector("p")).map((e) => e.textContent.replace(/\s+/g, " ").trim()),
    );
  const hrefs = (page) => page.$$eval("a", (as) => as.map((a) => a.getAttribute("href")));

  test("no ticket link: the page is not published and nothing points to it", async () => {
    const { page, status } = await open("empty", "/summit");
    assert.equal(status, 404);
    assert.ok(!(await page.content()).includes("Cincinnati"));
    const home = await open("empty", "/");
    assert.ok(!(await home.page.content()).includes("Cincinnati"));
    assert.ok(!(await (await fetch(`${sites.empty.base}/sitemap.xml`)).text()).includes("/summit"));
  });

  test("ticket link only: the approved copy word for word, and nothing else", async () => {
    const { page, status } = await open("ticketOnly", "/summit");
    assert.equal(status, 200);
    assert.deepEqual(await lines(page), COPY);
    // Nothing in <main> sits outside those lines.
    const squash = (s) => s.replace(/\s+/g, "");
    assert.equal(squash(await page.locator("main").textContent()), squash(COPY.join("")));
    assert.equal(await page.title(), TITLE);
    assert.equal(await page.locator('meta[name="description"]').getAttribute("content"), DESCRIPTION);
    assert.ok((await (await fetch(`${sites.ticketOnly.base}/sitemap.xml`)).text()).includes("https://fndryx.io/summit"));
  });

  test("words: no brackets, free, rank or score; rating only in its one line", async () => {
    for (const state of ["ticketOnly", "full", "closed"]) {
      const { page } = await open(state, "/summit");
      const text = await page.locator("body").innerText();
      assert.doesNotMatch(text, /[[\]]|\bfree\b|\brank|\bscore/i);
      assert.equal(text.match(/rating/gi).length, 1);
      assert.ok(text.includes("It is a report, not a rating"));
    }
  });

  test("every Reserve now button, the header's too, opens the ticket link in a new tab", async () => {
    for (const width of [390, 1280]) {
      const { page } = await open("ticketOnly", "/summit", width);
      const buttons = page.getByRole("link", { name: "Reserve now" });
      assert.equal(await buttons.count(), 3);
      for (const b of await buttons.all()) {
        assert.equal(await b.getAttribute("href"), TICKET);
        assert.equal(await b.getAttribute("target"), "_blank");
      }
    }
  });

  test("founder block off: no link to a form anywhere on the page", async () => {
    const { page } = await open("ticketOnly", "/summit");
    assert.equal(await page.locator("form, input").count(), 0);
    const all = await hrefs(page);
    assert.ok(!all.some((h) => /founders|#join|#talk|#founder-forge/.test(h)), all.join(" "));
  });

  test("everything set: each part shows in its place", async () => {
    const { page } = await open("full", "/summit");
    const got = await lines(page);
    for (const line of [
      "Where",
      FULL.SUMMIT_VENUE,
      "Who leads the tables",
      FULL.SUMMIT_FIRESIDE_SPEAKER,
      FULL.SUMMIT_HAPPY_HOUR,
      "Thank you to Example Sponsor Co, the sponsor of the Founders Summit in Cincinnati.",
      FULL.SUMMIT_LOCAL_PARTNERS,
      "Yes, a made-up answer.",
      "Your challenge sheet (PDF)",
      "See a worked example (PDF). It is fictional.",
      "Not coming to Cincinnati?",
      "Cincinnati is the first Founders Summit. The next one goes where founders sign up. Know where you stand. Know what to work on next. The FNDRYx assessment is open to every founder, with or without a seat.",
    ])
      assert.ok(got.includes(line), line);
    assert.ok(!got.includes("Happy hour and Founder Mic"));
    const text = await page.locator("main").innerText();
    for (const s of ["Pat Example", "Sample Labs", "Made-up line two."]) assert.ok(text.includes(s), s);
    const questions = await page.locator("main h3").allTextContents();
    assert.equal(questions.length, 5);
    assert.equal(questions[2], "Is this a made-up question?");
    assert.equal(await page.getByRole("link", { name: "Sign up" }).getAttribute("href"), "/founders?src=summitpage");
    for (const f of ["challenge-sheet", "worked-example"])
      assert.equal((await fetch(`${sites.full.base}/summit/${f}.pdf`)).status, 200);
  });

  test("sales closed: no button or price line, the closed line instead, page still up", async () => {
    for (const width of [390, 1280]) {
      const { page, status } = await open("closed", "/summit", width);
      assert.equal(status, 200);
      const text = await page.locator("body").innerText();
      assert.ok(!text.includes("Reserve now"));
      assert.ok(!text.includes("Seats are limited"));
      assert.equal(text.split(CLOSED).length - 1, 3, "header, top and bottom");
      assert.ok(!(await hrefs(page)).includes(TICKET));
    }
  });

  test("home page line: shows with its switch on, leaves no gap when off", async () => {
    const on = await open("ticketOnly", "/");
    const line = on.page.locator("main > div").first();
    assert.equal((await line.innerText()).replace(/\s+/g, " ").trim(), HOME_LINE);
    assert.equal(await on.page.getByRole("link", { name: "See the afternoon" }).getAttribute("href"), "/summit");
    const off = await open("closed", "/");
    assert.ok(!(await off.page.content()).includes("Founders Summit"));
    const gap = await off.page.evaluate(
      () => document.querySelector("#top").getBoundingClientRect().top - document.querySelector("header").getBoundingClientRect().bottom,
    );
    assert.equal(gap, 0);
  });

  test("nothing scrolls sideways, from small phones to desktop", async () => {
    for (const state of ["ticketOnly", "full", "closed"])
      for (const path of ["/summit", "/"])
        for (const width of [320, 390, 768, 1024, 1280]) {
          const { page } = await open(state, path, width);
          const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          assert.ok(over <= 0, `${state} ${path} at ${width}px is ${over}px too wide`);
          await page.close();
        }
  });

  test("screenshots, only when SUMMIT_SHOTS names a folder", { skip: !process.env.SUMMIT_SHOTS }, async () => {
    for (const [state, path] of [["ticketOnly", "/summit"], ["full", "/summit"], ["closed", "/summit"], ["ticketOnly", "/"]])
      for (const width of [390, 1280]) {
        const { page } = await open(state, path, width);
        const name = `${state}-${path === "/" ? "home" : "summit"}-${width}.png`;
        await page.screenshot({ path: join(process.env.SUMMIT_SHOTS, name), fullPage: path !== "/" });
        await page.close();
      }
  });
});
