import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import MotionRoot, { type Sequence } from "@/components/MotionRoot";
import {
  Contact,
  Hero,
  Job,
  Steps,
  Ways,
  WhatYouGet,
} from "@/components/programs/Sections";
import { FOR_FOUNDERS_HREF } from "@/lib/founder-page-switch";
import { baseOpenGraph } from "@/lib/shared-metadata";

export const metadata: Metadata = {
  title: {
    absolute:
      "For programs and regions | FNDRYx: The data layer of the startup ecosystem",
  },
  description:
    "FNDRYx is the data layer of the startup ecosystem. It runs a structured readiness assessment for the founders in a program, at an event or across a region. Each founder gets a report. Programs and regions get the aggregate results.",
  alternates: {
    canonical: "/programs",
  },
  openGraph: {
    ...baseOpenGraph,
    url: "/programs",
  },
};

const NAV_LINKS = [
  { href: "#get", label: "What you get" },
  { href: "#ways", label: "Ways to work with us" },
  { href: "#steps", label: "How it works" },
  { href: FOR_FOUNDERS_HREF, label: "For founders" },
];
const NAV_CTA = { href: "#talk", label: "Contact FNDRYx" };
const FOOTER_LINKS = [
  { href: FOR_FOUNDERS_HREF, label: "For founders" },
  { href: "#steps", label: "How it works" },
];

// The two moving parts, in page order, with how long each runs in
// milliseconds on [phones, desktop]: What you get, then How it works.
const SEQUENCES: Sequence[] = [
  { id: "p3", ms: [2900, 2900] },
  { id: "p1", ms: [3600, 3600] },
];

export default function ProgramsPage() {
  return (
    <MotionRoot
      sequences={SEQUENCES}
      className="flex min-h-full flex-col bg-steel-900 font-body text-[17px] leading-[1.6] text-steel-300"
    >
      <Nav links={NAV_LINKS} cta={NAV_CTA} />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <Hero />
        <Job />
        <WhatYouGet />
        <Ways />
        <Steps />
        <Contact />
      </main>
      <Footer links={FOOTER_LINKS} tone="base" />
    </MotionRoot>
  );
}
