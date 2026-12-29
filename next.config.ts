import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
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

// Placeholder wording must never reach the live site (see
// src/lib/founder-placeholders.ts). Each placeholder's mode is decided here,
// once per build, and built into the page. Vercel builds the live site with
// VERCEL_ENV=production.
export default function config(phase: string): NextConfig {
  const live = process.env.VERCEL_ENV === "production";
  const env: Record<string, string> = {};
  const hidden: string[] = [];
  for (const item of Object.values(FOUNDER_PLACEHOLDERS)) {
    const wording = (process.env[item.setting] ?? "").trim();
    const mode = placeholderMode({ live, wording });
    if (mode === "hidden") hidden.push(item.name);
    env[`${item.built}_MODE`] = mode;
    env[`${item.built}_WORDING`] = mode === "final" ? wording : "";
  }

  // One line for the launch check, printed once per build (Next.js loads this
  // file more than once). Short names only, never the wording.
  if (
    phase === PHASE_PRODUCTION_BUILD &&
    live &&
    !process.env.FNDRYX_PLACEHOLDERS_LOGGED
  ) {
    process.env.FNDRYX_PLACEHOLDERS_LOGGED = "1";
    console.log(
      `placeholders hidden: ${hidden.length ? hidden.join(", ") : "none"}`,
    );
  }

  return {
    ...nextConfig,
    // Test runs only: build into a separate folder.
    ...(process.env.FNDRYX_TEST_DIST_DIR
      ? { distDir: process.env.FNDRYX_TEST_DIST_DIR }
      : {}),
    env,
  };
}
