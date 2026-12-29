import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { founderConfirmationMode } from "./src/lib/founder-confirmation";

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

// Placeholder wording must never reach the live site (see
// src/lib/founder-confirmation.ts). The founder confirmation's mode is decided
// here, once per build, and built into both the page and the e-mail route, so
// the two can never disagree. Vercel builds the live site with
// VERCEL_ENV=production.
export default function config(phase: string): NextConfig {
  const live = process.env.VERCEL_ENV === "production";
  const wording = (process.env.FOUNDER_CONFIRMATION_EMAIL_WORDING ?? "").trim();
  const mode = founderConfirmationMode({ live, wording });

  // One line for the launch check, printed once per build (Next.js loads this
  // file more than once). Short names only, never the wording.
  if (
    phase === PHASE_PRODUCTION_BUILD &&
    live &&
    !process.env.FNDRYX_PLACEHOLDERS_LOGGED
  ) {
    process.env.FNDRYX_PLACEHOLDERS_LOGGED = "1";
    const hidden = mode === "today" ? ["confirmation-email"] : [];
    console.log(`placeholders hidden: ${hidden.length ? hidden.join(", ") : "none"}`);
  }

  return {
    ...nextConfig,
    // Test runs only: build into a separate folder.
    ...(process.env.FNDRYX_TEST_DIST_DIR
      ? { distDir: process.env.FNDRYX_TEST_DIST_DIR }
      : {}),
    env: {
      FNDRYX_FOUNDER_CONFIRMATION: mode,
      // Read only by the e-mail route, never by the page.
      FNDRYX_FOUNDER_EMAIL_WORDING: mode === "final" ? wording : "",
    },
  };
}
