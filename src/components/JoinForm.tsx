"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import Link from "next/link";
import {
  FOUNDER_STAGES,
  GENERIC_ERROR,
  OPERATOR_TYPES,
  PLANNING_OPTIONS,
  ROLE_OPTIONS,
  VALID_ROLES,
  validateJoin,
  type JoinField,
  type Role,
  type Source,
} from "@/lib/join-form";
import {
  FOUNDER_CONFIRMATION_HEADING,
  FOUNDER_CONFIRMATION_SENTENCES,
} from "@/lib/founder-confirmation";

// The form panel (Dec 2026 launch design). It posts to /api/founder-forge,
// which saves the entry to Formspree and sends the confirmation email.
//
// Home page: a role switch. Founder shows "Company stage" and the button
// "Join the founder list"; Program, university, event or region shows
// "Contact FNDRYx"; Investor shows "Stay in touch".
//
// Programs page: no role switch (every entry is saved as the role
// "operator"). Organization type, "What are you planning?" and the optional
// "About how many founders?" are saved with the entry.

type FormData = {
  fullName: string;
  email: string;
  company: string;
  stage: string;
  operatorType: string;
  planning: string;
  founderCount: string;
};

const initialData: FormData = {
  fullName: "",
  email: "",
  company: "",
  stage: "",
  operatorType: "",
  planning: "",
  founderCount: "",
};

const SUBMIT_LABEL: Record<Role, string> = {
  founder: "Join the founder list",
  operator: "Contact FNDRYx",
  capital_provider: "Stay in touch",
};

const SUCCESS: Record<Role, { heading: string; message: string }> = {
  founder: {
    heading: "You’re on the list.",
    message: "We’ll email you when a program or event fits your company.",
  },
  operator: {
    heading: "Thanks for reaching out.",
    message: "We’ll reply personally within two business days.",
  },
  capital_provider: {
    heading: "Thanks for reaching out.",
    message: "We’ll reply personally within two business days.",
  },
};

// The new founder confirmation (src/lib/founder-confirmation.ts). The mode is
// built in by next.config.ts, the same one the e-mail route uses; anything
// other than "final" or "placeholder" keeps today's confirmation above.
const FOUNDER_MODE = process.env.FNDRYX_FOUNDER_CONFIRMATION;
if (FOUNDER_MODE === "final" || FOUNDER_MODE === "placeholder") {
  SUCCESS.founder = {
    heading: FOUNDER_CONFIRMATION_HEADING,
    message: FOUNDER_CONFIRMATION_SENTENCES.join(" "),
  };
}
const SHOW_PLACEHOLDER_NOTE = FOUNDER_MODE === "placeholder";

const FIELD_IDS: Record<JoinField, string> = {
  role: "role",
  fullName: "nm",
  email: "em",
  company: "co",
  stage: "st",
  operatorType: "ot",
  planning: "pl",
  founderCount: "hm",
};

const ERROR_ID = "join-error";

const labelClass = "text-[13px] font-bold text-steel-200";

// ?role= in the address pre-selects the role, e.g. /?role=operator#join.
// Read through useSyncExternalStore so the server render and hydration agree
// (no role from the address on the server).
function subscribeToUrl(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
  };
}

