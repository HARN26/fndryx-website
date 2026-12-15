// Loaded into the test server with NODE_OPTIONS=--import. Stands in for the
// private Vercel Blob store, so the tests need no network and no key.
//
// It answers requests for https://<PROTECTED_PAGE_TEST_FAKE_STORE_ID>.private.blob.vercel-storage.com
// the way a private store does:
// - no "Authorization: Bearer <the test OIDC token>" -> 403, nothing of the file;
// - the file present in PROTECTED_PAGE_TEST_STORE_DIR -> 200 with its bytes;
// - otherwise -> 404.
// Every request it sees is appended to PROTECTED_PAGE_TEST_STORE_LOG, one JSON
// line each, so tests can check how the site asked (for example, no signed link).
// Any other host is left alone.

import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { MockAgent, setGlobalDispatcher } from "undici";

const storeId = process.env.PROTECTED_PAGE_TEST_FAKE_STORE_ID.replace(/^store_/, "");
const dir = process.env.PROTECTED_PAGE_TEST_STORE_DIR;
const log = process.env.PROTECTED_PAGE_TEST_STORE_LOG;
const token = process.env.VERCEL_OIDC_TOKEN;

const agent = new MockAgent();
agent.enableNetConnect();

for (const access of ["private", "public"]) {
  agent
    .get(`https://${storeId}.${access}.blob.vercel-storage.com`)
    .intercept({ path: () => true, method: () => true })
    .reply((req) => {
      const url = new URL(req.path, req.origin);
      const auth = new Headers(req.headers ?? {}).get("authorization");
      if (log) {
        appendFileSync(
          log,
          JSON.stringify({ access, method: req.method, path: url.pathname, query: url.search, authorized: auth === `Bearer ${token}` }) + "\n",
        );
      }
      if (access !== "private" || auth !== `Bearer ${token}`) {
        return { statusCode: 403, data: "Forbidden" };
      }
      const file = join(dir, decodeURIComponent(url.pathname.slice(1)));
      if (!file.startsWith(dir) || !existsSync(file)) return { statusCode: 404, data: "Not found" };
      const body = readFileSync(file);
      return {
        statusCode: 200,
        data: body,
        responseOptions: { headers: { "content-type": "text/html", "content-length": String(body.length) } },
      };
    })
    .persist();
}

setGlobalDispatcher(agent);
