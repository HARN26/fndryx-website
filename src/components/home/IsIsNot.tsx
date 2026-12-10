// What FNDRYx is, and is not (Dec 2026 launch design). Two columns from
// 768px; on phones "is" first, then "is not".
//
// FIRST_RUN_LINK: when the article about the first run is published, put its address
// between the quotes. The first-run line then becomes a link to it. Leave it
// empty and the line is plain text.
const FIRST_RUN_LINK = "";
const FIRST_RUN_TEXT =
  "First run: Midwest House Summit in Grand Rapids, Dec 2–3, 2026.";

const IS = [
  {
    title: "A record the founder builds",
    body: "One assessment, then a short check-in every 21 days, with consent.",
  },
  {
    title: "A report from the founder's own answers",
    body: "What to work on next, with a first step for each priority.",
  },
  // No sentence under this one: "No founder names and no company names."
  // was cut Dec 10, 2026.
  { title: "Aggregate results for programs", body: "" },
];

const IS_NOT = [
  { title: "A rating", body: "Reports, not ratings." },
  {
    title: "A prediction",
    body: "We make no predictive claims. Any future claim has to clear independent review first.",
  },
  {
    title: "A lead list",
    body: "FNDRYx does not sell founders' personal information to advertisers or data brokers.",
  },
  {
    title: "A cost to founders",
    body: "Founders never pay for their own assessment.",
  },
];

const h3 = "mb-2 font-display text-[19px] font-bold text-steel-100";

export default function IsIsNot() {
  return (
    <section id="plain" className="bg-steel-950">
      <div className="wrap py-16 md:py-[88px]">
        <p className="section-label mb-3.5">In plain terms</p>
        <h2 className="font-display text-[clamp(1.75rem,7vw,2.125rem)] font-bold leading-[1.1] tracking-[-0.015em] text-steel-100">
          What FNDRYx is, <span className="text-fire-600">and is not.</span>
        </h2>
        <div className="mt-10 grid gap-12 text-base md:grid-cols-2 md:gap-14">
          <div className="flex flex-col gap-[26px]">
            <div className="text-[11px] font-bold tracking-[0.16em] text-fire-500">
              FNDRYX IS
            </div>
            {IS.map((x) => (
              <div key={x.title}>
                <h3 className={x.body ? h3 : `${h3} mb-0`}>{x.title}</h3>
                {x.body && <p>{x.body}</p>}
              </div>
            ))}
            <div>
              <h3 className={h3}>
                Opened through partner programs and events
              </h3>
              <p>
                {FIRST_RUN_LINK ? (
                  <a
                    href={FIRST_RUN_LINK}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lnk font-normal"
                  >
                    {FIRST_RUN_TEXT}
                  </a>
                ) : (
                  FIRST_RUN_TEXT
                )}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-[26px]">
            <div className="text-[11px] font-bold tracking-[0.16em] text-steel-400">
              FNDRYX IS NOT
            </div>
            {IS_NOT.map((x) => (
              <div key={x.title}>
                <h3 className={`${h3} mx-no`}>{x.title}</h3>
                <p>{x.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
