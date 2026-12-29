// The founder page's placeholder wording (src/lib/founder-placeholders.ts).
//
//   1. Live build, wording not set: "Who sees my answers?" and the eligibility
//      line are not on the page, nothing marked as a placeholder reaches the
//      browser, and the build log says which items are hidden.
//   2. Live build, made-up wording set: both show that wording, and the build
//      log no longer names them.
//   3. Preview build (VERCEL_ENV=preview), wording not set: both show the
//      drafted text, marked as a placeholder.
//
// The live builds set the four sign-up wordings, so the founder page is
// published on them.
//
// Every wording here is made up. Each case builds the site into its own
// folder, so the ordinary build is left alone.
//
// Run: node --test tests/founders/placeholders.test.mjs

import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import {
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:net";
import { dirname, join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const NEXT = join(ROOT, "node_modules", "next", "dist", "bin", "next");

const QUESTION = "Who sees my answers?";
const ELIGIBILITY_DRAFT = "For early-stage founders in the United States";
const WHO_SEES_DRAFT = "Your report goes to you.";
const MADE_UP_WHO_SEES = "Made-up answer wording for this test only.";
const MADE_UP_ELIGIBILITY = "Made-up eligibility wording for this test only.";

// The four sign-up wordings, made up. With all four set the new sign-up is ON,
// so the founder page is published on these live builds (switch.test.mjs
// covers it while OFF).
const SIGN_UP_ON = {
  FOUNDER_AGE_WORDING: "Made-up age line.",
  FOUNDER_US_WORDING: "Made-up place line.",
  FOUNDER_PRIVACY_WORDING: "Made-up privacy line, see the Privacy Policy.",
  FOUNDER_CONFIRMATION_EMAIL_WORDING: "Made-up confirmation line.",
};

function baseEnv(distDir, extra) {
  return {
    PATH: process.env.PATH,
    HOME: process.env.HOME,
    NEXT_TELEMETRY_DISABLED: "1",
    FNDRYX_TEST_DIST_DIR: distDir,
    ...extra,
  };
}

// Next.js adds a build folder that is not .next to tsconfig.json. Each build
// here puts the file back exactly as it was.
const TSCONFIG = join(ROOT, "tsconfig.json");

function build(env) {
  const tsconfig = readFileSync(TSCONFIG, "utf8");
  let result;
  try {
    result = spawnSync(process.execPath, [NEXT, "build"], {
      cwd: ROOT,
      encoding: "utf8",
      env,
    });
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

// Starts the built site, fetches /founders, stops the site.
async function fetchFounderPage(env) {
  const port = await freePort();
  const child = spawn(
    process.execPath,
    [NEXT, "start", "-p", String(port), "-H", "127.0.0.1"],
    { cwd: ROOT, env, stdio: "ignore" },
  );
  try {
    const url = `http://127.0.0.1:${port}/founders`;
    for (let i = 0; i < 60; i++) {
      try {
        const res = await fetch(url);
        if (res.ok) return await res.text();
      } catch {
        // not up yet
      }
      await new Promise((r) => setTimeout(r, 500));
    }
    throw new Error("the site did not start");
  } finally {
    child.kill();
  }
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

const CASES = [
  {
    name: "live build, wording not set: both hidden, nothing marked as a placeholder",
    distDir: ".next-test-founders-hidden",
    extra: { VERCEL_ENV: "production", ...SIGN_UP_ON },
    // The sign-up's wordings are not set here either; the line names those too.
    logNames: true,
    present: ["What does it cost?", "Will this get me funded?"],
    absent: [QUESTION, WHO_SEES_DRAFT, ELIGIBILITY_DRAFT],
    noPlaceholder: true,
  },
  {
    name: "live build, made-up wording set: both show it",
    distDir: ".next-test-founders-final",
    extra: {
      VERCEL_ENV: "production",
      ...SIGN_UP_ON,
      FOUNDERS_WHO_SEES_WORDING: MADE_UP_WHO_SEES,
      FOUNDERS_ELIGIBILITY_WORDING: MADE_UP_ELIGIBILITY,
    },
    // Only the founder page's two are set: the line never names them.
    logNames: false,
    present: [QUESTION, MADE_UP_WHO_SEES, MADE_UP_ELIGIBILITY],
    absent: [WHO_SEES_DRAFT, ELIGIBILITY_DRAFT],
    noPlaceholder: true,
  },
  {
    name: "preview build, wording not set: drafted text, marked as a placeholder",
    distDir: ".next-test-founders-preview",
    extra: { VERCEL_ENV: "preview" },
    logNames: null,
    present: [
      QUESTION,
      WHO_SEES_DRAFT,
      ELIGIBILITY_DRAFT,
      "[Placeholder: preview only.",
    ],
    absent: [],
    noPlaceholder: false,
  },
];

describe("founder page placeholders", () => {
  for (const c of CASES) {
    test(c.name, { timeout: 600_000 }, async () => {
      const env = baseEnv(c.distDir, c.extra);
      rmSync(join(ROOT, c.distDir), { recursive: true, force: true });
      try {
        const log = build(env);
        if (c.logNames !== null) {
          // One line for the whole site. Only the founder page's part of it is
          // checked here: the rest belongs to the sign-up's own tests.
          const lines = log
            .split("\n")
            .filter((l) => l.startsWith("placeholders hidden:"));
          assert.equal(lines.length, 1, lines.join("\n"));
          const hiddenPart = lines[0].split(" | ")[0];
          for (const name of ["founders-who-sees", "founders-eligibility"]) {
            assert.equal(
              hiddenPart.includes(name),
              c.logNames,
              `${name} in: ${lines[0]}`,
            );
          }
        } else {
          assert.ok(
            !log.includes("placeholders hidden:"),
            "a preview build prints no launch-check line",
          );
        }

        const html = (await fetchFounderPage(env)).replace(
          /&#x27;|&#39;/g,
          "'",
        );
        for (const text of c.present)
          assert.ok(html.includes(text), `missing: ${text}`);
        for (const text of c.absent)
          assert.ok(!html.includes(text), `should not show: ${text}`);

        if (c.noPlaceholder) {
          const shipped = `${html}\n${browserFiles(c.distDir)}`;
          // The form's own placeholder="..." attributes are not placeholder
          // wording, so this looks for the marker itself.
          assert.ok(
            !/\[placeholder:|preview only/i.test(shipped),
            "something marked as a placeholder reached the browser",
          );
          assert.ok(
            !shipped.includes(WHO_SEES_DRAFT),
            "the drafted answer reached the browser",
          );
          assert.ok(
            !shipped.includes(ELIGIBILITY_DRAFT),
            "the drafted eligibility line reached the browser",
          );
        }
      } finally {
        rmSync(join(ROOT, c.distDir), { recursive: true, force: true });
      }
    });
  }
});
