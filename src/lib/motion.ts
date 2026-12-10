// THE MOVEMENT SWITCH. One line, both pages (home and Programs).
//
//   true  = lines draw, dots fill and the x travels as each section scrolls
//           into view.
//   false = nothing moves. Every graphic shows its finished state.
//
// Visitors whose device asks for reduced motion always get the finished
// state, whatever this says. To look at a page with movement off without
// changing this file, add ?motion=off to its address.
export const MOTION_ON = false;

// THE PACE. One number, both pages. Every movement time is multiplied by it.
//
//   1    = the times written in the design files.
//   0.88 = everything about 12% quicker (set Dec 10, 2026).
//
// Smaller is faster. The times in the components stay as the design wrote
// them; this scales them all together, so the x never gets out of step with
// the lines it draws.
export const PACE = 0.88;

// Wraps a time in seconds so the pace applies to it. Use it for every
// movement time set in a component: t(0.76) instead of "0.76s".
export const t = (seconds: number) =>
  `calc(${Math.round(seconds * 1000) / 1000}s * var(--mx-pace, 1))`;
