import type { CSSProperties } from "react";
import { t } from "@/lib/motion";

// A row of items under one line, with a dot above each (Programs page:
// "What you get" and "How it works"). The x travels along the line, the line
// draws behind it and each dot fills as the x passes. The x lands at the end
// of the line and stays there (mx-stay).
// Phones: the line runs down the left with the dots beside each item.
export type LineItem = { title: string; body: string };

export default function LineItems({
  items,
  seq,
  step,
  lineSeconds,
  xSeconds,
  columnsClass,
}: {
  items: LineItem[];
  /** Sequence flag, "p1" or "p3". */
  seq: "p1" | "p3";
  /** Seconds between one dot and the next. */
  step: number;
  /** Seconds each stretch of line takes to draw. */
  lineSeconds: number;
  /** Seconds the x takes end to end. */
  xSeconds: number;
  /** Grid columns from 1024px, e.g. "lg:grid-cols-3". */
  columnsClass: string;
}) {
  const a = seq === "p1" ? "a1" : "a3";
  return (
    <div
      data-seq={seq}
      className={`relative mt-9 grid text-base lg:mt-11 ${columnsClass}`}
    >
      <span
        aria-hidden="true"
        className={`mx-x mx-kx mx-stay ${a} top-[7px] hidden text-[30px] lg:block`}
        style={
          { "--a": "7px", "--b": "100%", "--d": t(xSeconds) } as CSSProperties
        }
      >
        x
      </span>
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-1.5 top-[7px] w-0.5 lg:hidden"
      >
        <span
          className={`mx-x mx-ky mx-stay ${a} left-1/2 text-[30px]`}
          style={{ "--d": t(xSeconds) } as CSSProperties}
        >
          x
        </span>
      </div>
      {items.map((it, i) => (
        <div key={it.title} className="flex gap-4 lg:block">
          <div
            aria-hidden="true"
            className="flex flex-col items-center lg:flex-row"
          >
            <div
              className={`mx-nd ${a}`}
              style={{ transitionDelay: t(i * step) }}
            />
            <div className={`mx-t mx-r ${a} w-0.5 flex-1 lg:h-0.5 lg:w-auto`}>
              <i
                style={{
                  transitionDuration: t(lineSeconds),
                  transitionDelay: t(i * step + 0.06),
                }}
              />
            </div>
          </div>
          <div className="-mt-1 min-w-0 pb-8 lg:mt-0 lg:pb-0 lg:pr-8 lg:pt-5">
            <h3 className="mb-2 font-display text-[19px] font-bold text-steel-100">
              {it.title}
            </h3>
            <p>{it.body}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
