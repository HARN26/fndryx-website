import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import MotionRoot, { type Sequence } from "@/components/MotionRoot";
import SummitLine from "@/components/home/SummitLine";
import Hero from "@/components/home/Hero";
import Problem from "@/components/home/Problem";
import HowItWorks from "@/components/home/HowItWorks";
import IsIsNot from "@/components/home/IsIsNot";
import Join from "@/components/home/Join";
import { baseOpenGraph, rssAlternateTypes } from "@/lib/shared-metadata";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: rssAlternateTypes,
  },
  openGraph: {
    ...baseOpenGraph,
    url: "/",
  },
};

// The five moving parts, in page order, with how long each runs in
// milliseconds on [phones, desktop]: the Problem panels, the three steps, the
// turn into the FNDRY mark, the mark and the x landing, the split to three
// cards. The hero (p0) starts by itself. One part plays at a time, so each
// number must be at least as long as that part's last stretch of the x.
const SEQUENCES: Sequence[] = [
  { id: "p3", ms: [4300, 5800] },
  { id: "p1", ms: [3250, 3250] },
  { id: "p4", ms: [1000, 600] },
  { id: "p5", ms: [2300, 2300] },
  { id: "p2", ms: [2300, 1500] },
];

export default function Home() {
  return (
    <MotionRoot
      sequences={SEQUENCES}
      className="flex min-h-full flex-col bg-steel-900 font-body text-[17px] leading-[1.6] text-steel-300"
    >
      <Nav />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <SummitLine />
        <Hero />
        <Problem />
        <HowItWorks />
        <IsIsNot />
        <Join />
      </main>
      <Footer />
    </MotionRoot>
  );
}
