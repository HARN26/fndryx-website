import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { founderFormBuild } from "./src/lib/founder-form-settings";
import { founderConfirmationMode } from "./src/lib/founder-confirmation";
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

// Placeholder wording never reaches the live site. Read once per build and
// built into the page and the API route, so the two can never disagree:
//   - the founder form's wording settings (src/lib/founder-form-settings.ts);
//   - the founder confirmation's e-mail wording (src/lib/founder-confirmation.ts);
//   - the founder page's two wordings (src/lib/founder-placeholders.ts).
export default function config(phase: string): NextConfig {
  const preview =
    process.env.VERCEL_ENV === "preview" ||
    process.env.VERCEL_ENV === "development";
  const founderForm = founderFormBuild(process.env);
  const confirmationWording = (
    process.env.FOUNDER_CONFIRMATION_EMAIL_WORDING ?? ""
  ).trim();
  const confirmationMode = founderConfirmationMode({
    preview,
    wording: confirmationWording,
  });

  const founderPage: Record<string, string> = {};
  const founderPageHidden: string[] = [];
  for (const item of Object.values(FOUNDER_PLACEHOLDERS)) {
    const wording = (process.env[item.setting] ?? "").trim();
    const mode = placeholderMode({ preview, wording });
    if (mode === "hidden") founderPageHidden.push(item.name);
    founderPage[`${item.built}_MODE`] = mode;
    founderPage[`${item.built}_WORDING`] = mode === "final" ? wording : "";
  }

  const hidden = [
    ...founderForm.hidden,
    ...founderPageHidden,
    ...(confirmationMode === "today" ? ["confirmation-email"] : []),
  ];

  // One line in the live site's build log, printed once (Next.js loads this
  // file more than once): which wordings are not set yet, by short name only.
  if (
    phase === PHASE_PRODUCTION_BUILD &&
    process.env.VERCEL_ENV === "production" &&
    !process.env.FNDRYX_PLACEHOLDERS_LOGGED
  ) {
    process.env.FNDRYX_PLACEHOLDERS_LOGGED = "1";
    console.log(`placeholders hidden: ${hidden.join(", ") || "none"}`);
  }

  return {
    ...nextConfig,
    // Test runs only: build into a separate folder.
    ...(process.env.FNDRYX_TEST_DIST_DIR
      ? { distDir: process.env.FNDRYX_TEST_DIST_DIR }
      : {}),
    env: {
      ...founderForm.values,
      FNDRYX_FOUNDER_CONFIRMATION: confirmationMode,
      // Read only by the e-mail route, never by the page.
      FNDRYX_FOUNDER_EMAIL_WORDING:
        confirmationMode === "final" ? confirmationWording : "",
      ...founderPage,
    },
  };
}
