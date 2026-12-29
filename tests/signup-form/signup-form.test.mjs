// The founder sign-up form's questions, link tag and settings
// (docs/founder-sign-up-form.md). Wording settings are read when the site is
// built, so the site is built once per state below, each in its own temporary
// copy, at the same time.
//
// Formspree and Resend are stood in for by a local server: nothing is saved
// and no e-mail leaves this machine. Every value here is made up.
//
// Run: node --test tests/signup-form/signup-form.test.mjs

import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { chromium } from "playwright";
import { founderFormBuild, isWordingSet } from "../../src/lib/founder-form-settings.ts";
import { cleanSrcTag, isZip } from "../../src/lib/join-form.ts";

const run = promisify(execFile);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

const FINAL = {
  FOUNDER_AGE_WORDING: "Made-up age line.",
  FOUNDER_US_WORDING: "Made-up place line.",
  FOUNDER_PRIVACY_WORDING: "Made-up privacy line, see the Privacy Policy for more.",
};
const STATES = {
  // One wording still to come: that alone keeps every new question hidden.
  liveMissing: { VERCEL_ENV: "production", ...FINAL, FOUNDER_US_WORDING: "Wording to come" },
  // All wording set includes the founder confirmation e-mail's.
  liveFinal: {
    VERCEL_ENV: "production",
    ...FINAL,
    FOUNDER_CONFIRMATION_EMAIL_WORDING: "Made-up confirmation line.",
    // The founder page's two wordings, so nothing is hidden.
    FOUNDERS_WHO_SEES_WORDING: "Made-up answer.",
    FOUNDERS_ELIGIBILITY_WORDING: "Made-up eligibility line.",
  },
  preview: { VERCEL_ENV: "preview" },
};

const UNTICKED = "FNDRYx is open to founders aged 18 or over in the United States for now.";
const SAVE_FAILED = "Something went wrong. Please try again.";
const PERSON = { fullName: "Test Founder", email: "delivered@resend.dev", company: "Made-Up Company" };
const NEW_ANSWERS = {
  age18: "true",
  usBased: "true",
  nearestCity: "Dayton",
  zip: "02139",
  companyStage: "An idea",
  heardFrom: "A program, accelerator or university",
};

test("a wording counts as set only when it is final", () => {
  for (const v of [undefined, "", "  ", "[Wording]", "Wording to come", "WORDING TO COME.", "Placeholder"])
    assert.equal(isWordingSet(v), false, String(v));
  assert.equal(isWordingSet("Made-up age line."), true);
});

test("the new questions are off unless all three are set or it is a preview", () => {
  const live = founderFormBuild({ VERCEL_ENV: "production" });
  assert.deepEqual(live.hidden, ["age-tickbox", "us-tickbox", "privacy-line"]);
  assert.deepEqual(new Set(Object.values(live.values)), new Set(["off", ""]));
  // Vercel did not say which copy of the site this is: treated like the live site.
  assert.equal(founderFormBuild({}).values.FNDRYX_FOUNDER_QUESTIONS, "off");
  assert.equal(founderFormBuild({ VERCEL_ENV: "preview" }).values.FNDRYX_FOUNDER_QUESTIONS, "on");
  assert.deepEqual(founderFormBuild(STATES.liveFinal).hidden, []);
});

test("link tags: letters, digits and hyphens, 40 at most", () => {
  assert.equal(cleanSrcTag("linkedin-kevin"), "linkedin-kevin");
  assert.equal(cleanSrcTag("a".repeat(40)), "a".repeat(40));
  for (const bad of ["a".repeat(41), "a b", "a_b", "name@example.com", "a\n", "", undefined, 7])
    assert.equal(cleanSrcTag(bad), "", String(bad));
});

