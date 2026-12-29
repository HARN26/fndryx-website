// Settings for the founder page (/founders).
//
// The Summit section reads the same two settings as the Summit page: the
// ticket link and the sales-closed switch. Both are environment variables in
// Vercel, read when the site is built: after changing one, redeploy.
//
// The section shows only when a ticket link is set and sales-closed is off.
// There is no date logic: after the Summit, turn sales-closed on to hide it.

type Env = Record<string, string | undefined>;

export type FounderPageSettings = {
  /** The ticket page, or null when no usable link is set. */
  ticketLink: string | null;
  /** True when the Summit section shows. */
  showSummit: boolean;
};

// Square brackets mark notes and placeholders in the copy, so a value that
// still has one counts as empty. Only a full https:// address counts.
function link(value: string | undefined): string | null {
  const v = value?.trim();
  if (!v || /[[\]]/.test(v)) return null;
  try {
    return new URL(v).protocol === "https:" ? v : null;
  } catch {
    return null;
  }
}

const isOn = (value: string | undefined) =>
  /^(on|yes|true|1)$/i.test(value?.trim() ?? "");

export function readFounderPageSettings(env: Env): FounderPageSettings {
  const ticketLink = link(env.SUMMIT_TICKET_LINK);
  return {
    ticketLink,
    showSummit: ticketLink !== null && !isOn(env.SUMMIT_SALES_CLOSED),
  };
}
