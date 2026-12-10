import Link from "next/link";
import FounderLinks from "@/components/FounderLinks";
import JoinForm from "@/components/JoinForm";
import LineItems from "./LineItems";

// The "For programs and regions" page (Dec 2026 launch design). The visible
// text is the approved copy, word for word. This page does not use the word
// "your": keep it that way.
//
// Wording rule (Dec 10, 2026): what a program gets is called "aggregate
// results" wherever a line names it, and plain "the results" where a line is
// about using them. Do not mix in "combined results". The one "combined" on
// the page is a plain verb ("combined across the five areas"), which is how
// the page explains the term.

const h2 =
  "font-display text-[clamp(1.75rem,7vw,2.125rem)] font-bold leading-[1.1] tracking-[-0.015em] text-steel-100";
const section = "wrap py-16 md:py-20";
const timing = "font-bold leading-[1.3] text-fire-500";

export function Hero() {
  return (
    <section>
      <div className={section}>
        <p className="section-label mb-3.5">For programs and regions</p>
        <h1 className="mb-6 max-w-[820px] font-display text-[clamp(2.125rem,9vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.02em] text-steel-100">
          An aggregate picture of where founders stand.
        </h1>
        <p className="mb-3.5 max-w-[660px] text-lg">
          Invite founders. Each one takes the same structured readiness
          assessment and receives their own founder report. Regions and
          programs get the aggregate results for the founder group they invite.
        </p>
        <p className="mb-8 max-w-[660px] text-base text-steel-200">
          For accelerators, universities, event organizers and economic
          development organizations.
        </p>
        <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
          <Link
            href="#talk"
            className="btn-primary w-full px-[22px] py-[13px] sm:w-auto"
          >
            Contact FNDRYx
          </Link>
          <Link href="#steps" className="lnk">
            See how it works
          </Link>
        </div>
        <p className={`mt-7 text-[22px] ${timing}`}>
          Now scheduling 2027 cohorts and events.
        </p>
      </div>
    </section>
  );
}

const JOB = [
  [
    "Every founder describes their company a different way.",
    "Every founder takes the same structured assessment.",
  ],
  [
    "Workshops and mentor time are planned before you know what the group needs.",
    "Aggregate results show where the group stands, so you can plan around it.",
  ],
  [
    "Founders fill in forms and get nothing back.",
    "Each founder gets a report built from their own answers: what to work on next, with a first step for each priority.",
  ],
  [
    "Breakout sessions are built on a guess about who is in the room.",
    "The results shape the breakout sessions before the event starts.",
  ],
  [
    "Each program in a region describes its founders in its own terms.",
    "Founders across the region take the same assessment, so you get one set of results for the region.",
  ],
];

const jobLabel = "text-xs font-bold tracking-[0.14em]";

