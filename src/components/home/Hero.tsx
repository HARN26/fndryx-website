import Link from "next/link";
import { FOUNDER_PAGE_ON } from "@/lib/founder-page-switch";
import { t } from "@/lib/motion";
import { MAP_OUTLINE } from "./map-outline";

// Hero (Dec 2026 launch design): the tagline, one button, three audience
// chips (the never-pay line under them was removed Dec 10), and the muted US map with the outlined group of states, the pulsing
// rings and the x at its center. On phones the map sits under the text.
const chipClass =
  "rounded-[20px] border border-steel-600 px-4 py-[9px] font-medium text-steel-200 transition-colors hover:border-steel-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-steel-100";

export default function Hero() {
  return (
    <section id="top">
      <div className="wrap flex flex-col gap-10 py-12 md:py-[72px] lg:flex-row lg:items-center lg:gap-12">
        <div className="min-w-0 lg:flex-[1_1_480px]">
          <h1 className="mb-6 font-display text-[clamp(2.25rem,9.5vw,3.5rem)] font-bold leading-[1.04] tracking-[-0.02em] text-steel-100">
            The data layer of the startup ecosystem.
          </h1>
          <p className="mb-7 max-w-[520px] text-lg">
            Founders take a structured readiness assessment and get a report
            built from their own answers. A short check-in every 21 days
            builds a record that only time can create.
          </p>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
            {/* The founder page when it is published; today's form when not
                (src/lib/founder-page-switch.ts). */}
            <Link
              href={FOUNDER_PAGE_ON ? "/founders" : "#join"}
              className="btn-primary w-full px-[22px] py-[13px] sm:w-auto"
            >
              {FOUNDER_PAGE_ON ? "For founders" : "Join the founder list"}
            </Link>
            <Link href="#how" className="lnk">
              See how it works
            </Link>
          </div>
          <div className="mt-[26px] flex flex-wrap items-center gap-2.5 text-sm">
            <span className="mr-1.5 w-full text-[11px] font-bold tracking-[0.16em] text-steel-400 min-[420px]:w-auto">
              WHO ARE YOU?
            </span>
            <Link
              href={FOUNDER_PAGE_ON ? "/founders" : "#join"}
              data-role={FOUNDER_PAGE_ON ? undefined : "founder"}
              className={chipClass}
            >
              Founder
            </Link>
            <Link href="/programs" className={chipClass}>
              Program or region
            </Link>
            <Link
              href="#join"
              data-role="capital_provider"
              className={chipClass}
            >
              Investor
            </Link>
          </div>
        </div>

        <div className="min-w-0 lg:flex-[1_1_420px]">
          <div
            role="img"
            aria-label="Map of the lower 48 US states. A group of states is outlined, with the FNDRYx x at its center."
            className="relative"
          >
            {/* Plain <img>: a static SVG, nothing for the image optimizer to do. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/home/us-map-states.svg"
              alt=""
              width={920}
              height={580}
              decoding="async"
              className="block h-auto w-full"
            />
            <svg
              className="mx-ol absolute left-0 top-0 h-full w-full overflow-visible"
              aria-hidden="true"
              viewBox="0 0 920 580"
            >
              <path
                d={MAP_OUTLINE}
                fill="none"
                stroke="#94a3b8"
                strokeLinejoin="round"
              />
            </svg>
            <span className="mx-ring" style={{ left: "57.7%", top: "50.5%" }} />
            <span
              className="mx-ring"
              style={{ left: "57.7%", top: "50.5%", animationDelay: "1.2s" }}
            />
            <span
              className="mx-f a0 absolute font-serif text-[68px] italic leading-none text-fire-600 [text-shadow:0_0_22px_var(--color-fire-500)] sm:text-[96px]"
              style={{
                left: "57.7%",
                top: "50.5%",
                transform: "translate(-46%,-58%)",
                transitionDuration: t(0.8),
              }}
            >
              x
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
