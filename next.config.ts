import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import {
  WORDING_SETTINGS,
  founderFormBuild,
  isWordingSet,
} from "./src/lib/founder-form-settings";
import {
  FOUNDER_PLACEHOLDERS,
  placeholderMode,
} from "./src/lib/founder-placeholders";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Old pages; their code was removed in Nov 2026, the redirects stay.
      { source: "/capital-partners", destination: "/", permanent: false },
      { source: "/accelerators", destination: "/", permanent: false },
      { source: "/raise-right", destination: "/", permanent: true },
      // Short link used on Summit slides and QR codes. The Summit section is
      // gone (Dec 2026 launch design), so it goes to the top of the home page.
      { source: "/grand-rapids", destination: "/", permanent: false },
      // The Journal is down until the outlet launches (Kevin, Nov 4, 2026).
      // Temporary on purpose: remove these when pieces return as fresh releases.
      { source: "/blog", destination: "/", permanent: false },
      { source: "/blog/:path*", destination: "/", permanent: false },
      { source: "/feed.xml", destination: "/", permanent: false },
    ];
  },
};

// The new founder sign-up: the form's new questions
// (src/lib/founder-form-settings.ts) and the new confirmation on the page and
// by e-mail (src/lib/founder-confirmation.ts). Decided once per build and
// built into both the page and the API route, so the two can never disagree.
//
// They switch together. Outside a preview, all four wordings must be final
// for any of it to show; if one is missing, founders get today's form and
// today's confirmation, unchanged. Previews always show the new sign-up, with
// a marked stand-in for any wording that is not set.
const SIGN_UP_SETTINGS = [
  ...WORDING_SETTINGS.map((w) => ({ name: w.name, setting: w.setting })),
  { name: "confirmation-email", setting: "FOUNDER_CONFIRMATION_EMAIL_WORDING" },
];

export default function config(phase: string): NextConfig {
  const env = process.env;
  const preview = env.VERCEL_ENV === "preview" || env.VERCEL_ENV === "development";
  const missing = SIGN_UP_SETTINGS.filter((w) => !isWordingSet(env[w.setting]));
  const on = preview || missing.length === 0;

  // Off: the form is built as if none of its wordings were set (today's form),
  // and the confirmation stays today's.
  const founderForm = founderFormBuild(
    on ? env : { VERCEL_ENV: env.VERCEL_ENV },
  );
  const confirmationWording = (env.FOUNDER_CONFIRMATION_EMAIL_WORDING ?? "").trim();
  const confirmationMode = !on
    ? "today"
    : isWordingSet(confirmationWording)
      ? "final"
      : "placeholder";

  // The founder page's two wordings (src/lib/founder-placeholders.ts). Each
  // switches on its own, apart from the sign-up.
  const founderPage: Record<string, string> = {};
  const founderPageHidden: string[] = [];
  for (const item of Object.values(FOUNDER_PLACEHOLDERS)) {
    const wording = (env[item.setting] ?? "").trim();
    const mode = placeholderMode({ preview, wording });
    if (mode === "hidden") founderPageHidden.push(item.name);
    founderPage[`${item.built}_MODE`] = mode;
    founderPage[`${item.built}_WORDING`] = mode === "final" ? wording : "";
  }
  const hidden = [...missing.map((w) => w.name), ...founderPageHidden];

  // One line in the live site's build log, printed once (Next.js loads this
  // file more than once). Short names and setting names only, never wording.
  if (
    phase === PHASE_PRODUCTION_BUILD &&
    env.VERCEL_ENV === "production" &&
    !env.FNDRYX_PLACEHOLDERS_LOGGED
  ) {
    env.FNDRYX_PLACEHOLDERS_LOGGED = "1";
    console.log(
      `placeholders hidden: ${hidden.join(", ") || "none"} | ` +
        (missing.length === 0
          ? "new founder sign-up: ON"
          : `new founder sign-up: OFF, missing ${missing.map((w) => w.setting).join(", ")}`) +
        // The founder page follows the sign-up (src/lib/founder-page-switch.ts).
        ` | founder page: ${on ? "PUBLISHED" : "NOT PUBLISHED"}`,
    );
  }

  return {
    ...nextConfig,
    // Test runs only: build into a separate folder.
    ...(env.FNDRYX_TEST_DIST_DIR ? { distDir: env.FNDRYX_TEST_DIST_DIR } : {}),
    env: {
      ...founderForm.values,
      // On or off for the whole new founder sign-up (read by the home page).
      FNDRYX_NEW_FOUNDER_SIGN_UP: on ? "on" : "off",
      FNDRYX_FOUNDER_CONFIRMATION: confirmationMode,
      // Read only by the e-mail route, never by the page.
      FNDRYX_FOUNDER_EMAIL_WORDING:
        confirmationMode === "final" ? confirmationWording : "",
      ...founderPage,
      // The founder page and every link to it (src/lib/founder-page-switch.ts).
      FNDRYX_FOUNDER_PAGE: on ? "on" : "off",
    },
  };
}
