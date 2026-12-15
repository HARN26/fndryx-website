// Limits password tries on the protected page: at most MAX_TRIES per visitor in
// any WINDOW_MS. Two layers:
//
// 1. This in-memory counter. It works everywhere, including the tests, but each
//    running copy of the server keeps its own count.
// 2. On Vercel, the Vercel Firewall rate-limit rule named FIREWALL_RULE_ID
//    (checked in the route with @vercel/firewall), which counts across every
//    copy. firewallVerdict() below decides what its answer means. Anything but
//    a clear "not limited" keeps the page closed.
//
// This file has no imports, so the unit tests can load it directly.

export const MAX_TRIES = 10;
export const WINDOW_MS = 10 * 60 * 1000;
export const FIREWALL_RULE_ID = "protected-page";
// Wait before answering a wrong password.
export const WRONG_PASSWORD_DELAY_MS = 2000;
// Upper bound on visitors remembered at once, so memory stays small.
const MAX_KEYS = 10_000;

export type LimitResult = { allowed: true } | { allowed: false; retryAfterSeconds: number };

export function createLimiter(
  maxTries: number = MAX_TRIES,
  windowMs: number = WINDOW_MS,
  now: () => number = Date.now,
) {
  // Visitor key -> times of their recent tries, oldest first.
  const tries = new Map<string, number[]>();

  function prune(t: number) {
    for (const [key, times] of tries) {
      const kept = times.filter((x) => t - x < windowMs);
      if (kept.length === 0) tries.delete(key);
      else tries.set(key, kept);
    }
  }

  // Counts one try for this visitor and says whether it may go ahead.
  function hit(key: string): LimitResult {
    const t = now();
    if (!tries.has(key) && tries.size >= MAX_KEYS) prune(t);
    if (!tries.has(key) && tries.size >= MAX_KEYS) {
      // Still full: refuse rather than forget someone's count.
      return { allowed: false, retryAfterSeconds: Math.ceil(windowMs / 1000) };
    }
    const recent = (tries.get(key) ?? []).filter((x) => t - x < windowMs);
    if (recent.length >= maxTries) {
      tries.set(key, recent);
      const retryAfterMs = windowMs - (t - recent[0]);
      return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)) };
    }
    recent.push(t);
    tries.set(key, recent);
    return { allowed: true };
  }

  return { hit };
}

// The visitor key: the client address. On Vercel, x-real-ip and
// x-forwarded-for are set by Vercel itself, not by the visitor.
export function visitorKey(headers: Headers): string {
  const real = headers.get("x-real-ip")?.trim();
  if (real) return real;
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;
  return "unknown";
}

export type FirewallAnswer =
  | { ok: true; value: { rateLimited: boolean; error?: string } }
  | { ok: false };

// "open" only when the firewall answered and said the visitor is not limited.
// A missing rule ("not-found"), a block, an error or a timeout all keep the
// page closed.
export function firewallVerdict(answer: FirewallAnswer): "open" | "limited" | "closed" {
  if (!answer.ok) return "closed";
  const { rateLimited, error } = answer.value;
  if (error) return rateLimited ? "limited" : "closed";
  return rateLimited ? "limited" : "open";
}
