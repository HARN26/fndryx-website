"use client";

import {
  Fragment,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  COMPANY_STAGES,
  FOUNDER_STAGES,
  GENERIC_ERROR,
  HEARD_FROM,
  NEAREST_CITIES,
  NEW_FOUNDER_QUESTIONS,
  OPERATOR_TYPES,
  PLANNING_OPTIONS,
  ROLE_OPTIONS,
  TICKED,
  cleanSrcTag,
  validateJoin,
  type JoinField,
  type Role,
  type Source,
} from "@/lib/join-form";
import {
  FOUNDER_CONFIRMATION_HEADING,
  FOUNDER_CONFIRMATION_SENTENCES,
} from "@/lib/founder-confirmation";
import { FOUNDER_PAGE_ON } from "@/lib/founder-page-switch";

// The form panel (Dec 2026 launch design). It posts to /api/founder-forge,
// which saves the entry to Formspree and sends the confirmation email.
//
// Home page: a role switch. While the founder page is published, it offers
// programs and investors only (founders sign up on /founders); while it is
// not, it keeps today's Founder choice too. Program, university, event or
// region shows "Contact FNDRYx"; Investor shows "Stay in touch".
//
// Founder page: no role switch (every entry is saved as the role "founder"),
// with the founder questions.
//
// The new founder questions (Jan 2027) replace "Company stage" and bring their
// own labels, button and lines under it, for founders only. They show once
// their wording is final: docs/founder-sign-up-form.md.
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
  age18: string;
  usBased: string;
  nearestCity: string;
  zip: string;
  companyStage: string;
  heardFrom: string;
};

const initialData: FormData = {
  fullName: "",
  email: "",
  company: "",
  stage: "",
  operatorType: "",
  planning: "",
  founderCount: "",
  age18: "",
  usBased: "",
  nearestCity: "",
  zip: "",
  companyStage: "",
  heardFrom: "",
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
  age18: "ag",
  usBased: "us",
  nearestCity: "nc",
  zip: "zp",
  companyStage: "cs",
  heardFrom: "hf",
};

// Built in from the settings (next.config.ts).
const TICK_BOXES = [
  { field: "age18", wording: process.env.FNDRYX_FOUNDER_AGE_WORDING },
  { field: "usBased", wording: process.env.FNDRYX_FOUNDER_US_WORDING },
] as const;
const FOUNDER_PRIVACY_WORDING =
  process.env.FNDRYX_FOUNDER_PRIVACY_WORDING ?? "";

const PICK_ONE = [
  { field: "nearestCity", label: "Nearest city", choices: NEAREST_CITIES },
  {
    field: "companyStage",
    label: "Where is the company today?",
    choices: COMPANY_STAGES,
  },
  {
    field: "heardFrom",
    label: "How did you hear about FNDRYx?",
    choices: HEARD_FROM,
  },
] as const;

const PRIVACY_LINK_TEXT = "Privacy Policy";

const ERROR_ID = "join-error";

const isTickBox = (field: JoinField | null) =>
  field === "age18" || field === "usBased";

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
    return HOME_ROLES.has(candidate) ? (candidate as Role) : null;
  } catch {
    return null;
  }
}

const getServerUrlRole = (): Role | null => null;

// The roles the home page's switch offers. While the founder page is
// published, founders sign up there, so the home page offers programs and
// investors only. While it is not, the home page keeps today's three roles,
// Founder first (src/lib/founder-page-switch.ts).
const HOME_ROLE_OPTIONS = FOUNDER_PAGE_ON
  ? ROLE_OPTIONS.filter((r) => r.value !== "founder")
  : ROLE_OPTIONS;
const HOME_ROLES: ReadonlySet<string> = new Set(
  HOME_ROLE_OPTIONS.map((r) => r.value),
);

// One question on the form. With an alert, it is outlined and the alert shows
// right above the question.
function Question({
  alert,
  children,
}: {
  alert: string | null;
  children: ReactNode;
}) {
  return (
    <div
      data-question=""
      className={
        alert ? "mb-4 rounded-lg border-2 border-fire-400 px-3.5 pt-3.5" : ""
      }
    >
      {alert && (
        <p
          id={ERROR_ID}
          role="alert"
          className="mb-3 text-base font-bold leading-snug text-fire-400"
        >
          {alert}
        </p>
      )}
      {children}
    </div>
  );
}

function PrivacyLink() {
  return (
    <Link
      href="/privacy"
      className="text-steel-100 underline underline-offset-2 hover:text-steel-300"
    >
      {PRIVACY_LINK_TEXT}
    </Link>
  );
}

// "Privacy Policy" in the wording becomes the link. If the wording does not
// name it, the link follows the wording.
function FounderPrivacyLine() {
  const at = FOUNDER_PRIVACY_WORDING.indexOf(PRIVACY_LINK_TEXT);
  if (at === -1) {
    return (
      <>
        {FOUNDER_PRIVACY_WORDING} <PrivacyLink />
      </>
    );
  }
  return (
    <>
      {FOUNDER_PRIVACY_WORDING.slice(0, at)}
      <PrivacyLink />
      {FOUNDER_PRIVACY_WORDING.slice(at + PRIVACY_LINK_TEXT.length)}
    </>
  );
}

