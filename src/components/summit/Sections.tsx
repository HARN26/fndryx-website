import { existsSync } from "node:fs";
import { join } from "node:path";
import type { ReactNode } from "react";
import Link from "next/link";
import type { Question, TableLead } from "@/lib/summit";

// The Summit page. The visible text is the approved copy, word for word: do
// not reword it here. Anything that depends on a setting is passed in and
// leaves no gap when empty (docs/summit-page.md).

const h2 =
  "font-display text-[clamp(1.75rem,7vw,2.125rem)] font-bold leading-[1.1] tracking-[-0.015em] text-steel-100";
const h3 = "mb-1.5 font-display text-[19px] font-bold leading-[1.3] text-steel-100";
const section = "wrap py-12 md:py-16";
const rule = "border-t border-steel-700";

type Seat = { ticketLink: string; salesClosed: boolean };

// The button and the line under it, or the one line once sales have closed.
function ReserveNow({ ticketLink, salesClosed }: Seat) {
  if (salesClosed)
    return <p className="font-bold text-steel-100">Ticket sales have closed.</p>;
  return (
    <>
      <a
        href={ticketLink}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-primary w-full px-[22px] py-[13px] sm:w-auto"
      >
        Reserve now
      </a>
      <p className="mt-3 text-base text-steel-200">$50. Seats are limited.</p>
    </>
  );
}

export function Top(seat: Seat) {
  return (
    <section>
      <div className={section}>
        <p className="mb-3.5 text-sm font-bold text-fire-500">
          Founders Summit - Cincinnati · Wednesday, February 24, 2027
        </p>
        <h1 className="mb-6 max-w-[820px] font-display text-[clamp(2.125rem,9vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.02em] text-steel-100">
          Bring your biggest challenge. Leave with your next move and a{" "}
          <span className="whitespace-nowrap">90-day</span> plan.
        </h1>
        <p className="mb-7 max-w-[660px] text-lg">
          An afternoon of work for early-stage founders, at a table of four or
          five. In collaboration with Midwest House.
        </p>
        <ReserveNow {...seat} />
      </div>
    </section>
  );
}

