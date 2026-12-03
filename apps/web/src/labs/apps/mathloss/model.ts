/** Official misses and bus delays from ai-h1. */
export const A_MISSES = [1, -1, 1, -1, 4] as const;
export const B_MISSES = [2, -2, 2, -2, 1] as const;
export const BUSES = [2, 3, 3, 4, 18] as const;
export const BUSES_NO18 = [2, 3, 3, 4] as const;

export function mae(errors: readonly number[]) {
  return errors.reduce((s, e) => s + Math.abs(e), 0) / errors.length;
}
export function mse(errors: readonly number[]) {
  return errors.reduce((s, e) => s + e * e, 0) / errors.length;
}
export function mean(xs: readonly number[]) {
  return xs.reduce((s, x) => s + x, 0) / xs.length;
}
export function median(xs: readonly number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
/** The single guess with the smallest MAE is the median; with the smallest MSE, the mean. */
export function bestGuess(values: readonly number[], kind: "absolute" | "squared") {
  return kind === "absolute" ? median(values) : mean(values);
}
export function guessErrors(values: readonly number[], guess: number) {
  return values.map((v) => guess - v);
}

export const A_MAE = 1.6;
export const A_MSE = 4.0;
export const B_MAE = 1.8;
export const B_MSE = 3.4;

/** Stretch A's four-star miss, as “Make the big miss bigger” does. */
export function biggerMiss(errors: readonly number[], extra = 2): number[] {
  const i = errors.reduce((best, e, j, a) => (Math.abs(e) > Math.abs(a[best]) ? j : best), 0);
  return errors.map((e, j) => (j === i ? e + Math.sign(e || 1) * extra : e));
}

export function levels(flags: { seenAbs: boolean; seenSq: boolean; bigger: boolean; bottomWith: boolean; bottomWithout: boolean }) {
  return {
    l1: flags.seenAbs && flags.seenSq,
    l2: flags.bigger,
    l3: flags.bottomWith && flags.bottomWithout,
  };
}
