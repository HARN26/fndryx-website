import type { CSSProperties } from "react";
import { t } from "@/lib/motion";

// The problem (Dec 2026 launch design): an empty record beside a record that
// fills in, row by row. Side by side from 1024px; stacked on phones, empty
// record first. Sequence p3. The x is the only thing that travels here: down
// between the panels, then on toward How it works.
//
// The x's path is made of stretches, each its own element. Each stretch
// starts (--w) exactly when the one before ends (its --w plus its --d), so
// there is one x on screen at a time. Desktop: 0.30s down between the panels
// (3.64s), 3.94s along the bottom (1s), 4.94s down the left edge (0.25s),
// 5.19s on into How it works (0.55s), done at 5.74s. If you change one time,
// change the ones after it, and the totals in src/app/page.tsx.
const ROWS = [
  "First assessment",
  "Check-in · day 21",
  "Check-in · day 42",
  "Check-in · day 63",
  "Check-in · day 84",
  "Check-in · day 105",
];
const ROW_DELAYS = [t(1.16), t(1.45), t(1.74), t(2.04), t(2.33), t(2.62)];

const kicker =
  "flex flex-wrap items-baseline justify-between gap-x-3 text-[11px] font-bold leading-[18px] tracking-[0.16em]";

function LogoLetters({ lit }: { lit: boolean }) {
  return (
    <>
      <span>F</span>
      <span>N</span>
      <span>D</span>
      <span>R</span>
      <span>Y</span>
      <span
        className="ml-1.5 font-serif text-[42px] font-normal italic leading-none"
        style={{
          WebkitTextStroke: "2.5px #c2410c",
          paintOrder: "stroke fill",
          color: lit ? "#c2410c" : "#0f172a",
          textShadow: lit ? "0 0 12px #ea580c" : undefined,
        }}
      >
        x
      </span>
    </>
  );
}

