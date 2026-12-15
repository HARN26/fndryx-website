// Shared helpers for the protected page tests. Every value here is made up.

import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, mkdtempSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const STAND_IN = join(ROOT, "tests", "protected-page", "stand-in", "protected-page.html");
export const PAGE_FILE_NAME = "protected-page.html";
export const ADDRESS = "/brief";

// Made-up marker phrases from the stand-in. None may appear before the right
// password. "DELTA" is written by the stand-in's script, so it shows only in a
// browser that ran the script.
export const MARKERS = [
  "STAND-IN MARKER ALPHA",
  "STAND-IN MARKER BRAVO",
  "STAND-IN MARKER CHARLIE",
  "STAND-IN MARKER OMEGA",
];
export const SCRIPT_MARKER = "STAND-IN MARKER DELTA FROM SCRIPT";
// Any trace of the stand-in at all.
export const TRACES = [...MARKERS, "STAND-IN", "Stand-in page", "Stand In Sans", "script-output"];

// Made-up passwords, test-only.
export const PASSWORD_A = "stand-in-password-group-a-0001";
export const PASSWORD_B = "stand-in-password-group-b-0002";
export const SHORT_PASSWORD = "short-pw-15char"; // 15 characters: one short of the minimum
export const WRONG_PASSWORD = "stand-in-wrong-password-9999";

export const STORE_ID = "store_standin0000000001";
export const OIDC_TOKEN = "stand-in-oidc-token";

export const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

export function findTraces(text) {
  return TRACES.filter((t) => text.includes(t));
}

async function freePort() {
  return new Promise((resolve, reject) => {
    const srv = createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

// Starts the built site (`next start`) with only the variables given, plus the
// fake private store. Needs `npm run build` first.
// options.env: extra variables. options.file: false for an empty store, or a
// path whose bytes become the stored page file.
export async function startSite({ env = {}, file = STAND_IN } = {}) {
  const work = mkdtempSync(join(tmpdir(), "protected-page-test-"));
  const storeDir = join(work, "store");
  mkdirSync(storeDir);
  if (file) copyFileSync(file, join(storeDir, PAGE_FILE_NAME));
  const storeLog = join(work, "store-requests.jsonl");
  const port = await freePort();
  const childEnv = {
    PATH: process.env.PATH,
    HOME: process.env.HOME,
    NODE_ENV: "production",
    NEXT_TELEMETRY_DISABLED: "1",
    NODE_OPTIONS: `--import ${join(ROOT, "tests", "protected-page", "fake-store-preload.mjs")}`,
    BLOB_STORE_ID: STORE_ID,
    PROTECTED_PAGE_TEST_FAKE_STORE_ID: STORE_ID,
    VERCEL_OIDC_TOKEN: OIDC_TOKEN,
    PROTECTED_PAGE_TEST_STORE_DIR: storeDir,
    PROTECTED_PAGE_TEST_STORE_LOG: storeLog,
    ...env,
  };
  for (const [k, v] of Object.entries(childEnv)) if (v === undefined) delete childEnv[k];
  const child = spawn(
    process.execPath,
    [join(ROOT, "node_modules", "next", "dist", "bin", "next"), "start", "-p", String(port), "-H", "127.0.0.1"],
    { cwd: ROOT, env: childEnv, stdio: ["ignore", "pipe", "pipe"] },
  );
  let output = "";
  child.stdout.on("data", (d) => (output += d));
  child.stderr.on("data", (d) => (output += d));
  const base = `http://127.0.0.1:${port}`;
  const started = Date.now();
  for (;;) {
    if (child.exitCode !== null) throw new Error(`next start exited early:\n${output}`);
    try {
      const r = await fetch(`${base}/robots.txt`);
      if (r.ok) break;
    } catch {
      // not up yet
    }
    if (Date.now() - started > 60_000) {
      child.kill();
      throw new Error(`next start did not answer within 60 s:\n${output}`);
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  return {
    base,
    storeDir,
    output: () => output,
    storeRequests() {
      try {
        return readFileSync(storeLog, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
      } catch {
        return [];
      }
    },
    async stop() {
      child.kill();
      await new Promise((r) => (child.exitCode !== null ? r() : child.once("exit", r)));
      rmSync(work, { recursive: true, force: true });
    },
  };
}

let visitorCounter = 0;
// A distinct made-up visitor address, so the try limit of one test does not
// affect another.
export function newVisitor() {
  visitorCounter += 1;
  return `198.51.100.${visitorCounter}`;
}

export async function getPage(site, { visitor = newVisitor(), method = "GET" } = {}) {
  const res = await fetch(site.base + ADDRESS, { method, headers: { "x-forwarded-for": visitor }, redirect: "manual" });
  const body = Buffer.from(await res.arrayBuffer());
  return { status: res.status, headers: res.headers, body, text: body.toString("utf8") };
}

export async function postPassword(site, password, { visitor = newVisitor() } = {}) {
  const started = Date.now();
  const res = await fetch(site.base + ADDRESS, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", "x-forwarded-for": visitor },
    body: new URLSearchParams({ password }).toString(),
    redirect: "manual",
  });
  const body = Buffer.from(await res.arrayBuffer());
  return { status: res.status, headers: res.headers, body, text: body.toString("utf8"), ms: Date.now() - started };
}

// Production-like settings: the live site, two labelled passwords.
export const LIVE_ENV = {
  VERCEL_ENV: "production",
  PROTECTED_PAGE_PASSWORD_GROUP_A: PASSWORD_A,
  PROTECTED_PAGE_PASSWORD_GROUP_B: PASSWORD_B,
};
