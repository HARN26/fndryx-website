// Protected page: proves, against Vercel's real service, that a file in a
// private Blob store has no public address of its own.
//
// Uses a separate, test-only private store that holds only the made-up
// stand-in. Its read-write key comes from the GitHub Actions secret
// PROTECTED_PAGE_TEST_BLOB_TOKEN. GitHub never gives that secret to checks run
// for pull requests from forks; there the test is skipped and says so. Anywhere
// else a missing key is a failure, so the check can't pass by being skipped.
//
// It never prints the key, and never makes a signed or time-limited link.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { get, put } from "@vercel/blob";
import { MARKERS, PAGE_FILE_NAME, STAND_IN, findTraces, sha256 } from "./helpers.mjs";

const token = process.env.PROTECTED_PAGE_TEST_BLOB_TOKEN?.trim();
const forkPullRequest = process.env.PROTECTED_PAGE_TEST_FORK_PR === "true";
const standIn = readFileSync(STAND_IN);

async function plainRequest(url) {
  const res = await fetch(url, { redirect: "manual" });
  const body = Buffer.from(await res.arrayBuffer()).toString("utf8");
  return { status: res.status, body };
}

test("a file in the private test store cannot be read at its own address", {
  timeout: 120_000,
  skip: !token && forkPullRequest ? "pull request from a fork: GitHub gives it no secrets" : false,
}, async () => {
  assert.ok(
    token,
    "PROTECTED_PAGE_TEST_BLOB_TOKEN is not set. Create it as described in docs/protected-page.md (Test store).",
  );

  // 1. Store the stand-in, privately, under the same name the site uses.
  const stored = await put(`protected-page-test/${PAGE_FILE_NAME}`, standIn, {
    access: "private",
    token,
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "text/html",
  });
  const url = new URL(stored.url);
  assert.match(url.hostname, /\.private\.blob\.vercel-storage\.com$/, "the store gave it a private address");

  // 2. Asking for it directly, with no key, is refused and shows nothing of it.
  const tries = [
    url.toString(),
    `${url}?download=1`,
    `${url}?cache=0`,
    url.toString().replace(".private.blob.", ".public.blob."),
  ];
  for (const address of tries) {
    const res = await plainRequest(address);
    assert.notEqual(res.status, 200, `a plain request must be refused (got ${res.status})`);
    assert.ok(res.status >= 400, `a plain request must be refused, not redirected (got ${res.status})`);
    assert.deepEqual(findTraces(res.body), [], "a refused request shows nothing of the file");
  }

  // 3. With the store's own credentials the same file is there, unchanged, so
  //    the refusals above are about access, not a wrong address.
  const read = await get(stored.url, { access: "private", token, useCache: false });
  assert.ok(read && read.statusCode === 200 && read.stream, "the file is in the store");
  const body = Buffer.from(await new Response(read.stream).arrayBuffer());
  assert.equal(sha256(body), sha256(standIn));
  for (const m of MARKERS) assert.ok(body.toString("utf8").includes(m));
});
