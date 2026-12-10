// Shared by the form (src/components/JoinForm.tsx) and its API route
// (src/app/api/founder-forge/route.ts) so the page and the server check the
// same fields against the same lists.

export type Role = "founder" | "operator" | "capital_provider";

// Role values are stable: links and Formspree history depend on them.
// Only the labels change.
export const ROLE_OPTIONS: { value: Role; label: string }[] = [
  { value: "founder", label: "Founder" },
  { value: "operator", label: "Program, university, event or region" },
  { value: "capital_provider", label: "Investor" },
];

export const VALID_ROLES: ReadonlySet<string> = new Set<Role>(
  ROLE_OPTIONS.map((r) => r.value),
);

// The founder's annual revenue band (Dec 2026 wording). Saved as written.
export const FOUNDER_STAGES = [
  "Pre-revenue",
  "Under $100K in annual revenue",
  "$100K to $1M in annual revenue",
  "Over $1M in annual revenue",
];

export const GENERIC_ERROR = "Something went wrong. Please try again.";

export type JoinFields = {
  role?: unknown;
  fullName?: unknown;
  email?: unknown;
  company?: unknown;
  stage?: unknown;
};

export type JoinField = "role" | "fullName" | "email" | "company" | "stage";

export type JoinValidation =
  | { ok: true }
  | { ok: false; field: JoinField; message: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_LENGTH = 200;

const filled = (v: unknown): v is string =>
  typeof v === "string" && v.trim().length > 0 && v.length <= MAX_LENGTH;

// Returns the first problem, in the order the fields appear on the page.
// Messages are shown to visitors, so they stay plain.
export function validateJoin(data: JoinFields): JoinValidation {
  if (!filled(data.role) || !VALID_ROLES.has(data.role)) {
    return { ok: false, field: "role", message: GENERIC_ERROR };
  }
  if (!filled(data.fullName)) {
    return {
      ok: false,
      field: "fullName",
      message: "Please enter your full name.",
    };
  }
  if (!filled(data.email) || !EMAIL_RE.test(data.email.trim())) {
    return {
      ok: false,
      field: "email",
      message: "Please enter a valid email address.",
    };
  }
  if (!filled(data.company)) {
    return {
      ok: false,
      field: "company",
      message: "Please enter your company or organization.",
    };
  }
  if (data.role === "founder") {
    if (!filled(data.stage) || !FOUNDER_STAGES.includes(data.stage)) {
      return {
        ok: false,
        field: "stage",
        message: "Please choose your company stage.",
      };
    }
  }
  return { ok: true };
}
