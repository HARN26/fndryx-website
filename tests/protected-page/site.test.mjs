// Protected page: tests against the built site (`npm run build` first), with a
// made-up stand-in page in a fake private store. No network, no secrets.

import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";
import {
  ADDRESS,
  LIVE_ENV,
  MARKERS,
  PAGE_FILE_NAME,
  PASSWORD_A,
  PASSWORD_B,
  ROOT,
  SHORT_PASSWORD,
  STAND_IN,
  WRONG_PASSWORD,
  findTraces,
  getPage,
  newVisitor,
  postPassword,
  sha256,
  startSite,
} from "./helpers.mjs";

const standIn = readFileSync(STAND_IN);

function assertProtectedHeaders(res, what) {
  const cc = res.headers.get("cache-control") ?? "";
  assert.match(cc, /\bno-store\b/, `${what}: Cache-Control must include no-store, got "${cc}"`);
  assert.match(cc, /\bprivate\b/, `${what}: Cache-Control must include private, got "${cc}"`);
  assert.doesNotMatch(cc, /\bpublic\b|s-maxage/, `${what}: Cache-Control must not allow a shared cache`);
  const robots = res.headers.get("x-robots-tag") ?? "";
  assert.match(robots, /\bnoindex\b/, `${what}: X-Robots-Tag must include noindex, got "${robots}"`);
  assert.match(robots, /\bnofollow\b/, `${what}: X-Robots-Tag must include nofollow`);
}

function assertNothingOfThePage(res, what) {
  assert.deepEqual(findTraces(res.text), [], `${what}: response must contain nothing of the page`);
}

