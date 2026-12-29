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

// The new founder questions (Jan 2027) replace "Company stage" once their
// wording is final. Decided once per build in next.config.ts, so the form and
// the API route always agree. Saved as written.
export const NEW_FOUNDER_QUESTIONS =
  process.env.FNDRYX_FOUNDER_QUESTIONS === "on";

export const NEAREST_CITIES = [
  "Cincinnati",
  "Dayton",
  "Columbus",
  "Indianapolis",
  "Louisville",
  "Lexington",
  "Elsewhere in the United States",
];

export const COMPANY_STAGES = [
  "An idea",
  "Building the product",
  "First customers",
  "Growing revenue",
];

export const HEARD_FROM = [
  "A founder",
  "Kevin or Patrick",
  "Midwest House",
  "A program, accelerator or university",
  "LinkedIn",
  "An event",
  "Somewhere else",
];

// Exactly five digits. Kept as text, so a first 0 stays.
export const isZip = (value: unknown): value is string =>
  typeof value === "string" && /^[0-9]{5}$/.test(value);

// What a ticked box saves.
export const TICKED = "true";

// The channel tag from a link, e.g. ?src=linkedin-kevin. Letters, digits and
// hyphens only, 40 characters at most; anything else is dropped. Never put
// anything about a person in a link.
export function cleanSrcTag(value: unknown): string {
  return typeof value === "string" && /^[A-Za-z0-9-]{1,40}$/.test(value)
    ? value
    : "";
}

// Which page an entry came from. Saved with the entry.
export type Source = "home" | "programs" | "founders";

// Programs page form (Dec 2026). Values are saved with the entry; labels are
// what the visitor sees. Entries from before Dec 2026 keep their old values.
export const OPERATOR_TYPES: { value: string; label: string }[] = [
  { value: "accelerator_incubator", label: "Accelerator or incubator" },
  { value: "university_program", label: "University program" },
  { value: "event_organizer", label: "Event organizer" },
  { value: "economic_development", label: "Economic development organization" },
  { value: "event_sponsor", label: "Event sponsor" },
  { value: "other", label: "Other" },
];

export const PLANNING_OPTIONS: { value: string; label: string }[] = [
  { value: "event", label: "An event" },
  { value: "cohort", label: "A cohort" },
  { value: "university_programs", label: "University programs" },
  { value: "region", label: "A region" },
  { value: "not_sure", label: "Not sure yet" },
];

export const GENERIC_ERROR = "Something went wrong. Please try again.";

export type JoinFields = {
  role?: unknown;
  fullName?: unknown;
  email?: unknown;
  company?: unknown;
  stage?: unknown;
  source?: unknown;
  operatorType?: unknown;
  planning?: unknown;
  founderCount?: unknown;
  age18?: unknown;
  usBased?: unknown;
  nearestCity?: unknown;
  zip?: unknown;
  companyStage?: unknown;
  heardFrom?: unknown;
};

export type JoinField =
  | "role"
  | "fullName"
  | "email"
  | "company"
  | "stage"
  | "operatorType"
  | "planning"
  | "founderCount"
  | "age18"
  | "usBased"
  | "nearestCity"
  | "zip"
  | "companyStage"
  | "heardFrom";

export type JoinValidation =
  | { ok: true }
  | { ok: false; field: JoinField; message: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_LENGTH = 200;

const filled = (v: unknown): v is string =>
  typeof v === "string" && v.trim().length > 0 && v.length <= MAX_LENGTH;

// Returns the first problem, in the order the fields appear on the page.
// Messages are shown to visitors, so they stay plain. The Programs page does
// not use the word "your", so its messages don't either.
export function validateJoin(
  data: JoinFields,
  newFounderQuestions = NEW_FOUNDER_QUESTIONS,
): JoinValidation {
  const programs = data.source === "programs";
  if (!filled(data.role) || !VALID_ROLES.has(data.role)) {
    return { ok: false, field: "role", message: GENERIC_ERROR };
  }
  if (!filled(data.fullName)) {
    return {
      ok: false,
      field: "fullName",
      message: programs
        ? "Please enter a full name."
        : "Please enter your full name.",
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
      message: programs
        ? "Please enter a company or organization."
        : "Please enter your company or organization.",
    };
  }
  // The founder page's form takes founders only.
  if (data.source === "founders" && data.role !== "founder") {
    return { ok: false, field: "role", message: GENERIC_ERROR };
  }
  if (data.role === "founder" && newFounderQuestions) {
    for (const field of ["age18", "usBased"] as const) {
      if (data[field] !== TICKED) {
        return {
          ok: false,
          field,
          message:
            "FNDRYx is open to founders aged 18 or over in the United States for now.",
        };
      }
    }
    const pickOne = [
      ["nearestCity", NEAREST_CITIES],
      ["companyStage", COMPANY_STAGES],
      ["heardFrom", HEARD_FROM],
    ] as const;
    for (const [field, choices] of pickOne) {
      const value = data[field];
      if (!filled(value) || !choices.includes(value)) {
        return { ok: false, field, message: "Please choose one." };
      }
      // The ZIP code comes straight after "Nearest city" on the page.
      if (field === "nearestCity" && !isZip(data.zip)) {
        return {
          ok: false,
          field: "zip",
          message: "Enter a five-digit ZIP code.",
        };
      }
    }
  } else if (data.role === "founder") {
    if (!filled(data.stage) || !FOUNDER_STAGES.includes(data.stage)) {
      return {
        ok: false,
        field: "stage",
        message: "Please choose your company stage.",
      };
    }
  }
  if (programs) {
    if (data.role !== "operator") {
      return { ok: false, field: "role", message: GENERIC_ERROR };
    }
    if (
      !filled(data.operatorType) ||
      !OPERATOR_TYPES.some((o) => o.value === data.operatorType)
    ) {
      return {
        ok: false,
        field: "operatorType",
        message: "Please choose an organization type.",
      };
    }
    if (
      !filled(data.planning) ||
      !PLANNING_OPTIONS.some((o) => o.value === data.planning)
    ) {
      return {
        ok: false,
        field: "planning",
        message: "Please choose one.",
      };
    }
    // Optional. A short answer in the visitor's own words ("about 40", "20-30").
    if (
      data.founderCount !== undefined &&
      data.founderCount !== "" &&
      (typeof data.founderCount !== "string" || data.founderCount.length > 60)
    ) {
      return {
        ok: false,
        field: "founderCount",
        message: "Please shorten the number of founders.",
      };
    }
  }
  return { ok: true };
}
