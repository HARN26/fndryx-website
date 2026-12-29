import Link from "next/link";
import FounderLinks from "@/components/FounderLinks";
import { FOUNDER_PAGE_ON } from "@/lib/founder-page-switch";
import JoinForm from "@/components/JoinForm";

// Get on the list (Dec 2026 launch design): the text and the two founder
// links, with the form beside them (below them on phones). It follows the new
// founder sign-up (src/lib/founder-page-switch.ts, the same switch as the
// founder page): while it is off, everything here reads exactly as today; once
// it is on, the text loses its founder sentences, a "For founders" button
// leads to /founders, and the form is for programs and investors only.
export default function Join() {
  return (
    <section id="join" aria-labelledby="join-heading" className="relative">
      {/* Old links point at #founder-forge; keep the anchor so they still land here. */}
      <span id="founder-forge" aria-hidden="true" className="absolute top-0" />
      <div className="wrap flex flex-col gap-10 py-16 md:py-[88px] lg:flex-row lg:gap-14">
        <div className="min-w-0 lg:flex-[1_1_360px]">
          <h2
            id="join-heading"
            className="font-display text-[clamp(1.75rem,7vw,2.125rem)] font-bold leading-[1.1] tracking-[-0.015em] text-steel-100"
          >
            Get on the list.
          </h2>
          {FOUNDER_PAGE_ON ? (
            <>
              <p className="mt-5 max-w-[420px]">
                Tell us who you are. Programs and investors hear from Patrick or
                Kevin.
              </p>
              <Link
                href="/founders"
                className="btn-primary mt-6 w-full px-[22px] py-[13px] sm:w-auto"
              >
                For founders
              </Link>
            </>
          ) : (
            // Today's text, exactly, while the new sign-up is off.
            <p className="mt-5 max-w-[420px]">
              FNDRYx opens through partner programs and events. Tell us who you
              are. Founders hear from us when a partner program or event opens.
              Programs and investors hear from Patrick or Kevin.
            </p>
          )}
          <FounderLinks />
        </div>
        <div className="min-w-0 lg:flex-[1_1_440px]">
          <JoinForm source="home" />
        </div>
      </div>
    </section>
  );
}
