import Link from "next/link";
import JoinForm from "@/components/JoinForm";
import LineItems from "@/components/programs/LineItems";
import { builtPlaceholder } from "@/lib/founder-placeholders";

// The "For founders" page. The visible text is the approved copy, word for
// word: change it only from the approved copy. The headings are the copy's
// section names. Movement is in How it works only (the travelling x), and the
// one switch in src/lib/motion.ts turns it off.
//
// Phones: one column, every section full width, nothing to tap open.

const h2 =
  "font-display text-[clamp(1.75rem,7vw,2.125rem)] font-bold leading-[1.1] tracking-[-0.015em] text-steel-100";
const section = "wrap py-16 md:py-20";

// Two items wait for their final wording (src/lib/founder-placeholders.ts).
// Live site: left off the page. Previews: the drafted text below, marked as
// a placeholder. Final wording set: that wording, on both.
const ELIGIBILITY = builtPlaceholder(
  process.env.FNDRYX_FOUNDERS_ELIGIBILITY_MODE,
  process.env.FNDRYX_FOUNDERS_ELIGIBILITY_WORDING,
);
const WHO_SEES = builtPlaceholder(
  process.env.FNDRYX_FOUNDERS_WHO_SEES_MODE,
  process.env.FNDRYX_FOUNDERS_WHO_SEES_WORDING,
);
const ELIGIBILITY_DRAFT =
  "For early-stage founders in the United States, 18 or over.";
const WHO_SEES_DRAFT =
  "Your report goes to you. FNDRYx may review a report before it is released, and the FNDRYx team reads yours after that only if you choose to share your record. Programs, event hosts and partners receive aggregate results, never your report.";
const PLACEHOLDER_NOTE =
  "[Placeholder: preview only. Hidden on the live site until the final wording is set.]";

function PlaceholderNote() {
  return (
    <span className="mt-1 block text-xs text-steel-400">
      {PLACEHOLDER_NOTE}
    </span>
  );
}

export function Hero() {
  return (
    <section>
      <div className={section}>
        <p className="mb-4 max-w-[660px] text-[17px] font-bold leading-[1.4] text-fire-500">
          What is your biggest challenge right now, and what is in your way?
        </p>
        <h1 className="mb-6 max-w-[820px] font-display text-[clamp(2.125rem,9vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.02em] text-steel-100">
          Know where you stand. Know what to work on next.
        </h1>
        <p className="mb-8 max-w-[660px] text-lg">
          Take the FNDRYx assessment in about 10 minutes and get your own
          report: what is in place, what to work on next, and a first step for
          each.
        </p>
        <Link
          href="#sign-up"
          className="btn-primary w-full px-[22px] py-[13px] sm:w-auto"
        >
          Sign up
        </Link>
        <p className="mt-5 max-w-[660px] text-base text-steel-200">
          There is no charge to founders for the assessment, the report or
          check-ins.
        </p>
        {ELIGIBILITY.mode !== "hidden" && (
          <p className="mt-2 max-w-[660px] text-sm text-steel-400">
            {ELIGIBILITY.mode === "final"
              ? ELIGIBILITY.wording
              : ELIGIBILITY_DRAFT}
            {ELIGIBILITY.mode === "placeholder" && <PlaceholderNote />}
          </p>
        )}
      </div>
    </section>
  );
}

const CARDS = [
  {
    title: "Your report",
    body: "What is in place, what to work on next, and a first step for each. It is a report, not a rating.",
  },
  {
    title: "A check-in every 21 days",
    body: "About 5 minutes. It shows what moved since last time and what to work on next. You can stop at any time.",
  },
  {
    title: "A record that is yours",
    body: "Your report and every check-in, kept in one place over time.",
  },
];

