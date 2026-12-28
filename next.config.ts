import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { FOUNDER_EMAIL_IS_PLACEHOLDER } from "./src/lib/founder-confirmation";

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

// Placeholder wording must never reach the live site. Vercel builds the live
// site with VERCEL_ENV=production; previews, CI and local builds go ahead.
export default function config(phase: string): NextConfig {
  if (
    phase === PHASE_PRODUCTION_BUILD &&
    process.env.VERCEL_ENV === "production" &&
    FOUNDER_EMAIL_IS_PLACEHOLDER
  ) {
    throw new Error(
      "Live-site build stopped: the founder confirmation e-mail still has placeholder wording. " +
        "Put the final wording in src/lib/founder-confirmation.ts and set FOUNDER_EMAIL_IS_PLACEHOLDER to false.",
    );
  }
  return nextConfig;
}
