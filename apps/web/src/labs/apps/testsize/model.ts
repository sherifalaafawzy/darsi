/** Official test-size figures from ai-h2: 18 of 20, true accuracy 85%, friend 85 of 100. */
export const YOUR_HITS = 18;
export const YOUR_N = 20;
export const FRIEND_HITS = 85;
export const FRIEND_N = 100;
export const TRUE_P = 0.85;
export const RUNS = 100;

export function margin(p: number, n: number) {
  if (n <= 0) return 0;
  return 2 * Math.sqrt((p * (1 - p)) / n);
}
export function interval(hits: number, n: number) {
  const p = hits / n;
  const m = margin(p, n);
  const low = Math.max(0, p - m);
  const high = Math.min(1, p + m);
  return { p, margin: m, low, high, lowPct: Math.round(low * 100), highPct: Math.round(high * 100), marginPct: Math.round(m * 100) };
}

export const YOUR_INTERVAL = interval(YOUR_HITS, YOUR_N); // ±13, 77–100%
export const FRIEND_INTERVAL = interval(FRIEND_HITS, FRIEND_N); // ±7, 78–92%

export function logGamma(z: number): number {
  // Lanczos approximation, enough for n up to a few hundred.
  const p = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  z -= 1;
  let x = 0.99999999999980993;
  for (let i = 0; i < p.length; i++) x += p[i] / (z + i + 1);
  const t = z + p.length - 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}
export function logComb(n: number, k: number) {
  if (k < 0 || k > n) return -Infinity;
  return logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1);
}
export function binomPmf(n: number, k: number, p: number) {
  if (k < 0 || k > n) return 0;
  if (p <= 0) return k === 0 ? 1 : 0;
  if (p >= 1) return k === n ? 1 : 0;
  return Math.exp(logComb(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
}
/** P(X ≥ k) for X ~ Binomial(n, p). */
export function binomAtLeast(n: number, k: number, p: number) {
  let s = 0;
  for (let i = k; i <= n; i++) s += binomPmf(n, i, p);
  return s;
}
/** P(score ≥ target), i.e. X ≥ ceil(target × n − ε). */
export function atLeastRate(n: number, p: number, target = 0.9) {
  const k = Math.ceil(target * n - 1e-12);
  return { k, p: binomAtLeast(n, k, p) };
}

export const P_18_OF_20 = binomAtLeast(YOUR_N, YOUR_HITS, TRUE_P); // exactly 0.40 as the unit prints it

/** Smallest n such that an 85% filter scores 90% or more in fewer than 1 run in 20. */
export function smallestN(p = TRUE_P, target = 0.9, cap = 0.05, from = 1, to = 400) {
  for (let n = from; n <= to; n++) {
    if (atLeastRate(n, p, target).p < cap) return n;
  }
  return to;
}

export const SMALLEST_N = 118;

/** Mulberry32, so “Run 100 tests” is repeatable in tests when a seed is passed. */
export function mulberry(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6D2B79F5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
export function binomDraw(n: number, p: number, rnd: () => number) {
  let k = 0;
  for (let i = 0; i < n; i++) if (rnd() < p) k++;
  return k;
}
export function runTests(n: number, p: number, runs = RUNS, seed = 1) {
  const rnd = mulberry(seed);
  const hits = Array.from({ length: runs }, () => binomDraw(n, p, rnd));
  const k = YOUR_HITS; // “18 or more” is the official readout at n = 20; for other n, “90% or more”.
  const thresh = n === YOUR_N ? k : Math.ceil(0.9 * n - 1e-12);
  const count = hits.filter((h) => h >= thresh).length;
  return { hits, thresh, count, rate: count / runs };
}

export function levels(flags: { ran20: boolean; read18: boolean; ran200: boolean; twoModels: boolean; foundSmallest?: boolean }) {
  return { l1: flags.ran20 && flags.read18, l2: flags.ran200, l3: flags.twoModels || !!flags.foundSmallest };
}
