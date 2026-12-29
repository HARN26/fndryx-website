// Placeholder wording on the founder page (/founders). Each item below waits
// for its final wording, which is a setting in Vercel. Until a setting holds
// final wording, its item is a placeholder:
//
//   - previews (Vercel preview builds): the drafted text shows, marked as a
//     placeholder.
//   - everywhere else, the live site included: hidden. The item is left off
//     the page entirely.
//
// Once the setting holds final wording, the item shows that wording on both.
// next.config.ts decides each item's mode once per build. To switch an item
// on: put the final wording in the live setting, then redeploy.

export type PlaceholderMode = "hidden" | "placeholder" | "final";

export type FounderPlaceholder = {
  /** Short name, used in the build log's launch-check line. */
  name: string;
  /** The Vercel setting that holds the final wording. */
  setting: string;
  /** Prefix of the two values next.config.ts builds into the page. */
  built: string;
};

export const FOUNDER_PLACEHOLDERS = {
  // The answer to "Who sees my answers?" in Questions. Hidden on the live
  // site: the question and its answer both.
  whoSees: {
    name: "founders-who-sees",
    setting: "FOUNDERS_WHO_SEES_WORDING",
    built: "FNDRYX_FOUNDERS_WHO_SEES",
  },
  // The small eligibility line at the top of the page, under the cost
  // sentence.
  eligibility: {
    name: "founders-eligibility",
    setting: "FOUNDERS_ELIGIBILITY_WORDING",
    built: "FNDRYX_FOUNDERS_ELIGIBILITY",
  },
} as const satisfies Record<string, FounderPlaceholder>;

export type FounderPlaceholderKey = keyof typeof FOUNDER_PLACEHOLDERS;

// Empty, any square bracket, "placeholder" or "wording to come" counts as
// not set.
export function isWordingSet(value: string | undefined): boolean {
  const v = (value ?? "").trim();
  if (v === "") return false;
  if (v.includes("[") || v.includes("]")) return false;
  if (/placeholder|wording to come/i.test(v)) return false;
  return true;
}

// What the page gets for one item: its mode and, when final, its wording.
// The two values come from next.config.ts (FNDRYX_FOUNDERS_..._MODE and
// _WORDING); anything unexpected counts as hidden.
export function builtPlaceholder(
  mode: string | undefined,
  wording: string | undefined,
): { mode: PlaceholderMode; wording: string } {
  if (mode === "final" && wording) return { mode, wording };
  if (mode === "placeholder") return { mode, wording: "" };
  return { mode: "hidden", wording: "" };
}

// Only a Vercel preview shows the placeholder. Everywhere else, including
// when Vercel does not say which copy of the site this is, it is hidden.
export function placeholderMode(options: {
  preview: boolean;
  wording: string | undefined;
}): PlaceholderMode {
  if (isWordingSet(options.wording)) return "final";
  return options.preview ? "placeholder" : "hidden";
}