function getUrlRole(): Role | null {
  const haystack = `${window.location.search}${window.location.hash}`;
  const match = haystack.match(/[?&#]role=([^&#]+)/);
  if (!match) return null;
  try {
    const candidate = decodeURIComponent(match[1]);
    return VALID_ROLES.has(candidate) ? (candidate as Role) : null;
  } catch {
    return null;
  }
}

const getServerUrlRole = (): Role | null => null;

export default function JoinForm({ source }: { source: Source }) {
  const programs = source === "programs";
  const urlRole = useSyncExternalStore(
    subscribeToUrl,
    getUrlRole,
    getServerUrlRole,
  );
  const [chosenRole, setChosenRole] = useState<Role | null>(null);
  const role: Role = programs
    ? "operator"
    : (chosenRole ?? urlRole ?? "founder");
  const [formData, setFormData] = useState<FormData>(initialData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRole, setSubmittedRole] = useState<Role | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<JoinField | null>(null);

  // Any link on the page marked data-role (the hero chips and the three
  // audience cards) also pre-selects the role.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.("[data-role]");
      const next = el?.getAttribute("data-role");
      if (next && VALID_ROLES.has(next)) {
        setChosenRole(next as Role);
        setSubmittedRole(null);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const clearError = () => {
    setError(null);
    setErrorField(null);
  };

  const update = <K extends keyof FormData>(key: K, value: FormData[K]) => {
    if (errorField === key) clearError();
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const changeRole = (next: Role) => {
    clearError();
    setChosenRole(next);
    setFormData((prev) => ({ ...prev, stage: "" }));
  };

  const showError = (message: string, field: JoinField | null) => {
    setError(message);
    setErrorField(field);
    if (field) document.getElementById(FIELD_IDS[field])?.focus();
  };

  const fieldA11y = (field: JoinField) =>
    errorField === field
      ? { "aria-invalid": true as const, "aria-describedby": ERROR_ID }
      : {};

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearError();

    const payload: Record<string, string> = {
      source,
      role,
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      company: formData.company.trim(),
    };
    if (role === "founder") payload.stage = formData.stage;
    if (programs) {
      payload.operatorType = formData.operatorType;
      payload.planning = formData.planning;
      payload.founderCount = formData.founderCount.trim();
    }

    const check = validateJoin(payload);
    if (!check.ok) {
      showError(check.message, check.field === "role" ? null : check.field);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/founder-forge", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        let message = GENERIC_ERROR;
        let field: JoinField | null = null;
        try {
          const data = (await res.json()) as {
            error?: string;
            field?: JoinField;
          };
          // The server only returns plain, visitor-facing messages.
          if (data?.error) message = data.error;
          if (data?.field && data.field in FIELD_IDS) field = data.field;
        } catch {
          // Body wasn't JSON; keep the generic message.
        }
        showError(message, field === "role" ? null : field);
        return;
      }

      setSubmittedRole(role);
      setFormData(initialData);
    } catch {
      showError(GENERIC_ERROR, null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const panelClass =
    "rounded-xl border border-steel-800 bg-[#131c31] p-5 sm:p-7";

  if (submittedRole) {
    return (
      <div className={panelClass} aria-live="polite">
        <h3 className="font-display text-2xl font-bold text-steel-100">
          {SUCCESS[submittedRole].heading}
        </h3>
        <p className="mt-3 max-w-md">{SUCCESS[submittedRole].message}</p>
        {submittedRole === "founder" && SHOW_PLACEHOLDER_NOTE && (
          <p className="mt-3 max-w-md text-sm text-steel-400">
            [Placeholder: preview only. The live site keeps today’s
            confirmation until the e-mail wording is final.]
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={panelClass} noValidate>
      {!programs && (
        <div>
          <label htmlFor="role" className={labelClass}>
            Your role
          </label>
          <select
            id="role"
            value={role}
            onChange={(e) => changeRole(e.target.value as Role)}
            className="mx-in"
          >
            {ROLE_OPTIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
      )}

      <label htmlFor="nm" className={labelClass}>
        Full name
      </label>
      <input
        id="nm"
        type="text"
        required
        autoComplete="name"
        value={formData.fullName}
        onChange={(e) => update("fullName", e.target.value)}
        placeholder="Jane Doe"
        className="mx-in"
        {...fieldA11y("fullName")}
      />

      <label htmlFor="em" className={labelClass}>
        Email
      </label>
      <input
        id="em"
        type="email"
        required
        autoComplete="email"
        value={formData.email}
        onChange={(e) => update("email", e.target.value)}
        placeholder={programs ? "jane@university.edu" : "jane@company.com"}
        className="mx-in"
        {...fieldA11y("email")}
      />

      <label htmlFor="co" className={labelClass}>
        Company or organization
      </label>
      <input
        id="co"
        type="text"
        required
        autoComplete="organization"
        value={formData.company}
        onChange={(e) => update("company", e.target.value)}
        placeholder={programs ? "Acme Accelerator" : "Acme, Inc."}
        className="mx-in"
        {...fieldA11y("company")}
      />

      {role === "founder" && (
        <div>
          <label htmlFor="st" className={labelClass}>
            Company stage
          </label>
          <select
            id="st"
            required
            value={formData.stage}
            onChange={(e) => update("stage", e.target.value)}
            className="mx-in"
            {...fieldA11y("stage")}
          >
            <option value="">Select stage</option>
            {FOUNDER_STAGES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      )}

      {programs && (
        <div>
          <label htmlFor="ot" className={labelClass}>
            Organization type
          </label>
          <select
            id="ot"
            required
            value={formData.operatorType}
            onChange={(e) => update("operatorType", e.target.value)}
            className="mx-in"
            {...fieldA11y("operatorType")}
          >
            <option value="">Select organization type</option>
            {OPERATOR_TYPES.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>

          <label htmlFor="pl" className={labelClass}>
            What are you planning?
          </label>
          <select
            id="pl"
            required
            value={formData.planning}
            onChange={(e) => update("planning", e.target.value)}
            className="mx-in"
            {...fieldA11y("planning")}
          >
            <option value="">Select one</option>
            {PLANNING_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>

          <label htmlFor="hm" className={labelClass}>
            About how many founders?{" "}
            <span className="font-normal text-steel-400">(optional)</span>
          </label>
          <input
            id="hm"
            type="text"
            inputMode="text"
            maxLength={60}
            value={formData.founderCount}
            onChange={(e) => update("founderCount", e.target.value)}
            className="mx-in"
            {...fieldA11y("founderCount")}
          />
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-primary w-full px-[22px] py-[13px] text-base"
      >
        {isSubmitting ? "Sending..." : SUBMIT_LABEL[role]}
      </button>
      {error && (
        <p
          id={ERROR_ID}
          role="alert"
          className="mt-3 text-center text-sm text-steel-100"
        >
          {error}
        </p>
      )}
      <p className="mt-3.5 text-center text-xs text-steel-400">
        We use this to contact you about FNDRYx.{" "}
        <Link
          href="/privacy"
          className="text-steel-100 underline underline-offset-2 hover:text-steel-300"
        >
          Privacy Policy
        </Link>
      </p>
    </form>
  );
}
