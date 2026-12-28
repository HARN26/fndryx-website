// Settings for the Summit page (/summit) and its line on the home page.
//
// Each one is an environment variable in Vercel, read when the site is built:
// after changing one, redeploy. What each does, and what shows when it is
// empty, is in docs/summit-page.md. No names, places or links are written here.

export type TableLead = { name: string; company: string; line: string };
export type Question = { question: string; answer: string };

export type SummitSettings = {
  /** Null = the page is not published and the home page line is hidden. */
  ticketLink: string | null;
  venue: string | null;
  sponsor: string | null;
  localPartners: string | null;
  tableLeads: TableLead[];
  firesideSpeaker: string | null;
  happyHour: string | null;
  extraQuestion: Question | null;
  founderBlock: boolean;
  salesClosed: boolean;
  homeLine: boolean;
};

type Env = Record<string, string | undefined>;

// Square brackets mark notes and placeholders in the copy, so a value that
// still has one counts as empty. It can never reach the page.
function text(value: string | undefined): string | null {
  const v = value?.trim();
  if (!v || /[[\]]/.test(v)) return null;
  return v;
}

function link(value: string | undefined): string | null {
  const v = text(value);
  if (!v) return null;
  try {
    return new URL(v).protocol === "https:" ? v : null;
  } catch {
    return null;
  }
}

const isOn = (value: string | undefined) =>
  /^(on|yes|true|1)$/i.test(value?.trim() ?? "");
const isOff = (value: string | undefined) =>
  /^(off|no|false|0)$/i.test(value?.trim() ?? "");

// One person per line: Name | Company | One line about them.
function leads(value: string | undefined): TableLead[] {
  return (value ?? "")
    .split(/\r?\n/)
    .map((row) => text(row))
    .filter((row) => row !== null)
    .map((row) => {
      const [name = "", company = "", ...rest] = row
        .split("|")
        .map((part) => part.trim());
      return { name, company, line: rest.join(" | ") };
    })
    .filter((lead) => lead.name !== "");
}

// Question | Answer. Hidden unless both parts are there.
function question(value: string | undefined): Question | null {
  const v = text(value);
  const bar = v?.indexOf("|") ?? -1;
  if (!v || bar < 0) return null;
  const q = v.slice(0, bar).trim();
  const answer = v.slice(bar + 1).trim();
  return q && answer ? { question: q, answer } : null;
}

export function readSummitSettings(env: Env): SummitSettings {
  const ticketLink = link(env.SUMMIT_TICKET_LINK);
  return {
    ticketLink,
    venue: text(env.SUMMIT_VENUE),
    sponsor: text(env.SUMMIT_SPONSOR),
    localPartners: text(env.SUMMIT_LOCAL_PARTNERS),
    tableLeads: leads(env.SUMMIT_TABLE_LEADS),
    firesideSpeaker: text(env.SUMMIT_FIRESIDE_SPEAKER),
    happyHour: text(env.SUMMIT_HAPPY_HOUR),
    extraQuestion: question(env.SUMMIT_EXTRA_QUESTION),
    founderBlock: isOn(env.SUMMIT_FOUNDER_BLOCK),
    salesClosed: isOn(env.SUMMIT_SALES_CLOSED),
    // On unless switched off, and never a link to a page that is not there.
    homeLine: ticketLink !== null && !isOff(env.SUMMIT_HOME_LINE),
  };
}