test("ZIP codes: exactly five digits, as text", () => {
  for (const good of ["45202", "02139"]) assert.equal(isZip(good), true, good);
  for (const bad of ["", "4520", "452021", "4520a", "45202-1234", " 45202", "45202\n", "٤٥٢٠٢", 45202, undefined])
    assert.equal(isZip(bad), false, String(bad));
});

const listen = (srv) => new Promise((r) => srv.listen(0, "127.0.0.1", () => r(srv.address().port)));

async function freePort() {
  const srv = createServer();
  const port = await listen(srv);
  await new Promise((r) => srv.close(r));
  return port;
}

// Stands in for the live form, the test form and the e-mail service.
async function startStandIn() {
  const got = { live: [], test: [], emails: [] };
  const state = { failSaves: false };
  const srv = createServer((req, res) => {
    let body = "";
    req.on("data", (d) => (body += d));
    req.on("end", () => {
      const kind = { "/live": "live", "/test": "test", "/emails": "emails" }[req.url];
      const fail = !kind || (kind !== "emails" && state.failSaves);
      if (!fail) got[kind].push(JSON.parse(body));
      res.writeHead(fail ? 500 : 200, { "content-type": "application/json" });
      res.end('{"id":"made-up"}');
    });
  });
  const base = `http://127.0.0.1:${await listen(srv)}`;
  return { base, got, state, close: () => new Promise((r) => srv.close(r)) };
}

async function buildCopy(work, name, env) {
  const dir = join(work, name);
  mkdirSync(dir);
  for (const f of ["src", "public", "package.json", "package-lock.json", "next.config.ts", "postcss.config.mjs", "tsconfig.json"])
    cpSync(join(ROOT, f), join(dir, f), { recursive: true });
  // Hard links are instant; copy if the temporary folder is on another disk.
  const to = join(dir, "node_modules");
  await run("cp", ["-al", join(ROOT, "node_modules"), to]).catch(async () => {
    rmSync(to, { recursive: true, force: true });
    await run("cp", ["-a", join(ROOT, "node_modules"), to]);
  });
  const next = join(to, "next", "dist", "bin", "next");
  const base = { PATH: process.env.PATH, HOME: process.env.HOME, NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1" };
  const { stdout } = await run(process.execPath, [next, "build"], { cwd: dir, env: { ...base, ...env }, maxBuffer: 1 << 26 });
  return { dir, next, log: stdout, env: { ...base, ...env } };
}

async function start(built, extraEnv) {
  const port = await freePort();
  const child = spawn(process.execPath, [built.next, "start", "-p", String(port), "-H", "127.0.0.1"], {
    cwd: built.dir,
    env: { ...built.env, RESEND_API_KEY: "re_made_up", ...extraEnv },
    stdio: "ignore",
  });
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; ; i++) {
    if (await fetch(`${base}/robots.txt`).then((r) => r.ok, () => false)) break;
    if (i > 200 || child.exitCode !== null) throw new Error("the site did not start");
    await new Promise((r) => setTimeout(r, 150));
  }
  return {
    base,
    stop: () => new Promise((r) => (child.once("exit", r), child.kill())),
  };
}

// Everything a visitor's browser can be sent: pages and scripts.
function browserText(dir) {
  const out = [];
  for (const root of [join(dir, ".next", "static"), join(dir, ".next", "server", "app")])
    for (const f of readdirSync(root, { recursive: true }))
      if (/\.(html|rsc|css)$/.test(f) || (root.endsWith("static") && f.endsWith(".js")))
        out.push(readFileSync(join(root, f), "utf8"));
  assert.ok(out.length > 10);
  return out.join("\n");
}

