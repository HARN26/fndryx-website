import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { founderFormBuild } from "./src/lib/founder-form-settings";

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

// The founder form's wording settings are read once per build and built into
// both the form and its API route (src/lib/founder-form-settings.ts).
export default function config(phase: string): NextConfig {
  const founderForm = founderFormBuild(process.env);

  // One line in the live site's build log, printed once (Next.js loads this
  // file more than once): which wordings are not set yet, by short name only.
  if (
    phase === PHASE_PRODUCTION_BUILD &&
    process.env.VERCEL_ENV === "production" &&
    !process.env.FNDRYX_PLACEHOLDERS_LOGGED
  ) {
    process.env.FNDRYX_PLACEHOLDERS_LOGGED = "1";
    console.log(
      `placeholders hidden: ${founderForm.hidden.join(", ") || "none"}`,
    );
  }

  return { ...nextConfig, env: founderForm.values };
}
