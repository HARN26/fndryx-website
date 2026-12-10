"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { MOTION_ON } from "@/lib/motion";

// Wraps a page and runs its movement. The styles are in globals.css
// ("Dec 2026 launch design"); the switch is src/lib/motion.ts.
//
// How it works:
// - The server sends the page with data-motion="static": every graphic
//   finished. That is what a visitor without JavaScript sees.
// - A tiny inline script flips it to "on" before the first paint, unless the
//   device asks for reduced motion or the address carries ?motion=off.
// - Each sequence (p1, p2...) starts when its trigger element, marked
//   data-seq="p1", is about 60% on screen. If a visitor jumps down the page,
//   earlier sequences start at once and the current one waits its turn, so
//   the x never appears in two places.
// - p0 (the hero) starts 0.3s after load.
//
// The flags are written straight to the element, outside React, so nothing
// re-renders while graphics draw.

export type Sequence = {
  /** Flag name, "p1" to "p5". Listed in the order they sit on the page. */
  id: string;
  /** How long it runs, in ms: [phone layout, desktop layout]. */
  ms: [number, number];
};

const FLAGS = ["p0", "p1", "p2", "p3", "p4", "p5"] as const;
const DESKTOP = "(min-width: 1024px)";
const MAX_WAIT = 1200;

const PRE_PAINT = `(function(){try{var r=document.currentScript.parentElement;if(r.getAttribute("data-motion")!=="static")return;if(/[?&]motion=off(&|$)/.test(location.search))return;if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;r.setAttribute("data-motion","on")}catch(e){}})()`;

function allowed() {
  if (!MOTION_ON) return false;
  if (/[?&]motion=off(&|$)/.test(window.location.search)) return false;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
    return false;
  return true;
}

export default function MotionRoot({
  sequences,
  className,
  children,
}: {
  sequences: Sequence[];
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (!allowed()) {
      root.setAttribute("data-motion", "off");
      return;
    }

    const timers: number[] = [];
    let io: IntersectionObserver | null = null;
    const finish = () => {
      // Anything unexpected: show everything finished rather than half-drawn.
      root.setAttribute("data-motion", "off");
    };

    try {
      for (const f of FLAGS) root.setAttribute(`data-${f}`, "off");
      root.setAttribute("data-motion", "on");

      const desktop = window.matchMedia(DESKTOP).matches;
      const order = sequences.map((s) => s.id);
      const dur: Record<string, number> = {};
      for (const s of sequences) dur[s.id] = s.ms[desktop ? 1 : 0];

      const started: Record<string, boolean> = {};
      let busy = 0;
      const on = (k: string, ms: number) => {
        timers.push(
          window.setTimeout(
            () => root.setAttribute(`data-${k}`, "on"),
            Math.max(0, ms),
          ),
        );
      };
      const begin = (k: string, chained: boolean) => {
        if (started[k]) return;
        started[k] = true;
        const now = Date.now();
        // Wait for the sequence before it, but never more than MAX_WAIT: a
        // visitor who scrolls fast should not sit in front of unfinished
        // graphics.
        const t = chained ? Math.min(Math.max(now, busy), now + MAX_WAIT) : now;
        on(k, t - now);
        if (chained) busy = t + (dur[k] ?? 0);
      };
      const seen = (k: string) => {
        const i = order.indexOf(k);
        if (i < 0) return;
        for (let j = 0; j < i; j++) begin(order[j], false);
        begin(k, true);
      };

      on("p0", 300);

      if (!("IntersectionObserver" in window)) {
        for (const k of order) begin(k, false);
      } else {
        const thresholds = Array.from({ length: 21 }, (_, i) => i / 20);
        io = new IntersectionObserver(
          (entries) => {
            for (const e of entries) {
              if (!e.isIntersecting) continue;
              // "About 60% on screen". A block taller than the screen can
              // never be 60% visible, so filling 60% of the screen counts too.
              const tall =
                e.intersectionRect.height >= window.innerHeight * 0.6;
              if (e.intersectionRatio >= 0.6 || tall) {
                const k = (e.target as HTMLElement).dataset.seq;
                if (k) seen(k);
                io?.unobserve(e.target);
              }
            }
          },
          { threshold: thresholds },
        );
        // data-seq-at="lg" / "sm" limits a trigger to the desktop / phone layout.
        root.querySelectorAll<HTMLElement>("[data-seq]").forEach((el) => {
          const at = el.dataset.seqAt;
          if (at === "lg" && !desktop) return;
          if (at === "sm" && desktop) return;
          io?.observe(el);
        });
      }
    } catch {
      finish();
    }

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      io?.disconnect();
    };
  }, [sequences]);

  return (
    <div
      ref={ref}
      className={className}
      data-motion={MOTION_ON ? "static" : "off"}
      data-p0="off"
      data-p1="off"
      data-p2="off"
      data-p3="off"
      data-p4="off"
      data-p5="off"
      suppressHydrationWarning
    >
      {MOTION_ON && <script dangerouslySetInnerHTML={{ __html: PRE_PAINT }} />}
      {children}
    </div>
  );
}
