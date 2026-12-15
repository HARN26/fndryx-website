// Protected page: unit tests for the password and try-limit rules.
// Node loads the .ts files directly (type stripping, Node 22.18 or later).

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { ROOT } from "./helpers.mjs";
import {
  MIN_PASSWORD_LENGTH,
  configuredLabels,
  matchPassword,
} from "../../src/lib/protected-page/passwords.ts";
import {
  MAX_TRIES,
  WINDOW_MS,
  createLimiter,
  firewallVerdict,
  visitorKey,
} from "../../src/lib/protected-page/limiter.ts";

const A = "stand-in-password-group-a-0001";
const B = "stand-in-password-group-b-0002";

test("each labelled password opens the page and says which label matched", () => {
  const env = { PROTECTED_PAGE_PASSWORD_GROUP_A: A, PROTECTED_PAGE_PASSWORD_GROUP_B: B, OTHER: "x" };
  assert.deepEqual(configuredLabels(env), ["GROUP_A", "GROUP_B"]);
  assert.equal(matchPassword(A, env), "GROUP_A");
  assert.equal(matchPassword(B, env), "GROUP_B");
  assert.equal(matchPassword("stand-in-wrong-password-9999", env), null);
  assert.equal(matchPassword("", env), null);
});

test("removing one label leaves the others unchanged", () => {
  const env = { PROTECTED_PAGE_PASSWORD_GROUP_A: A };
  assert.equal(matchPassword(B, env), null);
  assert.equal(matchPassword(A, env), "GROUP_A");
});

test("a password shorter than 16 characters counts as not set", () => {
  assert.equal(MIN_PASSWORD_LENGTH, 16);
  const fifteen = "abcdefghijklmno";
  const sixteen = "abcdefghijklmnop";
  const env = { PROTECTED_PAGE_PASSWORD_SHORT: fifteen, PROTECTED_PAGE_PASSWORD_OK: sixteen };
  assert.deepEqual(configuredLabels(env), ["OK"]);
  assert.equal(matchPassword(fifteen, env), null);
  assert.equal(matchPassword(sixteen, env), "OK");
  // Spaces around a value do not count toward its length.
  assert.deepEqual(configuredLabels({ PROTECTED_PAGE_PASSWORD_X: `  ${fifteen}  ` }), []);
});

test("an empty or oddly named setting is ignored", () => {
  assert.deepEqual(
    configuredLabels({
      PROTECTED_PAGE_PASSWORD_: A,
      "PROTECTED_PAGE_PASSWORD_bad-label": A,
      PROTECTED_PAGE_PASSWORD_EMPTY: "",
    }),
    [],
  );
});

test("passwords are compared in constant time", () => {
  const src = readFileSync(join(ROOT, "src", "lib", "protected-page", "passwords.ts"), "utf8");
  assert.match(src, /timingSafeEqual\(candidate, entry\.digest\)/, "uses crypto.timingSafeEqual on equal-length hashes");
  // Every label is compared: the loop has no early return or break.
  const loop = src.slice(src.indexOf("for (const entry of entries(env))"));
  const body = loop.slice(0, loop.indexOf("return matched"));
  assert.doesNotMatch(body, /\breturn\b|\bbreak\b/);
  // No plain comparison of a password anywhere in the protected page code
  // (checks against null or a fixed marker string are not password comparisons).
  const route = readFileSync(join(ROOT, "src", "app", "brief", "route.ts"), "utf8");
  for (const text of [src, route]) {
    assert.doesNotMatch(text.replace(/===\s*(null\b|"[^"]*")/g, ""), /password\s*===|===\s*password/);
  }
});

test("10 tries per 10 minutes per visitor, then locked until the window passes", () => {
  assert.equal(MAX_TRIES, 10);
  assert.equal(WINDOW_MS, 600_000);
  let now = 1_000_000;
  const limiter = createLimiter(MAX_TRIES, WINDOW_MS, () => now);
  for (let i = 0; i < 10; i++) assert.equal(limiter.hit("v1").allowed, true, `try ${i + 1}`);
  const locked = limiter.hit("v1");
  assert.equal(locked.allowed, false);
  assert.ok(locked.retryAfterSeconds > 0 && locked.retryAfterSeconds <= 600);
  assert.equal(limiter.hit("v2").allowed, true, "other visitors are not affected");
  now += WINDOW_MS - 1;
  assert.equal(limiter.hit("v1").allowed, false, "still locked just before the window ends");
  now += 1;
  assert.equal(limiter.hit("v1").allowed, true, "open again after 10 minutes");
});

test("the visitor is the client address set by the host", () => {
  assert.equal(visitorKey(new Headers({ "x-real-ip": "203.0.113.5", "x-forwarded-for": "198.51.100.1" })), "203.0.113.5");
  assert.equal(visitorKey(new Headers({ "x-forwarded-for": "198.51.100.1, 10.0.0.1" })), "198.51.100.1");
  assert.equal(visitorKey(new Headers()), "unknown");
});

test("the Vercel Firewall check opens only on a clear 'not limited'", () => {
  assert.equal(firewallVerdict({ ok: true, value: { rateLimited: false } }), "open");
  assert.equal(firewallVerdict({ ok: true, value: { rateLimited: true } }), "limited");
  assert.equal(firewallVerdict({ ok: true, value: { rateLimited: true, error: "blocked" } }), "limited");
  assert.equal(firewallVerdict({ ok: true, value: { rateLimited: false, error: "not-found" } }), "closed");
  assert.equal(firewallVerdict({ ok: false }), "closed");
});

test("the code never makes a signed or time-limited link to the file", () => {
  const dir = join(ROOT, "src");
  const files = [
    join(dir, "app", "brief", "route.ts"),
    join(dir, "lib", "protected-page", "store.ts"),
    join(dir, "lib", "protected-page", "responses.ts"),
  ];
  for (const f of files) {
    const text = readFileSync(f, "utf8");
    assert.doesNotMatch(
      text,
      /presignUrl|getDownloadUrl|issueSignedToken|downloadUrl|handleUpload|generateClientToken|BLOB_READ_WRITE_TOKEN/,
      f,
    );
  }
});