// Five rows, "Today" beside "With FNDRYx". On phones each row stacks, "Today"
// above "With FNDRYx", each with its small label.
export function Job() {
  return (
    <section className="bg-steel-950">
      <div className={section}>
        <p className="section-label mb-3.5">The job</p>
        <h2 className={`${h2} max-w-[640px]`}>
          Most programs plan around founders they can&apos;t yet see clearly.
        </h2>
        <div className="mt-8 text-base">
          <div className="hidden grid-cols-2 gap-6 pb-[18px] md:grid">
            <div className={`${jobLabel} text-steel-400`}>TODAY</div>
            <div className={`${jobLabel} text-fire-500`}>WITH FNDRYX</div>
          </div>
          {JOB.map(([today, withFndryx], i) => (
            <div
              key={i}
              className={`grid gap-4 border-steel-800 py-[18px] md:grid-cols-2 md:gap-6 md:border-t ${i === 0 ? "" : "border-t"}`}
            >
              <div>
                <div className={`${jobLabel} mb-1.5 text-steel-400 md:hidden`}>
                  TODAY
                </div>
                {today}
              </div>
              <div className="text-steel-100">
                <div className={`${jobLabel} mb-1.5 text-fire-500 md:hidden`}>
                  WITH FNDRYX
                </div>
                {withFndryx}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WhatYouGet() {
  return (
    <section id="get">
      <div className={section}>
        <p className="section-label mb-3.5">What you get</p>
        <h2 className={h2}>Aggregate results you can plan from.</h2>
        <LineItems
          seq="p3"
          step={0.88}
          lineSeconds={0.82}
          xSeconds={2.7}
          columnsClass="lg:grid-cols-3"
          items={[
            {
              title: "Aggregate results for the group",
              body: "The answers of the founders in a cohort or at an event, combined across the five areas of the assessment.",
            },
            {
              title: "Programming that fits the group",
              body: "Use the results to shape breakout sessions, workshops and mentor time around what the group needs.",
            },
            {
              title: "A report for every founder",
              body: "Every founder who completes the assessment gets their own report, built from their own answers, with what to work on next.",
            },
          ]}
        />
      </div>
    </section>
  );
}

const WAYS = [
  {
    name: "Event Founder Track",
    who: "For event organizers and their sponsors",
    body: "Add a Founder Track to a summit or conference. Founders take the assessment before the event, the results shape the breakout sessions, and you get a readout afterwards. A sponsor can fund the track.",
  },
  {
    name: "Program license",
    who: "For accelerators, incubators and founder support organizations",
    body: "For the cohorts you run in a year. Each cohort gets the assessment, a report for every founder and aggregate results for you.",
  },
  {
    name: "Institution license",
    who: "For universities",
    body: "Supports university entrepreneurship programs and founder development. Founders across those programs take the same assessment, each one receives a founder report, and the university gets the aggregate results.",
  },
  {
    name: "Regional license",
    who: "For state and regional economic development organizations",
    body: "For a region. Founders come in through the programs and events you already support, and you get aggregate results for the whole region.",
  },
];

// Four rows: the offer's name and who it is for on the left, its description
// on the right (under the name on phones).
export function Ways() {
  return (
    <section id="ways" className="bg-steel-950">
      <div className={section}>
        <p className="section-label mb-3.5">Ways to work with us</p>
        <h2 className={h2}>Four ways to start, sized to what you run.</h2>
        <div className="mt-9 border-b border-steel-700">
          {WAYS.map((w) => (
            <div
              key={w.name}
              className="grid gap-3 border-t border-steel-700 py-7 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12"
            >
              <div>
                <h3 className="mb-2 font-display text-2xl font-bold text-steel-100">
                  {w.name}
                </h3>
                <div className="text-[15px] text-steel-400">{w.who}</div>
              </div>
              <p className="max-w-[560px] text-[17px] leading-[1.65] text-steel-200">
                {w.body}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-9">
          <Link
            href="#talk"
            className="btn-primary w-full px-[22px] py-[13px] sm:w-auto"
          >
            Contact FNDRYx
          </Link>
        </div>
      </div>
    </section>
  );
}

export function Steps() {
  return (
    <section id="steps">
      <div className={section}>
        <p className="section-label mb-3.5">How it works</p>
        <h2 className={h2}>Four steps for a cohort or an event.</h2>
        <LineItems
          seq="p1"
          step={0.86}
          lineSeconds={0.8}
          xSeconds={3.5}
          columnsClass="lg:grid-cols-4"
          items={[
            {
              title: "You invite",
              body: "Tell founders it is coming and send FNDRYx the founder list and dates. FNDRYx sends each founder a personal link.",
            },
            {
              title: "Founders assess",
              body: "Each founder takes the same structured assessment: financial reality, team execution, market validation, business model and funding strategy.",
            },
            {
              title: "Founders get reports",
              body: "Each report is built from the founder's own answers and says what to work on next.",
            },
            {
              title: "You get the picture",
              body: "Aggregate results for the cohort or event, ready to shape the programming.",
            },
          ]}
        />
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section id="talk" aria-labelledby="talk-heading" className="bg-steel-950">
      <div className="wrap flex flex-col gap-10 py-16 md:py-20 lg:flex-row lg:gap-14">
        <div className="min-w-0 lg:flex-[1_1_360px]">
          <h2 id="talk-heading" className={h2}>
            Contact FNDRYx.
          </h2>
          <p className="mt-5 max-w-[420px]">
            Tell us about the program, event or region you run. Patrick or
            Kevin will reply.
          </p>
          <p className={`mt-4 text-xl ${timing}`}>
            Now scheduling 2027 cohorts and events.
          </p>
          <FounderLinks />
        </div>
        <div className="min-w-0 lg:flex-[1_1_440px]">
          <JoinForm source="programs" />
        </div>
      </div>
    </section>
  );
}