export default function JoinForm({ source }: { source: Source }) {
  const programs = source === "programs";
  const foundersOnly = source === "founders";
  const urlRole = useSyncExternalStore(
    subscribeToUrl,
    getUrlRole,
    getServerUrlRole,
  );
  const [chosenRole, setChosenRole] = useState<Role | null>(null);
  const role: Role = programs
    ? "operator"
    : foundersOnly
      ? "founder"
      : (chosenRole ?? urlRole ?? (FOUNDER_PAGE_ON ? "operator" : "founder"));
  const newQuestions = role === "founder" && NEW_FOUNDER_QUESTIONS;
  const [formData, setFormData] = useState<FormData>(initialData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRole, setSubmittedRole] = useState<Role | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<JoinField | null>(null);

  // The channel tag in the link (?src=), read as the form opens and kept even
  // if a link on the page then changes the address.
  const srcTag = useRef("");
  useEffect(() => {
    srcTag.current = cleanSrcTag(
      new URLSearchParams(window.location.search).get("src"),
    );
  }, []);

  // Any link on the page marked data-role (the hero chips and the three
  // audience cards) also pre-selects the role.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.("[data-role]");
      const next = el?.getAttribute("data-role");
      if (next && HOME_ROLES.has(next)) {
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
    // A founder question can sit well above the button, so bring it and its
    // message into view, once the message is on the page.
    if (field && newQuestions) {
      requestAnimationFrame(() =>
        document
          .getElementById(ERROR_ID)
          ?.closest("[data-question]")
          ?.scrollIntoView({ block: "center" }),
      );
    }
  };

  // The founder questions show their message at the question. Every other form,
  // and any message that is not about one question, shows it under the button.
  const alertAtQuestion = newQuestions && errorField !== null;
  const alertFor = (field: JoinField) =>
    alertAtQuestion &&
    (errorField === field || (isTickBox(errorField) && isTickBox(field)))
      ? error
      : null;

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
    if (newQuestions) {
      payload.age18 = formData.age18;
      payload.usBased = formData.usBased;
      payload.nearestCity = formData.nearestCity;
      payload.zip = formData.zip;
      payload.companyStage = formData.companyStage;
      payload.heardFrom = formData.heardFrom;
      if (srcTag.current) payload.srcTag = srcTag.current;
    } else if (role === "founder") {
      payload.stage = formData.stage;
    }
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
      {!programs && !foundersOnly && (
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
            {HOME_ROLE_OPTIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
      )}

      <Question alert={alertFor("fullName")}>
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
      </Question>

      <Question alert={alertFor("email")}>
        <label htmlFor="em" className={labelClass}>
          {newQuestions ? "E-mail" : "Email"}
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
      </Question>

      <Question alert={alertFor("company")}>
        <label htmlFor="co" className={labelClass}>
          {newQuestions ? "Company" : "Company or organization"}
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
      </Question>

      {newQuestions && (
        <div>
          <Question alert={alertFor("age18")}>
            <div className="flex flex-col gap-3 pb-4 pt-1">
              {TICK_BOXES.map(({ field, wording }) => (
                <label
                  key={field}
                  htmlFor={FIELD_IDS[field]}
                  className="flex items-start gap-3 text-sm leading-normal text-steel-200"
                >
                  <input
                    id={FIELD_IDS[field]}
                    type="checkbox"
                    required
                    checked={formData[field] === TICKED}
                    onChange={(e) =>
                      update(field, e.target.checked ? TICKED : "")
                    }
                    className="mt-0.5 size-[18px] shrink-0 accent-fire-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-steel-100"
                    {...fieldA11y(field)}
                  />
                  <span>{wording}</span>
                </label>
              ))}
            </div>
          </Question>

          {PICK_ONE.map(({ field, label, choices }) => (
            <Fragment key={field}>
              <Question alert={alertFor(field)}>
                <label htmlFor={FIELD_IDS[field]} className={labelClass}>
                  {label}
                </label>
                <select
                  id={FIELD_IDS[field]}
                  required
                  value={formData[field]}
                  onChange={(e) => update(field, e.target.value)}
                  className="mx-in"
                  {...fieldA11y(field)}
                >
                  <option value="">Select one</option>
                  {choices.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </Question>
              {field === "nearestCity" && (
                <Question alert={alertFor("zip")}>
                  <label htmlFor={FIELD_IDS.zip} className={labelClass}>
                    ZIP code
                  </label>
                  <input
                    id={FIELD_IDS.zip}
                    type="text"
                    inputMode="numeric"
                    required
                    autoComplete="postal-code"
                    value={formData.zip}
                    onChange={(e) => update("zip", e.target.value)}
                    className="mx-in"
                    {...fieldA11y("zip")}
                  />
                </Question>
              )}
            </Fragment>
          ))}
        </div>
      )}

      {role === "founder" && !newQuestions && (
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
        {isSubmitting
          ? "Sending..."
          : newQuestions
            ? "Sign up"
            : SUBMIT_LABEL[role]}
      </button>
      {error && !alertAtQuestion && (
        <p
          id={ERROR_ID}
          role="alert"
          className="mt-3 text-center text-sm text-steel-100"
        >
          {error}
        </p>
      )}
      <p className="mt-3.5 text-center text-xs text-steel-400">
        {newQuestions ? (
          <>
            Your invitation arrives by e-mail within a day.{" "}
            <FounderPrivacyLine />
          </>
        ) : (
          <>
            We use this to contact you about FNDRYx.{" "}
            <PrivacyLink />
          </>
        )}
      </p>
    </form>
  );
}
