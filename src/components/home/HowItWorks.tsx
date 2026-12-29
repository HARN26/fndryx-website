import type { CSSProperties } from "react";
import { FOUNDER_PAGE_ON } from "@/lib/founder-page-switch";
import { t } from "@/lib/motion";
import Link from "next/link";

// How it works and Who it's for, as one section (Dec 2026 launch design).
//
// Desktop: three steps on one line; the line wraps down the right edge, turns
// back to the middle, runs down through the vertical FNDRY mark to the x,
// then splits to three cards.
//
// Phones: one line down the left edge with the three steps on it; the line
// turns to the middle for the mark, then turns back to the left edge and runs
// down past three stops, one per card. No three-way fork.
//
// Sequences: p1 the steps, p4 the turn, p5 the mark and the x, p2 the cards.
//
// One x at a time: in the steps, the x runs along the line for 2.66s and is
// handed to the next stretch at exactly 2.66s (see "joint" in globals.css).
// If you change one time, change the ones after it, and the totals in
// src/app/page.tsx.
const STEPS = [
  {
    n: "01",
    title: "Assess",
    body: "A structured readiness assessment covering financial reality, team execution, market validation, business model and funding strategy.",
  },
  {
    n: "02",
    title: "Report",
    body: "A report built from your own answers: what to work on next, with a first step for each priority.",
  },
  {
    n: "03",
    title: "Check in",
    body: "With your consent, a short check-in every 21 days. You can stop at any time.",
  },
];

const CARDS = [
  {
    label: "YOUR OWN REPORT",
    title: "Founders",
    body: "Your own report and, with consent, a record you build over time.",
    // The founder page when it is published; today's form when not.
    link: FOUNDER_PAGE_ON
      ? { href: "/founders", text: "See how it works for founders" }
      : { href: "#join", text: "Join the founder list", role: "founder" },
  },
  {
    label: "AGGREGATE",
    title: "Programs and regions",
    body: "Accelerators, universities, event organizers and economic development organizations. See where your founders stand, as a group.",
    link: { href: "/programs", text: "See how it works for programs" },
  },
  {
    label: "LAUNCHING IN 2027",
    title: "Investors",
    body: "FNDRYx is not open to investors yet. Leave your details and we will be in touch.",
    link: { href: "#join", text: "Stay in touch", role: "capital_provider" },
  },
];

const h3 = "mb-2 font-display text-[19px] font-bold text-steel-100";