describe("live site, two labelled passwords", () => {
  let site;
  before(async () => {
    site = await startSite({ env: LIVE_ENV });
  });
  after(async () => site?.stop());

  test("no password: the form only, none of the page", async () => {
    const res = await getPage(site);
    assert.equal(res.status, 200);
    assertNothingOfThePage(res, "GET");
    assertProtectedHeaders(res, "GET");
    assert.match(res.text, /<meta name="robots" content="noindex, nofollow">/);
    // A neutral line and one password box, nothing else to fill in.
    assert.equal((res.text.match(/<input\b/g) ?? []).length, 1);
    assert.match(res.text, /type="password"/);
    assert.match(res.text, /Enter the password to continue\./);
  });

  test("wrong password: refused, slowed, none of the page", async () => {
    const res = await postPassword(site, WRONG_PASSWORD);
    assert.equal(res.status, 403);
    assert.ok(res.ms >= 1900, `a wrong password must be slowed (took ${res.ms} ms)`);
    assertNothingOfThePage(res, "wrong password");
    assertProtectedHeaders(res, "wrong password");
  });

  test("empty, missing or oddly sent passwords: refused, none of the page", async () => {
    const cases = [
      { body: "password=", type: "application/x-www-form-urlencoded" },
      { body: "other=1", type: "application/x-www-form-urlencoded" },
      { body: JSON.stringify({ password: PASSWORD_A }), type: "application/json" },
      { body: `password=${encodeURIComponent(PASSWORD_A.slice(0, -1))}`, type: "application/x-www-form-urlencoded" },
    ];
    await Promise.all(
      cases.map(async (c) => {
        const r = await fetch(site.base + ADDRESS, {
          method: "POST",
          headers: { "content-type": c.type, "x-forwarded-for": newVisitor() },
          body: c.body,
        });
        const res = { status: r.status, headers: r.headers, text: await r.text() };
        assert.equal(res.status, 403, c.body);
        assertNothingOfThePage(res, c.body);
        assertProtectedHeaders(res, c.body);
      }),
    );
  });

  test("an oversized request is refused without reading it all", async () => {
    const r = await fetch(site.base + ADDRESS, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", "x-forwarded-for": newVisitor() },
      body: "password=" + "x".repeat(10_000),
    });
    const res = { status: r.status, headers: r.headers, text: await r.text() };
    assert.equal(res.status, 413);
    assertNothingOfThePage(res, "oversized");
    assertProtectedHeaders(res, "oversized");
  });

  test("right password (label A): the whole file, byte for byte", async () => {
    const res = await postPassword(site, PASSWORD_A);
    assert.equal(res.status, 200);
    assert.equal(sha256(res.body), sha256(standIn), "the file must be served unchanged");
    assert.match(res.headers.get("content-type") ?? "", /^text\/html/);
    assertProtectedHeaders(res, "right password");
    for (const m of MARKERS) assert.ok(res.text.includes(m), m);
  });

  test("right password (label B) works too", async () => {
    const res = await postPassword(site, PASSWORD_B);
    assert.equal(res.status, 200);
    assert.equal(sha256(res.body), sha256(standIn));
  });

  test("the password is compared whole: spaces around it are ignored, other changes are not", async () => {
    assert.equal((await postPassword(site, `  ${PASSWORD_A}\n`)).status, 200);
    const upper = await postPassword(site, PASSWORD_A.toUpperCase());
    assert.equal(upper.status, 403);
    assertNothingOfThePage(upper, "changed case");
  });

  test("the site reads the store privately, fresh, and never through a signed link", async () => {
    const requests = site.storeRequests();
    assert.ok(requests.length > 0, "the store was read");
    for (const r of requests) {
      assert.equal(r.access, "private");
      assert.equal(r.method, "GET");
      assert.equal(r.path, `/${PAGE_FILE_NAME}`);
      assert.equal(r.authorized, true, "read with the short-lived token");
      assert.equal(r.query, "?cache=0", "read fresh, with no signature or other link parameters");
    }
  });

  test("HEAD, OPTIONS and other methods: headers set, nothing of the page", async () => {
    for (const method of ["HEAD", "OPTIONS", "PUT", "PATCH", "DELETE"]) {
      const res = await getPage(site, { method });
      assert.ok([200, 204, 405].includes(res.status), `${method}: ${res.status}`);
      assertNothingOfThePage(res, method);
      assertProtectedHeaders(res, method);
    }
  });

  test("more than 10 tries in 10 minutes from one visitor: locked out, even with the right password", async () => {
    const visitor = newVisitor();
    const first = await Promise.all(
      Array.from({ length: 10 }, () => postPassword(site, WRONG_PASSWORD, { visitor })),
    );
    for (const r of first) assert.equal(r.status, 403);
    const locked = await postPassword(site, PASSWORD_A, { visitor });
    assert.equal(locked.status, 429);
    assert.ok(Number(locked.headers.get("retry-after")) > 0, "Retry-After is set");
    assertNothingOfThePage(locked, "locked out");
    assertProtectedHeaders(locked, "locked out");
    // Another visitor is not affected.
    assert.equal((await postPassword(site, PASSWORD_A)).status, 200);
  });

  test("the site's sitemap, robots.txt, menu and footer do not mention the address", async () => {
    for (const path of ["/sitemap.xml", "/robots.txt", "/", "/programs", "/privacy"]) {
      const res = await fetch(site.base + path);
      assert.equal(res.status, 200, path);
      const text = await res.text();
      assert.ok(!text.includes(ADDRESS), `${path} must not mention ${ADDRESS}`);
      assert.deepEqual(findTraces(text), [], path);
    }
  });

  test("the page is never in the built site, the public folder or the source", () => {
    const scanned = [];
    const hits = [];
    const walk = (dir) => {
      if (!existsSync(dir)) return;
      for (const name of readdirSync(dir)) {
        const p = join(dir, name);
        const st = statSync(p);
        if (st.isDirectory()) {
          if (name === "cache") continue; // build cache, not served
          walk(p);
        } else {
          scanned.push(p);
          if (name === PAGE_FILE_NAME) hits.push(`${p} (file name)`);
          const text = readFileSync(p, "latin1");
          for (const m of MARKERS) if (text.includes(m)) hits.push(`${p}: ${m}`);
        }
      }
    };
    walk(join(ROOT, ".next"));
    walk(join(ROOT, "public"));
    walk(join(ROOT, "src"));
    assert.ok(scanned.length > 50, "the build output was scanned");
    assert.deepEqual(hits, []);
  });

  test("the address is never built ahead of time", () => {
    const manifest = JSON.parse(readFileSync(join(ROOT, ".next", "prerender-manifest.json"), "utf8"));
    assert.ok(!(ADDRESS in manifest.routes), `${ADDRESS} must not be prerendered`);
  });
});

