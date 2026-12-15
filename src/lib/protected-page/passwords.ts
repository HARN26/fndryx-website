// Passwords for the protected page.
//
// Each password is its own Vercel environment variable, named
// PROTECTED_PAGE_PASSWORD_<LABEL>, for example PROTECTED_PAGE_PASSWORD_GROUP_A.
// Removing one variable removes that label's access and leaves the others as
// they are. A value shorter than MIN_PASSWORD_LENGTH counts as not set.
//
// This file imports only node:crypto, so the unit tests can load it directly.

import { createHash, timingSafeEqual } from "node:crypto";

export const PASSWORD_PREFIX = "PROTECTED_PAGE_PASSWORD_";
export const MIN_PASSWORD_LENGTH = 16;
// Longest password we read. Longer input is still compared (as its hash), so
// the time taken does not depend on it.
export const MAX_PASSWORD_LENGTH = 512;

const LABEL_RE = /^[A-Z0-9_]+$/;

type Env = Record<string, string | undefined>;

type Entry = { label: string; digest: Buffer };

function digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

// Labels that have a usable password. Never returns the passwords.
export function configuredLabels(env: Env): string[] {
  return entries(env).map((e) => e.label);
}

function entries(env: Env): Entry[] {
  const out: Entry[] = [];
  for (const name of Object.keys(env).sort()) {
    if (!name.startsWith(PASSWORD_PREFIX)) continue;
    const label = name.slice(PASSWORD_PREFIX.length);
    if (!label || !LABEL_RE.test(label)) continue;
    const value = env[name];
    if (typeof value !== "string") continue;
    // Length is counted in characters, after trimming stray spaces or line
    // breaks that a copy and paste can add.
    const password = value.trim();
    if ([...password].length < MIN_PASSWORD_LENGTH) continue;
    if (password.length > MAX_PASSWORD_LENGTH) continue;
    out.push({ label, digest: digest(password) });
  }
  return out;
}

// Returns the label whose password matches, or null.
// Both sides are hashed to the same length and compared with timingSafeEqual,
// and every configured password is compared (no early exit), so the time taken
// does not reveal which character, or which label, was close.
export function matchPassword(input: string, env: Env): string | null {
  const candidate = digest(input.trim());
  let matched: string | null = null;
  for (const entry of entries(env)) {
    if (timingSafeEqual(candidate, entry.digest) && matched === null) {
      matched = entry.label;
    }
  }
  return matched;
}