export function Facts({ venue }: { venue: string | null }) {
  const facts = [
    {
      label: "When",
      text: "Wednesday, February 24, 2027. Doors 12:30 pm. 1:00 to 4:40 pm, with a happy hour from 5:00",
    },
    ...(venue ? [{ label: "Where", text: venue }] : []),
    {
      label: "Who",
      text: "Early-stage founders from Cincinnati, Dayton, Columbus, Indianapolis, Louisville, Lexington and everywhere in between",
    },
    { label: "Seat", text: "$50" },
  ];
  return (
    <section className="bg-steel-950">
      <dl
        className={`${section} grid text-base lg:gap-8 ${facts.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}
      >
        {facts.map((f) => (
          <div key={f.label} className={`${rule} min-w-0 py-3.5`}>
            <dt className="text-sm font-bold text-fire-500">{f.label}</dt>
            <dd className="break-words">{f.text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function About() {
  return (
    <section>
      <div className={section}>
        <h2 className={h2}>About the afternoon</h2>
        <div className="mt-5 flex max-w-[660px] flex-col gap-3.5">
          <p>
            Bring your biggest challenge right now, and what is in your way.
            Work on it at a table of four or five founders. Leave with a first
            move due in seven days and a one-page plan for the next 90 days.
          </p>
          <p>
            This is an afternoon of work. There are no pitches and no investors
            in the working session.
          </p>
        </div>
      </div>
    </section>
  );
}

const GET = [
  "Two turns on your challenge with your table’s full attention: about 15 minutes, then about 12",
  "A table of four or five founders. Table leads are experienced founders, named on this page as they confirm",
  "Your own FNDRYx report before the day, if you finish the assessment by Sunday, February 21. It is a report, not a rating",
  "A one-page 90-day plan, written in the room",
  "A founder fireside: one founder on their biggest challenge and the move they made",
  "A happy hour with the wider community, hosted by Midwest House, with the Founder Mic",
  "Check-ins on FNDRYx to keep your 90 days moving",
];

export function WhatYouGet() {
  return (
    <section className="bg-steel-950">
      <div className={section}>
        <h2 className={h2}>What you get</h2>
        <ul className="mt-5 max-w-[720px] list-disc space-y-3 pl-5 marker:text-fire-500">
          {GET.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const SCHEDULE = [
  ["12:30", "Doors, coffee and your table"],
  ["1:00", "Welcome"],
  ["1:15", "Founder fireside: one founder on their biggest challenge and the move they made"],
  ["1:30", "Round 1: “My biggest challenge”. About 15 minutes a founder"],
  ["2:45", "Break"],
  ["3:00", "Write your one-page plan"],
  ["3:15", "Round 2: “My next 90 days”. Same table, about 12 minutes a founder"],
  ["4:15", "Commit and close"],
];

export function Schedule({ happyHour }: { happyHour: string | null }) {
  const rows = [...SCHEDULE, ["5:00", happyHour ?? "Happy hour and Founder Mic"]];
  return (
    <section>
      <div className={section}>
        <h2 className={h2}>How the afternoon runs</h2>
        <dl className="mt-5 max-w-[720px]">
          {rows.map(([time, what]) => (
            <div
              key={time}
              className={`${rule} grid grid-cols-[58px_minmax(0,1fr)] gap-3 py-3`}
            >
              <dt className="font-bold text-steel-100">{time}</dt>
              <dd className="break-words">{what}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function TableLeads({
  leads,
  firesideSpeaker,
}: {
  leads: TableLead[];
  firesideSpeaker: string | null;
}) {
  if (leads.length === 0 && !firesideSpeaker) return null;
  return (
    <section className="bg-steel-950">
      <div className={section}>
        <h2 className={h2}>Who leads the tables</h2>
        {leads.length > 0 && (
          <ul className="mt-6 grid gap-6 md:grid-cols-2 md:gap-x-12">
            {leads.map((lead) => (
              <li
                key={`${lead.name}|${lead.company}`}
                className="min-w-0 break-words"
              >
                <div className="font-display text-[19px] font-bold leading-[1.3] text-steel-100">
                  {lead.name}
                </div>
                {lead.company && (
                  <div className="text-[15px] text-steel-400">
                    {lead.company}
                  </div>
                )}
                {lead.line && <p className="mt-1">{lead.line}</p>}
              </li>
            ))}
          </ul>
        )}
        {firesideSpeaker && (
          <p className="mt-6 max-w-[660px] break-words">{firesideSpeaker}</p>
        )}
      </div>
    </section>
  );
}

const STEPS: [string, ReactNode][] = [
  [
    "Reserve your seat.",
    " Ticket sales close on Monday, February 22 at 10:00 pm Eastern.",
  ],
  [
    "Finish your assessment by Sunday, February 21.",
    " We use your report to form the tables, so you work with founders facing challenges like yours. Your invitation comes by e-mail from founders@notify.fndryx.io. It takes about 10 minutes.",
  ],
  [
    "Confirm your seat by Thursday, February 18.",
    " We will ask you by e-mail.",
  ],
  ["Bring your biggest challenge", " right now, and what is in your way."],
];

// A link shows only when its file is in public/summit/ at build time.
const DOWNLOADS = [
  { file: "challenge-sheet.pdf", label: "Your challenge sheet (PDF)" },
  {
    file: "worked-example.pdf",
    label: "See a worked example (PDF). It is fictional.",
  },
];

export function BeforeTheDay() {
  const downloads = DOWNLOADS.filter((d) =>
    existsSync(join(process.cwd(), "public", "summit", d.file)),
  );
  return (
    <section>
      <div className={section}>
        <h2 className={h2}>Before the day</h2>
        <ol className="mt-5 max-w-[660px] list-decimal space-y-3 pl-6 marker:font-bold marker:text-fire-500">
          {STEPS.map(([bold, rest]) => (
            <li key={bold} className="break-words">
              <strong className="font-bold text-steel-100">{bold}</strong>
              {rest}
            </li>
          ))}
        </ol>
        {downloads.length > 0 && (
          <div className="mt-6 flex flex-col items-start gap-3.5">
            {downloads.map((d) => (
              <a
                key={d.file}
                href={`/summit/${d.file}`}
                target="_blank"
                rel="noopener noreferrer"
                className="lnk"
              >
                {d.label}
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

const QUESTIONS: Question[] = [
  {
    question: "Is this a pitch event?",
    answer:
      "No. Founders only in the working session, with no investors and no pitches.",
  },
  {
    question: "What is the FNDRYx report?",
    answer:
      "Your own report from an assessment that takes about 10 minutes: what is in place, what to work on next, and a first step for each. There is no charge to founders for the assessment, the report or check-ins.",
  },
  {
    question: "What if I do not finish my assessment by February 21?",
    answer:
      "You still get a seat at a table. We seat you without your report, and your report may not reach you before the day.",
  },
  {
    question: "What if I cannot come?",
    answer: "Refund and transfer terms are on the ticket page.",
  },
];

export function Questions({ extra }: { extra: Question | null }) {
  // The extra question, when set, sits third.
  const all = extra
    ? [...QUESTIONS.slice(0, 2), extra, ...QUESTIONS.slice(2)]
    : QUESTIONS;
  return (
    <section className="bg-steel-950">
      <div className={section}>
        <h2 className={h2}>Questions</h2>
        <div className="mt-6 flex max-w-[660px] flex-col gap-6">
          {all.map((q) => (
            <div key={q.question} className="break-words">
              <h3 className={h3}>{q.question}</h3>
              <p>{q.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SponsorAndPartners({
  sponsor,
  localPartners,
}: {
  sponsor: string | null;
  localPartners: string | null;
}) {
  return (
    <section>
      <div className={section}>
        <h2 className={h2}>Sponsor and partners</h2>
        <div className="mt-5 flex max-w-[660px] flex-col gap-3.5 break-words">
          <p>In collaboration with Midwest House.</p>
          {sponsor && (
            <p>
              {`Thank you to ${sponsor}, the sponsor of the Founders Summit in Cincinnati.`}
            </p>
          )}
          {localPartners && <p>{localPartners}</p>}
        </div>
      </div>
    </section>
  );
}

export function Closing(seat: Seat) {
  return (
    <section className="bg-steel-950">
      <div className={section}>
        <h2 className={`${h2} mb-6`}>Your biggest challenge. One afternoon.</h2>
        <ReserveNow {...seat} />
      </div>
    </section>
  );
}

export function FounderBlock() {
  return (
    <section>
      <div className={section}>
        <h2 className={h2}>Not coming to Cincinnati?</h2>
        <p className="mb-5 mt-5 max-w-[660px]">
          Cincinnati is the first Founders Summit. The next one goes where
          founders sign up. Know where you stand. Know what to work on next. The
          FNDRYx assessment is open to every founder, with or without a seat.
        </p>
        <Link href="/founders?src=summitpage" className="lnk">
          Sign up
        </Link>
      </div>
    </section>
  );
}
