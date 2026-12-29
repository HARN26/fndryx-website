// The final wording for the founder form's three unfinished lines comes from
// settings in Vercel. next.config.ts reads them here, once per build, so the
// form and its API route always follow the same decision.
//
// Only next.config.ts may import this file: nothing in it should reach a
// visitor's browser. The guide is docs/founder-sign-up-form.md.

type Env = Record<string, string | undefined>;

export const WORDING_TO_COME = "Wording to come";

// name: the short name printed in the build log, never the wording itself.
// built: the value the form reads.
export const WORDING_SETTINGS = [
  {
    name: "age-tickbox",
    setting: "FOUNDER_AGE_WORDING",
    built: "FNDRYX_FOUNDER_AGE_WORDING",
  },
  {
    name: "us-tickbox",
    setting: "FOUNDER_US_WORDING",
    built: "FNDRYX_FOUNDER_US_WORDING",
  },
  {
    name: "privacy-line",
    setting: "FOUNDER_PRIVACY_WORDING",
    built: "FNDRYX_FOUNDER_PRIVACY_WORDING",
  },
] as const;

// Empty, a square bracket, "placeholder" or "wording to come" counts as not
// set, so a note can never pass for final wording.
export function isWordingSet(value: string | undefined): boolean {
  const v = (value ?? "").trim();
  return v !== "" && !/[[\]]|placeholder|wording to come/i.test(v);
}

// The new founder questions show when all three wordings are set, or on a
// preview, where a missing one reads "Wording to come". Everywhere else,
// including when Vercel does not say which copy of the site this is, founders
// get the form as it was before the new questions.
export function founderFormBuild(env: Env): {
  values: Record<string, string>;
  hidden: string[];
} {
  const missing = WORDING_SETTINGS.filter((w) => !isWordingSet(env[w.setting]));
  const preview =
    env.VERCEL_ENV === "preview" || env.VERCEL_ENV === "development";
  const show = missing.length === 0 || preview;

  const values: Record<string, string> = {
    FNDRYX_FOUNDER_QUESTIONS: show ? "on" : "off",
  };
  for (const w of WORDING_SETTINGS) {
    const wording = isWordingSet(env[w.setting])
      ? (env[w.setting] ?? "").trim()
      : WORDING_TO_COME;
    values[w.built] = show ? wording : "";
  }
  return { values, hidden: show ? [] : missing.map((w) => w.name) };
}