export default function HowItWorks() {
  return (
    <section id="how">
      <div className="wrap pb-16 md:pb-[88px]">
        {/* Heading, with the x coming down the left edge from the Problem section */}
        <div className="relative pb-[22px] pl-14 pt-14 lg:pt-20">
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-[19px] top-0 w-0.5"
          >
            <span
              className="mx-x mx-x-lg mx-ky mx-w-head mx-j0 a3 left-1/2"
              style={{ "--d": t(0.55) } as CSSProperties}
            >
              x
            </span>
          </div>
          <p className="section-label mb-3.5">How it works</p>
          <h2 className="font-display text-[clamp(1.75rem,7vw,2.125rem)] font-bold leading-[1.1] tracking-[-0.015em] text-steel-100">
            Three steps, then a record.
          </h2>
        </div>

        <div className="relative">
          <div
            data-seq="p1"
            className="relative grid lg:grid-cols-3"
          >
            {/* The x: across the line on desktop, down it on phones */}
            <span
              aria-hidden="true"
              className="mx-x mx-kx mx-j1 a1 top-5 hidden lg:block"
              style={
                {
                  "--a": "20px",
                  "--b": "calc(100% - 1px)",
                  "--d": t(2.66),
                } as CSSProperties
              }
            >
              x
            </span>
            <div
              aria-hidden="true"
              className="absolute bottom-0 left-[19px] top-5 w-0.5 lg:hidden"
            >
              <span
                className="mx-x mx-ky mx-j1 a1 left-1/2"
                style={{ "--d": t(2.66) } as CSSProperties}
              >
                x
              </span>
            </div>

            {STEPS.map((s, i) => (
              <div key={s.n} className="flex gap-4 lg:block">
                <div className="flex flex-col items-center lg:flex-row">
                  <div
                    className="mx-nb a1"
                    style={{ transitionDelay: t(i * 0.8) }}
                  >
                    {s.n}
                  </div>
                  <div
                    aria-hidden="true"
                    className="mx-t mx-r a1 w-0.5 flex-1 lg:h-0.5 lg:w-auto"
                  >
                    <i
                      style={{ transitionDelay: t(i * 0.8 + 0.1) }}
                    />
                  </div>
                </div>
                <div className="min-w-0 pb-8 pt-1.5 lg:pb-0 lg:pr-8 lg:pt-[18px]">
                  <h3 className={h3}>{s.title}</h3>
                  <p className="text-base">{s.body}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="relative pl-14 lg:pl-0">
            <p className="pb-9 text-[15px] text-steel-200 lg:mt-7 lg:max-w-[80%]">
              Founders at the first run told us the assessment took about 10
              minutes.
            </p>
            {/* Phones: the left line carries on past this sentence */}
            <div
              aria-hidden="true"
              className="mx-t mx-v a1 absolute bottom-0 left-[19px] top-0 w-0.5 lg:hidden"
            >
              <i style={{ transitionDuration: t(0.5), transitionDelay: t(2.66) }} />
              <span
                className="mx-x mx-ky mx-j0 a1 left-1/2"
                style={{ "--d": t(0.5), "--w": t(2.66) } as CSSProperties}
              >
                x
              </span>
            </div>
          </div>

          {/* Desktop: the line wraps down the right edge */}
          <div
            aria-hidden="true"
            className="mx-t mx-v a1 absolute bottom-0 right-0 top-5 hidden w-0.5 lg:block"
          >
            <i style={{ transitionDuration: t(0.5), transitionDelay: t(2.66) }} />
            <span
              className="mx-x mx-ky mx-j0 a1 left-1/2"
              style={{ "--d": t(0.5), "--w": t(2.66) } as CSSProperties}
            >
              x
            </span>
          </div>
        </div>

        {/* The turn: back to the middle (from the right on desktop, from the left on phones) */}
        <div
          data-seq="p4"
          aria-hidden="true"
          className="mx-t a4 ml-[19px] mr-[50%] h-0.5 lg:ml-[50%] lg:mr-0"
        >
          <i
            className="origin-left lg:origin-right"
            style={{ transitionDuration: t(0.5) }}
          />
          <span
            className="mx-x mx-kx a4 top-px lg:hidden"
            style={
              { "--a": "0%", "--b": "100%", "--d": t(0.55) } as CSSProperties
            }
          >
            x
          </span>
          <span
            className="mx-x mx-kx a4 top-px hidden lg:block"
            style={
              { "--a": "100%", "--b": "0%", "--d": t(0.55) } as CSSProperties
            }
          >
            x
          </span>
        </div>

        <div id="who">
          <div className="relative">
            <div className="relative lg:static">
              {/* Phones: the line runs down behind the two headings */}
              <div
                aria-hidden="true"
                className="mx-t mx-v a4 absolute bottom-0 left-1/2 top-0 -ml-px w-0.5 lg:hidden"
              >
                <i style={{ transitionDuration: t(0.45), transitionDelay: t(0.5) }} />
              </div>
              <div className="relative z-[1] mx-auto w-fit max-w-full pt-9 text-center lg:absolute lg:left-0 lg:right-[calc(50%+70px)] lg:top-0 lg:flex lg:h-[352px] lg:w-auto lg:items-center lg:justify-center lg:pt-0">
                <p className="bg-steel-900 px-3 py-2 text-[22px] font-bold uppercase leading-[1.2] tracking-[0.16em] text-fire-600 lg:bg-transparent lg:p-0 lg:text-[26px]">
                  Who it&apos;s for
                </p>
              </div>
              <div className="relative z-[1] mx-auto w-fit max-w-full pb-7 text-center lg:absolute lg:left-[calc(50%+70px)] lg:right-0 lg:top-0 lg:flex lg:h-[352px] lg:w-auto lg:items-center lg:justify-center lg:pb-0">
                <h2 className="bg-steel-900 px-3 pb-3 pt-1 font-display text-[clamp(1.75rem,7vw,2.125rem)] font-bold leading-[1.1] tracking-[-0.015em] text-steel-100 lg:bg-transparent lg:p-0">
                  One record,
                  <br />
                  three audiences.
                </h2>
              </div>
            </div>

            <div
              data-seq="p5"
              role="img"
              aria-label="FNDRYx"
              className="relative mx-auto h-[352px] w-[120px]"
            >
              <div className="mx-t mx-v a5 absolute bottom-[76px] left-[59px] top-0 w-0.5">
                <i
                  style={{ transitionDuration: t(1.6), transitionDelay: t(0.05) }}
                />
              </div>
              <div className="relative z-[1] flex flex-col items-center gap-3 pt-3">
                {["F", "N", "D", "R", "Y"].map((c, i) => (
                  <div
                    key={c}
                    className="mx-lt a5"
                    style={{
                      transitionDelay: [t(0.24), t(0.54), t(0.85), t(1.16), t(1.46)][i],
                    }}
                  >
                    {c}
                  </div>
                ))}
              </div>
              <svg
                className="mx-bx a5 absolute bottom-0 left-5 z-[2] overflow-visible"
                aria-hidden="true"
                width="80"
                height="80"
                viewBox="0 0 80 80"
              >
                <text
                  x="42"
                  y="61"
                  textAnchor="middle"
                  fontFamily="var(--font-serif), serif"
                  fontStyle="italic"
                  fontSize="100"
                >
                  x
                </text>
              </svg>
              <div className="absolute bottom-[76px] left-[59px] top-0 z-[3] w-0.5">
                <span
                  className="mx-x mx-ky a5 left-1/2"
                  style={{ "--d": t(1.75), "--w": t(0.00) } as CSSProperties}
                >
                  x
                </span>
              </div>
            </div>
          </div>

          {/* From the mark down to the cards */}
          <div
            aria-hidden="true"
            className="mx-t mx-v a2 mx-auto -mt-1.5 h-[46px] w-0.5"
          >
            <i style={{ transitionDuration: t(0.2) }} />
          </div>
          <div
            data-seq="p2"
            aria-hidden="true"
            className="mx-t a2 ml-[19px] mr-[50%] h-0.5 lg:mx-[16.667%]"
          >
            <i
              className="origin-right lg:origin-center"
              style={{ transitionDuration: t(0.6), transitionDelay: t(0.2) }}
            />
          </div>
          <div aria-hidden="true" className="hidden grid-cols-3 lg:grid">
            {[t(0.8), t(0.3), t(0.8)].map((d, i) => (
              <div key={i} className="flex justify-center">
                <div className="mx-t mx-v a2 h-7 w-0.5">
                  <i style={{ transitionDuration: t(0.3), transitionDelay: d }} />
                </div>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-3">
            {CARDS.map((c, i) => (
              <div key={c.title} className="flex gap-4 lg:block lg:px-4">
                {/* Phones: a stop on the left line for each card */}
                <div
                  aria-hidden="true"
                  className="flex w-10 flex-none flex-col items-center lg:hidden"
                >
                  <div
                    className="mx-t mx-v a2 h-3.5 w-0.5"
                  >
                    <i
                      style={{
                        transitionDuration: t(0.15),
                        transitionDelay: t(0.8 + i * 0.5),
                      }}
                    />
                  </div>
                  <div
                    className="mx-nd a2"
                    style={{ transitionDelay: t(0.95 + i * 0.5) }}
                  />
                  {i < CARDS.length - 1 && (
                    <div className="mx-t mx-v a2 w-0.5 flex-1">
                      <i
                        style={{
                          transitionDuration: t(0.35),
                          transitionDelay: t(0.95 + i * 0.5),
                        }}
                      />
                    </div>
                  )}
                </div>
                <div className="min-w-0 pb-9 lg:pb-0">
                  <div
                    className="mx-f a2 mb-3.5 mt-2.5 text-[11px] font-bold tracking-[0.12em] text-fire-500 lg:text-center"
                    style={{ transitionDelay: t(1.1) }}
                  >
                    {c.label}
                  </div>
                  <div
                    aria-hidden="true"
                    className="mx-t a2 hidden h-0.5 lg:block"
                  >
                    <i
                      style={{ transitionDuration: t(0.4), transitionDelay: t(1.1) }}
                    />
                  </div>
                  <h3 className={`${h3} lg:mt-5`}>{c.title}</h3>
                  <p className="mb-4 text-base">{c.body}</p>
                  <Link
                    href={c.link.href}
                    data-role={c.link.role}
                    className="lnk"
                  >
                    {c.link.text}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
