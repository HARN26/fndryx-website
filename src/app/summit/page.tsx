import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import {
  About,
  BeforeTheDay,
  Closing,
  Facts,
  FounderBlock,
  Questions,
  Schedule,
  SponsorAndPartners,
  TableLeads,
  Top,
  WhatYouGet,
} from "@/components/summit/Sections";
import { baseOpenGraph } from "@/lib/shared-metadata";
import { readSummitSettings } from "@/lib/summit";

// Built once per deploy, with the settings as they are at that moment.
export const dynamic = "force-static";

export function generateMetadata(): Metadata {
  if (!readSummitSettings(process.env).ticketLink) return {};
  return {
    title: { absolute: "Founders Summit - Cincinnati, February 24, 2027 | FNDRYx" },
    description:
      "An afternoon of work for early-stage founders in Cincinnati on February 24, 2027. Bring your biggest challenge. Leave with your next move and a 90-day plan.",
    alternates: { canonical: "/summit" },
    openGraph: { ...baseOpenGraph, url: "/summit" },
  };
}

const LINKS = [
  { href: "/", label: "For founders" },
  { href: "/programs", label: "For programs" },
];

// No movement on this page, so no MotionRoot.
export default function SummitPage() {
  const s = readSummitSettings(process.env);
  if (!s.ticketLink) notFound();
  const seat = { ticketLink: s.ticketLink, salesClosed: s.salesClosed };

  return (
    <div className="flex min-h-full flex-col bg-steel-900 font-body text-[17px] leading-[1.6] text-steel-300">
      <Nav
        links={LINKS}
        cta={{ href: s.ticketLink, label: "Reserve now", newTab: true }}
        ctaClosed={s.salesClosed ? "Ticket sales have closed." : undefined}
      />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <Top {...seat} />
        <Facts venue={s.venue} />
        <About />
        <WhatYouGet />
        <Schedule happyHour={s.happyHour} />
        <TableLeads leads={s.tableLeads} firesideSpeaker={s.firesideSpeaker} />
        <BeforeTheDay />
        <Questions extra={s.extraQuestion} />
        <SponsorAndPartners
          sponsor={s.sponsor}
          localPartners={s.localPartners}
        />
        <Closing {...seat} />
        {s.founderBlock && <FounderBlock />}
      </main>
      <Footer links={LINKS} tone="base" />
    </div>
  );
}
