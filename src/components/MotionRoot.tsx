"use client";

import {
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import { MOTION_ON, PACE } from "@/lib/motion";

// Wraps a page and runs its movement. The styles are in globals.css
// ("Dec 2026 launch design"); the switch is src/lib/motion.ts.
//
// How it works:
// - The server sends the page with data-motion="static": every graphic
//   finished. That is what a visitor without JavaScript sees.
// - A tiny inline script flips it to "on" before the first paint, unless the
//   device asks for reduced motion or the address carries ?motion=off.
// - Each sequence (p1, p2...) is asked for when its trigger element, marked
//   data-seq="p1", is about 60% on screen.
// - ONE SEQUENCE PLAYS AT A TIME, so there is only ever one travelling x.
//   A sequence that is asked for while another plays waits its turn.
// - Nobody waits in front of unfinished graphics: if a sequence is waiting
//   and the one ahead of it has scrolled off the top of the screen, the one
//   ahead is finished at once (flag "done": finished state, no travel). The
//   same happens to sequences a visitor jumped past without seeing.
// - p0 (the hero) starts 0.3s after load.
//
// Flag values: "off" = waiting (before state), "on" = playing or played,
// "done" = finished at once without playing.
//
// The flags are written straight to the element, outside React, so nothing
// re-renders while graphics draw.

export type Sequence = {
  /** Flag name, "p1" to "p5". Listed in the order they sit on the page. */
  id: string;
  /** How long it runs at pace 1, in ms: [phone layout, desktop layout]. */
  ms: [number, number];
};

const FLAGS = ["p0", "p1", "p2", "p3", "p4", "p5"] as const;
const DESKTOP = "(min-width: 1024px)";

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
    let onScroll: (() => void) | null = null;
    const finish = () => {
      // Anything unexpected: show everything finished rather than half-drawn.
      root.setAttribute("data-motion", "off");
    };

    try {
      for (const f of FLAGS) root.setAttribute(`data-${f}`, "off");
      root.setAttribute("data-motion", "on");

      const desktop = window.matchMedia(DESKTOP).matches;

      type Status = "idle" | "queued" | "running" | "done";
      type Seq = {
        id: string;
        ms: number;
        status: Status;
        el: HTMLElement | null;
        timer?: number;
      };
      const seqs: Seq[] = sequences.map((s) => ({
        id: s.id,
        // Design-file length, scaled by the pace like every other time.
        ms: Math.ceil(s.ms[desktop ? 1 : 0] * PACE),
        status: "idle",
        el: null,
      }));
      let running: Seq | null = null;
      const queue: Seq[] = [];

      const setFlag = (s: Seq, v: "on" | "done") =>
        root.setAttribute(`data-${s.id}`, v);

      // Start the next waiting sequence, if nothing is playing.
      const pump = () => {
        if (running) return;
        const next = queue.shift();
        if (!next) return;
        running = next;
        next.status = "running";
        setFlag(next, "on");
        next.timer = window.setTimeout(() => {
          next.status = "done";
          if (running === next) running = null;
          pump();
        }, next.ms);
        timers.push(next.timer);
      };

      // Finish a sequence at once: finished state, nothing travels.
      const skip = (s: Seq) => {
        if (s.status === "done") return;
        if (s.timer) window.clearTimeout(s.timer);
        const i = queue.indexOf(s);
        if (i >= 0) queue.splice(i, 1);
        if (running === s) running = null;
        s.status = "done";
        setFlag(s, "done");
      };

      // Has this sequence's part of the page scrolled off the top?
      const gone = (s: Seq) =>
        !!s.el &&
        s.el.getBoundingClientRect().bottom < -0.15 * window.innerHeight;

      // If a sequence is waiting, finish whatever is ahead of it and no longer
      // on screen.
      const catchUp = () => {
        if (!queue.length) return;
        if (running && gone(running)) skip(running);
        while (queue.length > 1 && gone(queue[0])) skip(queue[0]);
        pump();
      };

      const seen = (id: string) => {
        const i = seqs.findIndex((s) => s.id === id);
        if (i < 0) return;
        for (let j = 0; j < i; j++) {
          if (seqs[j].status === "idle") skip(seqs[j]);
        }
        const s = seqs[i];
        if (s.status !== "idle") return;
        s.status = "queued";
        queue.push(s);
        catchUp();
        pump();
      };

      timers.push(
        window.setTimeout(() => root.setAttribute("data-p0", "on"), 300),
      );

      if (!("IntersectionObserver" in window)) {
        for (const s of seqs) skip(s);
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
          const s = seqs.find((q) => q.id === el.dataset.seq);
          if (s) s.el = el;
          io?.observe(el);
        });

        // While something is waiting, check on scroll whether what is ahead
        // of it has left the screen. Does nothing the rest of the time.
        let ticking = false;
        onScroll = () => {
          if (ticking || !queue.length) return;
          ticking = true;
          window.requestAnimationFrame(() => {
            ticking = false;
            try {
              catchUp();
            } catch {
              finish();
            }
          });
        };
        window.addEventListener("scroll", onScroll, { passive: true });
      }
    } catch {
      finish();
    }

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      io?.disconnect();
      if (onScroll) window.removeEventListener("scroll", onScroll);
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
      style={{ "--mx-pace": PACE } as CSSProperties}
      suppressHydrationWarning
    >
      {MOTION_ON && <script dangerouslySetInnerHTML={{ __html: PRE_PAINT }} />}
      {children}
    </div>
  );
}