describe("removing or weakening one label", () => {
  let site;
  before(async () => {
    // Label B is "removed" (unset); label C is set but too short.
    site = await startSite({
      env: { VERCEL_ENV: "production", PROTECTED_PAGE_PASSWORD_GROUP_A: PASSWORD_A, PROTECTED_PAGE_PASSWORD_GROUP_C: SHORT_PASSWORD },
    });
  });
  after(async () => site?.stop());

  test("a removed label is refused; the other still works", async () => {
    const b = await postPassword(site, PASSWORD_B);
    assert.equal(b.status, 403);
    assertNothingOfThePage(b, "removed label");
    assert.equal((await postPassword(site, PASSWORD_A)).status, 200);
  });

  test("a password shorter than 16 characters counts as not set", async () => {
    assert.equal(SHORT_PASSWORD.length, 15);
    const c = await postPassword(site, SHORT_PASSWORD);
    assert.equal(c.status, 403);
    assertNothingOfThePage(c, "short password");
  });
});

describe("closed unless everything is in place", () => {
  const cases = [
    { name: "a preview build, even with every setting present", env: { ...LIVE_ENV, VERCEL_ENV: "preview" } },
    { name: "a local or development build", env: { ...LIVE_ENV, VERCEL_ENV: undefined } },
    { name: "no store connected", env: { ...LIVE_ENV, BLOB_STORE_ID: undefined } },
    { name: "no passwords set", env: { VERCEL_ENV: "production" } },
    {
      name: "only passwords shorter than 16 characters",
      env: { VERCEL_ENV: "production", PROTECTED_PAGE_PASSWORD_GROUP_C: SHORT_PASSWORD },
    },
  ];
  for (const c of cases) {
    test(`${c.name}: "not found" for every request, nothing of the page, store never read`, async () => {
      const site = await startSite({ env: c.env });
      try {
        const responses = [
          await getPage(site),
          await postPassword(site, PASSWORD_A),
          await postPassword(site, WRONG_PASSWORD),
          await postPassword(site, SHORT_PASSWORD),
        ];
        for (const res of responses) {
          assert.equal(res.status, 404);
          assertNothingOfThePage(res, c.name);
          assertProtectedHeaders(res, c.name);
        }
        assert.deepEqual(site.storeRequests(), [], "the store must not be read");
      } finally {
        await site.stop();
      }
    });
  }
});

describe("the stored file", () => {
  test("missing from the store (taken down): right password gets \"not found\"", async () => {
    const site = await startSite({ env: LIVE_ENV, file: false });
    try {
      const res = await postPassword(site, PASSWORD_A);
      assert.equal(res.status, 404);
      assertNothingOfThePage(res, "taken down");
      assertProtectedHeaders(res, "taken down");
    } finally {
      await site.stop();
    }
  });

  test("a file several megabytes larger is streamed whole and unchanged", async () => {
    // The stand-in plus about 3 MB of made-up embedded data, as audio might add.
    const padding = Buffer.alloc(3 * 1024 * 1024, 0x41).toString("base64");
    const big = Buffer.from(
      standIn.toString("utf8").replace("</body>", `<!-- STAND-IN EMBEDDED DATA ${padding} -->\n</body>`),
      "utf8",
    );
    const bigDir = mkdtempSync(join(tmpdir(), "protected-page-big-"));
    const bigPath = join(bigDir, "big-stand-in.html");
    writeFileSync(bigPath, big);
    const site = await startSite({ env: LIVE_ENV, file: bigPath });
    try {
      const res = await postPassword(site, PASSWORD_A);
      assert.equal(res.status, 200);
      assert.equal(res.body.length, big.length);
      assert.equal(sha256(res.body), sha256(big));
    } finally {
      await site.stop();
      rmSync(bigDir, { recursive: true, force: true });
    }
  });
});
