import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import MotionRoot, { type Sequence } from "@/components/MotionRoot";
import {
  Hero,
  Questions,
  SignUp,
  Steps,
  Summit,
  WhatYouGet,
} from "@/components/founders/Sections";
import { FOUNDER_PAGE_ON } from "@/lib/founder-page-switch";
import { readFounderPageSettings } from "@/lib/founders";
import { baseOpenGraph } from "@/lib/shared-metadata";

export const metadata: Metadata = {
  title: {
    absolute: "For founders | FNDRYx: The data layer of the startup ecosystem",
  },
  description:
    "FNDRYx gives early-stage founders a report on where their company stands and what to work on next, from an assessment that takes about 10 minutes, then a short check-in every 21 days.",
  alternates: {
    canonical: "/founders",
  },
  openGraph: {
    ...baseOpenGraph,
    url: "/founders",
  },
};

const NAV_LINKS = [
  { href: "#get", label: "What you get" },
  { href: "#how", label: "How it works" },
  { href: "#questions", label: "Questions" },
  { href: "/programs", label: "For programs" },
];
const NAV_CTA = { href: "#sign-up", label: "Sign up" };

// One moving part: the x in How it works. Milliseconds on [phones, desktop].
const SEQUENCES: Sequence[] = [{ id: "p1", ms: [3600, 3600] }];

export default function FoundersPage() {
  // Live site, new founder sign-up OFF: the page is not published.
  if (!FOUNDER_PAGE_ON) notFound();
  const { ticketLink, showSummit } = readFounderPageSettings(process.env);
  return (
    <MotionRoot
      sequences={SEQUENCES}
      className="flex min-h-full flex-col bg-steel-900 font-body text-[17px] leading-[1.6] text-steel-300"
    >
      <Nav links={NAV_LINKS} cta={NAV_CTA} />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <Hero />
        <WhatYouGet />
        <Steps />
        {showSummit && ticketLink && <Summit ticketLink={ticketLink} />}
        <Questions dark={!showSummit} />
        <SignUp dark={showSummit} />
      </main>
      <Footer />
    </MotionRoot>
  );
}