describe("the built site", () => {
  let work, standIn, browser;
  const built = {};
  const site = {};
  before(async () => {
    work = mkdtempSync(join(tmpdir(), "signup-form-test-"));
    standIn = await startStandIn();
    const forms = {
      FORMSPREE_ENDPOINT: `${standIn.base}/live`,
      FORMSPREE_TEST_ENDPOINT: `${standIn.base}/test`,
      RESEND_BASE_URL: standIn.base,
    };
    await Promise.all(
      Object.entries(STATES).map(async ([name, env]) => {
        built[name] = await buildCopy(work, name, env);
        site[name] = await start(built[name], forms);
      }),
    );
    site.previewNoTestForm = await start(built.preview, { ...forms, FORMSPREE_TEST_ENDPOINT: "" });
    browser = await chromium.launch(
      process.env.PLAYWRIGHT_CHROMIUM_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } : {},
    );
  });
  after(async () => {
    await browser?.close();
    await Promise.all(Object.values(site).map((s) => s.stop()));
    await standIn?.close();
    if (work) rmSync(work, { recursive: true, force: true });
  });

  const reset = () => {
    for (const list of Object.values(standIn.got)) list.length = 0;
    standIn.state.failSaves = false;
  };

  // The founder form is on /founders while the founder page is published (the
  // new sign-up ON, or a preview). The liveMissing test opens the home page.
  async function openForm(name, { path = "/founders", phone = false } = {}) {
    reset();
    const context = await browser.newContext(
      phone ? { viewport: { width: 375, height: 800 }, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 900 } },
    );
    const page = await context.newPage();
    await page.goto(site[name].base + path, { waitUntil: "networkidle" });
    const form = page.locator("form");
    return { page, form, close: () => context.close() };
  }
  async function fill(form, { ticks = ["#ag", "#us"], picks = true, zip = NEW_ANSWERS.zip } = {}) {
    await form.locator("#nm").fill(PERSON.fullName);
    await form.locator("#em").fill(PERSON.email);
    await form.locator("#co").fill(PERSON.company);
    for (const t of ticks) await form.locator(t).check();
    if (!picks) return;
    await form.locator("#nc").selectOption(NEW_ANSWERS.nearestCity);
    await form.locator("#zp").fill(zip);
    await form.locator("#cs").selectOption(NEW_ANSWERS.companyStage);
    await form.locator("#hf").selectOption(NEW_ANSWERS.heardFrom);
  }
  const send = (form) => form.locator("button[type=submit]").click();
  const post = (name, body) =>
    fetch(`${site[name].base}/api/founder-forge`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });

  test("live, a wording still to come: today's founder form, saved exactly as today", async () => {
    const lines = built.liveMissing.log.split("\n").filter((l) => l.includes("placeholders hidden"));
    // The founder confirmation e-mail's wording is not set here either.
    assert.deepEqual(lines, [
      "placeholders hidden: us-tickbox, confirmation-email, founders-who-sees, founders-eligibility | new founder sign-up: OFF, missing FOUNDER_US_WORDING, FOUNDER_CONFIRMATION_EMAIL_WORDING | founder page: NOT PUBLISHED",
    ]);
    assert.doesNotMatch(browserText(built.liveMissing.dir), /wording to come|Made-up age line/i);

    const { page, form, close } = await openForm("liveMissing", { path: "/?src=linkedin-kevin" });
    // The new sign-up is OFF here, so the founder page is not published and
    // the founder form is on the home page, as today.
    assert.equal((await fetch(`${site.liveMissing.base}/founders`)).status, 404);
    assert.equal(await form.locator("input[type=checkbox], #nc, #zp, #cs, #hf").count(), 0);
    assert.deepEqual(await form.locator("label").allInnerTexts(), [
      "Your role", "Full name", "Email", "Company or organization", "Company stage",
    ]);
    assert.equal(await form.locator("button").innerText(), "Join the founder list");
    assert.equal(await form.locator("p").innerText(), "We use this to contact you about FNDRYx. Privacy Policy");
    await fill(form, { ticks: [], picks: false });
    await form.locator("#st").selectOption("Pre-revenue");
    await send(form);
    await page.getByText("You’re on the list.").waitFor();
    assert.deepEqual(standIn.got.live, [{ role: "founder", ...PERSON, source: "home", stage: "Pre-revenue" }]);
    await close();
  });

  for (const phone of [true, false]) {
    test(`live, all wording set, ${phone ? "phone" : "desktop"}: every new column and the link tag are saved`, async () => {
      const { page, form, close } = await openForm("liveFinal", { path: "/founders?src=linkedin-kevin", phone });
      assert.deepEqual(await form.locator("label").allInnerTexts(), [
        "Full name", "E-mail", "Company",
        FINAL.FOUNDER_AGE_WORDING, FINAL.FOUNDER_US_WORDING,
        "Nearest city", "ZIP code", "Where is the company today?", "How did you hear about FNDRYx?",
      ]);
      const options = async (id) => (await form.locator(`${id} option`).allInnerTexts()).slice(1).join(" · ");
      assert.equal(await options("#nc"), "Cincinnati · Dayton · Columbus · Indianapolis · Louisville · Lexington · Elsewhere in the United States");
      assert.equal(await options("#cs"), "An idea · Building the product · First customers · Growing revenue");
      assert.equal(await options("#hf"), "A founder · Kevin or Patrick · Midwest House · A program, accelerator or university · LinkedIn · An event · Somewhere else");
      assert.equal(await form.locator("#zp").getAttribute("inputmode"), "numeric");
      assert.equal(await form.locator("button").innerText(), "Sign up");
      assert.equal(await form.locator("p").innerText(), `Your invitation arrives by e-mail within a day. ${FINAL.FOUNDER_PRIVACY_WORDING}`);
      assert.equal(await form.getByRole("link", { name: "Privacy Policy" }).getAttribute("href"), "/privacy");
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "scrolls sideways");

      // A link on the page changes the address; the tag is kept.
      await page.evaluate(() => history.replaceState(null, "", "/founders#sign-up"));
      await fill(form);
      await send(form);
      await form.waitFor({ state: "detached" });
      assert.deepEqual(standIn.got.live, [{ role: "founder", ...PERSON, source: "founders", ...NEW_ANSWERS, srcTag: "linkedin-kevin" }]);
      assert.equal(standIn.got.test.length, 0);
      await close();
    });
  }

  test("live, all wording set: the build log says none", () => {
    assert.match(built.liveFinal.log, /^placeholders hidden: none \| new founder sign-up: ON \| founder page: PUBLISHED$/m);
  });

  test("a box left unticked, or a question skipped, is not sent", async () => {
    for (const ticks of [[], ["#ag"], ["#us"]]) {
      const { form, close } = await openForm("liveFinal");
      await fill(form, { ticks });
      await send(form);
      assert.equal(await form.getByRole("alert").innerText(), UNTICKED);
      await close();
    }
    const { form, close } = await openForm("liveFinal");
    await fill(form, { picks: false });
    await send(form);
    assert.equal(await form.getByRole("alert").innerText(), "Please choose one.");
    await close();

    // The server refuses the same entries, whatever the page did.
    const good = { role: "founder", source: "home", ...PERSON, ...NEW_ANSWERS };
    for (const bad of [{ age18: "" }, { usBased: undefined }, { usBased: "yes" }, { nearestCity: "Atlantis" }, { heardFrom: "" }]) {
      const res = await post("liveFinal", { ...good, ...bad });
      assert.equal(res.status, 400, JSON.stringify(bad));
    }
    assert.deepEqual(standIn.got, { live: [], test: [], emails: [] });
  });

  test("a ZIP code that is missing or not five digits is not sent", async () => {
    const { form, close } = await openForm("liveFinal");
    for (const zip of ["", "4520", "452021", "4520a"]) {
      await fill(form, { zip });
      await send(form);
      assert.equal(await form.getByRole("alert").innerText(), "Enter a five-digit ZIP code.", zip);
      const res = await post("liveFinal", { role: "founder", source: "home", ...PERSON, ...NEW_ANSWERS, zip });
      assert.equal(res.status, 400, zip);
    }
    assert.deepEqual(standIn.got, { live: [], test: [], emails: [] });
    await close();
  });

  // One entry per founder question: what to leave out, and the message.
  const QUESTIONS = [
    { id: "nm", leaveOut: (f) => f.locator("#nm").fill(""), message: "Please enter your full name." },
    { id: "em", leaveOut: (f) => f.locator("#em").fill("not-an-address"), message: "Please enter a valid email address." },
    { id: "co", leaveOut: (f) => f.locator("#co").fill(""), message: "Please enter your company or organization." },
    { id: "ag", leaveOut: (f) => f.locator("#ag").uncheck(), message: UNTICKED },
    { id: "us", leaveOut: (f) => f.locator("#us").uncheck(), message: UNTICKED },
    { id: "nc", leaveOut: (f) => f.locator("#nc").selectOption(""), message: "Please choose one." },
    { id: "zp", leaveOut: (f) => f.locator("#zp").fill("4520"), message: "Enter a five-digit ZIP code." },
    { id: "cs", leaveOut: (f) => f.locator("#cs").selectOption(""), message: "Please choose one." },
    { id: "hf", leaveOut: (f) => f.locator("#hf").selectOption(""), message: "Please choose one." },
  ];
  for (const phone of [true, false]) {
    for (const { id, leaveOut, message } of QUESTIONS) {
      test(`message at the question (${id}), ${phone ? "phone" : "desktop"}: in view, in a colour that stands out, every time`, async () => {
        const { page, form, close } = await openForm("liveFinal", { phone });
        // Short, so a question can be off screen when the entry is sent.
        await page.setViewportSize({ width: phone ? 375 : 1280, height: 420 });
        await fill(form);
        await leaveOut(form);
        const question = form.locator("[data-question]").filter({ has: page.locator(`#${id}`) });
        const alert = question.getByRole("alert");
        for (const attempt of [1, 2]) {
          // From the end of the page, past the form, so only the form itself
          // can bring the question back. Repeated until the page rests there:
          // filling in the form can leave it still moving.
          await page.evaluate(() => { window.__still = 0; });
          await page.waitForFunction((i) => {
            const before = window.scrollY;
            window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" });
            window.__still = window.scrollY === before ? window.__still + 1 : 0;
            return window.__still > 10 && document.getElementById(i).getBoundingClientRect().bottom < 0;
          }, id, { timeout: 5000 });
          await form.evaluate((f) => f.requestSubmit());
          await alert.waitFor();
          assert.equal(await alert.innerText(), message, `try ${attempt}`);
          await page.waitForFunction((i) => {
            const field = document.getElementById(i);
            const box = field.closest("[data-question]").getBoundingClientRect();
            return box.top >= 0 && box.bottom <= window.innerHeight;
          }, id, { timeout: 5000 });
        }
        assert.equal(await form.getByRole("alert").count(), 1, "one message, not under the button as well");
        assert.equal(await page.evaluate(() => document.activeElement.id), id);
        const look = await alert.evaluate((el) => ({
          message: getComputedStyle(el).color,
          // An ordinary label outside the question with the message. (The
          // founder page has no "Your role" label; every label has one style.)
          label: getComputedStyle(
            [...el.closest("form").querySelectorAll("label")].find((l) => !el.parentElement.contains(l)),
          ).color,
          outline: getComputedStyle(el.parentElement).borderTopWidth,
        }));
        assert.notEqual(look.message, look.label);
        assert.equal(look.outline, "2px");
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "scrolls sideways");

        // Answering the question clears the message, and the entry is sent.
        await fill(form);
        assert.equal(await form.getByRole("alert").count(), 0);
        await form.evaluate((f) => f.requestSubmit());
        await form.waitFor({ state: "detached" });
        assert.equal(standIn.got.live.length, 1);
        await close();
      });
    }
  }

  test("every other form still shows its messages under the button", async () => {
    for (const [state, path] of [
      ["liveMissing", "/"],
      ["liveFinal", "/?role=operator"],
      ["liveFinal", "/?role=capital_provider"],
      ["liveFinal", "/programs"],
    ]) {
      const { form, close } = await openForm(state, { path });
      await send(form);
      assert.equal(await form.locator("button + [role=alert]").count(), 1, `${state} ${path}`);
      assert.equal(await form.getByRole("alert").count(), 1);
      await close();
    }
  });

  test("a bad link tag saves none", async () => {
    const { form, close } = await openForm("liveFinal", { path: "/founders?src=name%40example.com" });
    await fill(form);
    await send(form);
    await form.waitFor({ state: "detached" });
    assert.deepEqual(standIn.got.live, [{ role: "founder", ...PERSON, source: "founders", ...NEW_ANSWERS }]);
    await close();
    reset();
    await post("liveFinal", { role: "founder", source: "home", ...PERSON, ...NEW_ANSWERS, srcTag: "a b" });
    assert.equal("srcTag" in standIn.got.live[0], false);
  });

  test("a failed save shows the error message and sends no e-mail", async () => {
    const { form, close } = await openForm("liveFinal");
    standIn.state.failSaves = true;
    await fill(form);
    await send(form);
    await form.locator("button + [role=alert]").waitFor();
    assert.equal(await form.getByRole("alert").innerText(), SAVE_FAILED);
    assert.equal(standIn.got.emails.length, 0);
    await close();
  });

  for (const state of ["liveMissing", "liveFinal"]) {
    test(`${state}: the program and investor forms are unchanged and save exactly as before`, async () => {
      for (const [role, button] of [["operator", "Contact FNDRYx"], ["capital_provider", "Stay in touch"]]) {
        const { form, close } = await openForm(state, { path: `/?role=${role}&src=linkedin-kevin` });
        assert.deepEqual(await form.locator("label").allInnerTexts(), ["Your role", "Full name", "Email", "Company or organization"]);
        assert.equal(await form.locator("button").innerText(), button);
        assert.equal(await form.locator("p").innerText(), "We use this to contact you about FNDRYx. Privacy Policy");
        await fill(form, { ticks: [], picks: false });
        await send(form);
        await form.waitFor({ state: "detached" });
        assert.deepEqual(standIn.got.live, [{ role, ...PERSON, source: "home" }]);
        await close();
      }
      const { form, close } = await openForm(state, { path: "/programs?src=linkedin-kevin" });
      await fill(form, { ticks: [], picks: false });
      await form.locator("#ot").selectOption("university_program");
      await form.locator("#pl").selectOption("cohort");
      await form.locator("#hm").fill("about 40");
      await send(form);
      await form.waitFor({ state: "detached" });
      assert.deepEqual(standIn.got.live, [{
        role: "operator", ...PERSON, source: "programs",
        operatorType: "university_program", planning: "cohort", founderCount: "about 40",
      }]);
      await close();
    });
  }

  test("preview: shows 'Wording to come' and saves to the test form only", async () => {
    assert.doesNotMatch(built.preview.log, /placeholders hidden/);
    const { form, close } = await openForm("preview");
    assert.equal(await form.getByText("Wording to come").count(), 3);
    await fill(form);
    await send(form);
    await form.waitFor({ state: "detached" });
    assert.equal(standIn.got.test.length, 1);
    assert.equal(standIn.got.live.length, 0);
    await close();
  });

  test("preview with no test form set: refuses, says so, and sends nothing", async () => {
    const { form, close } = await openForm("previewNoTestForm");
    await fill(form);
    await send(form);
    await form.getByRole("alert").waitFor();
    assert.match(await form.getByRole("alert").innerText(), /test form is not connected.*Nothing was sent/);
    assert.deepEqual(standIn.got, { live: [], test: [], emails: [] });
    await close();
  });
});