export default function Problem() {
  return (
    <section id="problem" className="border-t border-steel-800 bg-steel-950">
      <div className="wrap pt-16 md:pt-[88px]">
        <p className="section-label mb-3.5">The problem</p>
        <h2 className="max-w-[620px] font-display text-[clamp(1.75rem,7vw,2.125rem)] font-bold leading-[1.1] tracking-[-0.015em] text-steel-100">
          Early-stage capital decides on a record that doesn&apos;t exist.
        </h2>
        <p className="mb-6 mt-5 max-w-[600px]">
          Data providers pick up a company once there is something to see: a
          round, a filing, a hire. A pre-seed founder has almost none of that.
          Investors fall back on who they know, and founders outside those
          networks get missed.
        </p>

        <div data-seq="p3" data-seq-at="lg" className="relative lg:pb-10">
          <div className="flex flex-col lg:flex-row lg:items-stretch">
            {/* Empty record */}
            <div className="flex flex-col rounded-xl border border-dashed border-steel-700 px-5 py-6 lg:flex-[0_0_32%] lg:px-7">
              <div className={kicker}>
                <span className="text-steel-400">A PRE-SEED FOUNDER TODAY</span>
              </div>
              <div className="mt-2.5 font-display text-2xl font-bold leading-9 text-steel-300">
                No record over time
              </div>
              <div
                aria-hidden="true"
                className="relative mb-2 mt-5 flex h-3.5 items-center"
              >
                <span className="h-3.5 w-3.5 flex-none rounded-[3px] border-[1.5px] border-steel-600" />
                <div
                  className="h-0.5 flex-1"
                  style={{
                    background:
                      "repeating-linear-gradient(90deg,#475569 0 6px,transparent 6px 12px)",
                  }}
                />
              </div>
              <div className="mb-3.5 text-xs leading-[19px] text-steel-400">
                Nothing to show until a round, a filing or a hire
              </div>
              <div aria-hidden="true" className="flex flex-1 flex-col">
                {ROWS.map((r) => (
                  <div
                    key={r}
                    className="flex min-h-[38px] flex-1 items-center gap-3 border-t border-steel-800 py-2"
                  >
                    <span className="mx-0.5 h-2.5 w-2.5 flex-none rounded-full border-[1.5px] border-steel-600" />
                    <span className="h-1.5 flex-1 rounded-[3px] border border-dashed border-steel-700" />
                  </div>
                ))}
              </div>
            </div>

            {/* Gap between the panels. On phones the x drops through it. */}
            <div
              aria-hidden="true"
              className="relative h-12 lg:h-auto lg:flex-[0_0_56px]"
            >
              <div className="absolute bottom-0 left-[19px] top-0 w-0.5 lg:hidden">
                <span
                  className="mx-x mx-x-lg mx-ky a3 left-1/2"
                  style={{ "--d": t(0.6), "--w": t(0.1) } as CSSProperties}
                >
                  x
                </span>
              </div>
            </div>

            {/* Filled record */}
            <div
              role="group"
              aria-label="Illustration of one founder's record: a first assessment, then a check-in every 21 days, added one after another."
              data-seq="p3"
              data-seq-at="sm"
              className="min-w-0 rounded-xl border border-steel-600 bg-steel-900 px-5 py-6 shadow-[0_0_0_1px_rgba(148,163,184,.12),0_24px_60px_-24px_rgba(148,163,184,.45)] lg:flex-1 lg:px-7"
            >
              <div className={kicker}>
                <span className="text-fire-500">
                  THE SAME FOUNDER, WITH FNDRYX
                </span>
                <span className="text-xs font-normal tracking-[0.04em] text-steel-400">
                  Illustration
                </span>
              </div>
              <div className="mt-2.5 font-display text-2xl font-bold leading-9 text-steel-100">
                One founder&apos;s record
              </div>
              <div className="mb-2 mt-5 flex h-3.5 items-center">
                <div
                  className="mx-f a3 h-3.5 w-3.5 flex-none rounded-[3px] bg-steel-400 shadow-[0_0_10px_rgba(148,163,184,.7)]"
                  style={{ transitionDelay: t(0.76) }}
                />
                <span className="ml-3 text-xs text-steel-400">Day 0</span>
              </div>
              <div className="mb-3.5 pl-[26px] text-xs leading-[19px] text-steel-400">
                Every 21 days, with consent
              </div>
              {ROWS.map((r, i) => (
                <div
                  key={r}
                  className="mx-f a3 flex items-center gap-3.5 border-t border-steel-800 py-3.5"
                  style={{
                    transitionDuration: t(0.25),
                    transitionDelay: ROW_DELAYS[i],
                  }}
                >
                  <span className="mx-0.5 h-2.5 w-2.5 flex-none rounded-full bg-steel-400 shadow-[0_0_8px_rgba(148,163,184,.7)]" />
                  <span className="w-[150px] flex-none text-[15px] leading-6 text-steel-100 sm:w-[170px]">
                    {r}
                  </span>
                  <span
                    className="h-1.5 flex-1 rounded-[3px] shadow-[0_0_12px_rgba(148,163,184,.3)]"
                    style={{
                      background:
                        "linear-gradient(90deg,rgba(148,163,184,.85),rgba(148,163,184,.12))",
                    }}
                  />
                </div>
              ))}
              <div
                role="img"
                aria-label="FNDRYx"
                className="flex justify-center border-t border-steel-800 pt-[26px]"
              >
                <div className="relative">
                  <div
                    aria-hidden="true"
                    className="flex items-baseline gap-2.5 font-display text-[28px] font-extrabold leading-none text-steel-700"
                  >
                    <LogoLetters lit={false} />
                  </div>
                  <div
                    aria-hidden="true"
                    className="mx-lgf a3 absolute inset-0 flex items-baseline gap-2.5 font-display text-[28px] font-extrabold leading-none text-steel-100"
                  >
                    <LogoLetters lit />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Desktop path of the x: down between the panels, then left along the bottom. */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-[calc(32%+27px)] top-[30px] hidden w-0.5 lg:block"
          >
            <span
              className="mx-x mx-x-lg mx-ky mx-j1 a3 left-1/2"
              style={{ "--d": t(3.64), "--w": t(0.30) } as CSSProperties}
            >
              x
            </span>
          </div>
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-[19px] right-[calc(68%-29px)] hidden h-0.5 lg:block"
          >
            <span
              className="mx-x mx-x-lg mx-kx mx-j0 mx-j1 a3 top-px"
              style={
                {
                  "--a": "100%",
                  "--b": "0%",
                  "--d": t(1),
                  "--w": t(3.94),
                } as CSSProperties
              }
            >
              x
            </span>
          </div>
        </div>

        {/* The x drops down the left edge toward How it works. */}
        <div aria-hidden="true" className="relative h-10 lg:h-14">
          <div className="absolute bottom-0 left-[19px] top-0 w-0.5">
            <span
              className="mx-x mx-x-lg mx-ky mx-w-drop mx-j1 a3 left-1/2"
              style={{ "--d": t(0.25) } as CSSProperties}
            >
              x
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
