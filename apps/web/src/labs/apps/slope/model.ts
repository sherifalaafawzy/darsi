/** Official loss bowl and steps from ai-h1 and ai-3-2. L(w) = 2.5w² − 10w + 10.5. */
export const RATE_GOOD = 0.1;
export const RATE_BIG = 0.4;
export const RATE_CLIMB = 0.5;
export const RATE_TINY = 0.02;
export const RATE_ONE = 0.2;
export const W0 = 0;
export const BOTTOM = 2;
export const BOTTOM_LOSS = 0.5;

export function loss(w: number) {
  return 2.5 * w * w - 10 * w + 10.5;
}
/** Exact derivative L'(w) = 5w − 10. */
export function slope(w: number) {
  return 5 * w - 10;
}
/** Rise-over-run between w − h and w + h, as the unit measures it at h = 0.001. */
export function measuredSlope(w: number, h = 0.001) {
  return (loss(w + h) - loss(w - h)) / (2 * h);
}
export function step(w: number, rate: number) {
  return w - rate * slope(w);
}
export function walk(w: number, rate: number, n: number): number[] {
  const out: number[] = [];
  let cur = w;
  for (let i = 0; i < n; i++) {
    cur = step(cur, rate);
    out.push(cur);
  }
  return out;
}
/** The factor 1 − 5 × rate: at 0.4 it is −1, so w bounces. */
export function factor(rate: number) {
  return 1 - 5 * rate;
}

export const GOOD_STEPS = [1, 1.5, 1.75, 1.875] as const;
/** Official four losses, with the last two printed to 3 decimals in ai-h1 (0.656, 0.539). Exact values are 0.65625 and 0.5390625. */
export const GOOD_LOSSES = [3, 1.125, 0.65625, 0.5390625] as const;
export const BIG_STEPS = [4, 0, 4, 0] as const; // from w = 0: first step is 4, then 0, 4, 0
export const CLIMB_STEPS = [5, -2.5, 8.75] as const;
export const CLIMB_LOSSES = [23, 51.125, 114.40625] as const; // unit prints 23, 51.1, 114.4

export function tinyAfter(n: number, w = W0, rate = RATE_TINY) {
  return walk(w, rate, n).at(-1) ?? w;
}

export function levels(flags: { fourGood: boolean; bounced: boolean; crawled: boolean; formula?: boolean; oneStep?: boolean }) {
  return {
    l1: flags.fourGood || !!flags.formula,
    l2: flags.bounced,
    l3: flags.crawled || !!flags.oneStep,
  };
}
