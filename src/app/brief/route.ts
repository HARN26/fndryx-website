// A protected page. How it works, how to add or remove a password, and how to
// take it down: docs/protected-page.md.
//
// - Shown only on the live site (VERCEL_ENV "production"). Every preview and
//   local build answers "not found", whatever password is given.
// - The password is checked here, on the server. Until it matches, no response
//   contains anything from the page file.
// - The file is read from the private Blob store only after a match, and
//   streamed back unchanged.

import { checkRateLimit } from "@vercel/firewall";
import {
  FIREWALL_RULE_ID,
  WRONG_PASSWORD_DELAY_MS,
  createLimiter,
  firewallVerdict,
  visitorKey,
  type FirewallAnswer,
} from "@/lib/protected-page/limiter";
import { MAX_PASSWORD_LENGTH, configuredLabels, matchPassword } from "@/lib/protected-page/passwords";
import {
  fileResponse,
  formResponse,
  headers,
  methodNotAllowedResponse,
  notFoundResponse,
  tooLargeResponse,
  tooManyResponse,
  unavailableResponse,
  wrongPasswordResponse,
} from "@/lib/protected-page/responses";
import { readPageFile, storeId } from "@/lib/protected-page/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Largest form body read (a password plus form encoding).
const MAX_BODY_BYTES = 4096;

const limiter = createLimiter();

function isOpen(): boolean {
  if (process.env.VERCEL_ENV !== "production") return false;
  if (!storeId()) return false;
  return configuredLabels(process.env).length > 0;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function firewall(request: Request): Promise<"open" | "limited" | "closed"> {
  // The Vercel Firewall can only be asked on Vercel. Elsewhere (tests, local
  // runs) the in-memory limit is the only one.
  if (process.env.VERCEL !== "1") return "open";
  let answer: FirewallAnswer;
  try {
    answer = { ok: true, value: await checkRateLimit(FIREWALL_RULE_ID, { request, timeout: 3000 }) };
  } catch {
    answer = { ok: false };
  }
  return firewallVerdict(answer);
}

// Reads the form body, refusing anything larger than MAX_BODY_BYTES.
async function readPassword(request: Request): Promise<string | null | "too-large"> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > MAX_BODY_BYTES) return "too-large";
  if (!request.body) return null;
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return "too-large";
    }
    chunks.push(value);
  }
  const text = new TextDecoder().decode(Buffer.concat(chunks));
  const type = request.headers.get("content-type") ?? "";
  if (!type.startsWith("application/x-www-form-urlencoded")) return null;
  const password = new URLSearchParams(text).get("password");
  if (password === null) return null;
  return password.slice(0, MAX_PASSWORD_LENGTH + 1);
}

export async function GET(): Promise<Response> {
  if (!isOpen()) return notFoundResponse();
  return formResponse();
}

export async function HEAD(): Promise<Response> {
  const response = await GET();
  return new Response(null, { status: response.status, headers: response.headers });
}

export async function POST(request: Request): Promise<Response> {
  if (!isOpen()) return notFoundResponse();

  const local = limiter.hit(visitorKey(request.headers));
  if (!local.allowed) return tooManyResponse(local.retryAfterSeconds);
  const shared = await firewall(request);
  if (shared === "limited") return tooManyResponse(600);
  if (shared === "closed") return unavailableResponse();

  const password = await readPassword(request);
  if (password === "too-large") return tooLargeResponse();
  const label = password === null ? null : matchPassword(password, process.env);
  if (label === null) {
    await sleep(WRONG_PASSWORD_DELAY_MS);
    return wrongPasswordResponse();
  }

  const file = await readPageFile();
  if (file.kind === "missing") return notFoundResponse();
  if (file.kind === "error") return unavailableResponse();
  return fileResponse(file.stream);
}

export async function OPTIONS(): Promise<Response> {
  return new Response(null, { status: 204, headers: headers({ Allow: "GET, HEAD, POST, OPTIONS" }) });
}

export const PUT = methodNotAllowedResponse;
export const PATCH = methodNotAllowedResponse;
export const DELETE = methodNotAllowedResponse;