// Three cards: stacked on phones, side by side from 1024px.
export function WhatYouGet() {
  return (
    <section id="get" className="bg-steel-950">
      <div className={section}>
        <h2 className={h2}>What you get</h2>
        <div className="mt-9 grid gap-4 lg:grid-cols-3 lg:gap-6">
          {CARDS.map((c) => (
            <div
              key={c.title}
              className="rounded-xl border border-steel-800 bg-[#131c31] p-6"
            >
              <h3 className="mb-2 font-display text-[19px] font-bold text-steel-100">
                {c.title}
              </h3>
              <p className="text-base">{c.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Four steps on the Programs page's line, with a dot for each and no numbers.
// The x travels along it once (sequence p1). On phones the line runs down
// the left.
export function Steps() {
  return (
    <section id="how">
      <div className={section}>
        <h2 className={h2}>How it works</h2>
        <LineItems
          seq="p1"
          step={0.86}
          lineSeconds={0.8}
          xSeconds={3.5}
          columnsClass="lg:grid-cols-4"
          items={[
            {
              title: "Sign up",
              body: "Tell us who you are and where you are building.",
            },
            {
              title: "Get your invitation",
              body: "We e-mail you a personal code within a day.",
            },
            {
              title: "Take the assessment",
              body: "About 10 minutes.",
            },
            {
              title: "Get your report, then check in",
              body: "Your report comes first. A short check-in follows every 21 days.",
            },
          ]}
        />
      </div>
    </section>
  );
}

export function RunBefore() {
  return (
    <section className="bg-steel-950">
      <div className={section}>
        <h2 className={h2}>It has run before</h2>
        <p className="mt-5 max-w-[660px] text-lg">
          In December 2026, 58 founders completed the FNDRYx assessment for the
          Midwest House Summit in Grand Rapids.
        </p>
      </div>
    </section>
  );
}

// Shown only when the ticket link is set and sales-closed is off
// (src/lib/founders.ts). Otherwise the whole section is left off the page.
export function Summit({ ticketLink }: { ticketLink: string }) {
  return (
    <section
      id="summit"
      aria-labelledby="summit-heading"
      className="border-t border-steel-800 bg-steel-950"
    >
      <div className={section}>
        <p className="section-label mb-3.5">Work on it together</p>
        <h2 id="summit-heading" className={`${h2} max-w-[820px]`}>
          Founders Summit - Cincinnati, Wednesday, February 24, 2027
        </h2>
        <p className="mb-8 mt-5 max-w-[660px] text-lg">
          Bring your biggest challenge. Leave with your next move and a 90-day
          plan. An afternoon of work at a table of four or five founders, in
          Cincinnati, open to founders from across the region. In collaboration
          with Midwest House.
        </p>
        <a
          href={ticketLink}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary w-full px-[22px] py-[13px] sm:w-auto"
        >
          Reserve now
        </a>
        <p className="mt-4 text-base text-steel-200">$50. Seats are limited.</p>
        <p className="mt-6 max-w-[660px] text-[15px] text-steel-400">
          Cincinnati is the first Founders Summit. The next one goes where
          founders sign up.
        </p>
      </div>
    </section>
  );
}

type Question = { q: string; a: string; placeholder?: boolean };

const QUESTIONS: Question[] = [
  {
    q: "What does it cost?",
    a: "There is no charge to founders for the assessment, the report or check-ins.",
  },
  {
    q: "Is this a score or a rating?",
    a: "No. It is a report on what is in place and what to work on next. FNDRYx does not publish a score, a rank or a label on any founder.",
  },
  ...(WHO_SEES.mode === "hidden"
    ? []
    : [
        {
          q: "Who sees my answers?",
          a: WHO_SEES.mode === "final" ? WHO_SEES.wording : WHO_SEES_DRAFT,
          placeholder: WHO_SEES.mode === "placeholder",
        },
      ]),
  {
    q: "Will this get me funded?",
    a: "No. Taking the assessment is not an application for capital, and FNDRYx makes no promise about funding.",
  },
  {
    q: "What happens after the report?",
    a: "A short check-in every 21 days. You can stop them at any time.",
  },
];

// Every answer already open: question in bold, answer under it. On the live
// site "Who sees my answers?" is left out until its wording is final, and the
// others close up.
export function Questions() {
  return (
    <section id="questions">
      <div className={section}>
        <h2 className={h2}>Questions</h2>
        <dl className="mt-9 max-w-[760px] border-b border-steel-700">
          {QUESTIONS.map((item) => (
            <div key={item.q} className="border-t border-steel-700 py-6">
              <dt className="mb-2 font-display text-[19px] font-bold text-steel-100">
                {item.q}
              </dt>
              <dd className="text-base text-steel-200">
                {item.a}
                {item.placeholder && <PlaceholderNote />}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

// The sign-up form. Its questions belong to the form (src/components/JoinForm.tsx);
// this page places it, founder-only.
export function SignUp() {
  return (
    <section
      id="sign-up"
      aria-labelledby="sign-up-heading"
      className="bg-steel-950"
    >
      <div className={section}>
        <h2 id="sign-up-heading" className={h2}>
          Sign up
        </h2>
        <div className="mt-8 max-w-[560px]">
          <JoinForm source="founders" />
        </div>
      </div>
    </section>
  );
}
