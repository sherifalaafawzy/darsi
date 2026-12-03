/** Official marks and z-scores from ai-h2. */
export const ARABIC = { mean: 17, sd: 1, you: 18 } as const;
export const MATHS = { mean: 30, sd: 5, you: 40 } as const;

export function z(value: number, mean: number, sd: number) {
  return sd ? (value - mean) / sd : 0;
}

export const YOU_Z = { arabic: 1, maths: 2 } as const;
/** A maths mark that stands out exactly as much as Arabic 18 (z = 1) is 35. */
export const MATHS_LIKE_ARABIC_18 = MATHS.mean + MATHS.sd * YOU_Z.arabic;

export type Pupil = { id: "you" | "mona" | "omar" | "laila"; arabic: number; maths: number };
export const PUPILS: Pupil[] = [
  { id: "you", arabic: 18, maths: 40 },
  { id: "mona", arabic: 19, maths: 32 },
  { id: "omar", arabic: 16, maths: 38 },
  { id: "laila", arabic: 17, maths: 30 },
];

export function rawTotal(p: Pupil) {
  return p.arabic + p.maths;
}
export function zTotal(p: Pupil) {
  return z(p.arabic, ARABIC.mean, ARABIC.sd) + z(p.maths, MATHS.mean, MATHS.sd);
}
export function rank(pupils: Pupil[], mode: "raw" | "z") {
  const score = mode === "raw" ? rawTotal : zTotal;
  return [...pupils].sort((a, b) => score(b) - score(a));
}

/** Official raw totals 58, 51, 54, 47 and z totals 3.0, 2.4, 0.6, 0.0. */
export const RAW_TOTALS = { you: 58, mona: 51, omar: 54, laila: 47 } as const;
export const Z_TOTALS = { you: 3.0, mona: 2.4, omar: 0.6, laila: 0.0 } as const;

/** Nearest-text example: length (characters) vs digit count, so the wide feature would swamp the other. */
export type Text = { id: string; length: number; digits: number };
export const TEXTS: Text[] = [
  { id: "advert", length: 30, digits: 8 },
  { id: "note", length: 80, digits: 3 },
  { id: "letter", length: 200, digits: 1 },
];
export const QUERY: Text = { id: "new", length: 60, digits: 7 };

export function meanSd(xs: number[]) {
  const mean = xs.reduce((s, x) => s + x, 0) / xs.length;
  const sd = Math.sqrt(xs.reduce((s, x) => s + (x - mean) ** 2, 0) / xs.length);
  return { mean, sd };
}
export function textFeatures(texts: Text[]) {
  const L = meanSd(texts.map((t) => t.length));
  const D = meanSd(texts.map((t) => t.digits));
  return { length: L, digits: D };
}
export function dist(a: Text, b: Text, mode: "raw" | "standardised", stats = textFeatures(TEXTS)) {
  const ax = mode === "raw" ? [a.length, a.digits] : [z(a.length, stats.length.mean, stats.length.sd), z(a.digits, stats.digits.mean, stats.digits.sd)];
  const bx = mode === "raw" ? [b.length, b.digits] : [z(b.length, stats.length.mean, stats.length.sd), z(b.digits, stats.digits.mean, stats.digits.sd)];
  return Math.sqrt((ax[0] - bx[0]) ** 2 + (ax[1] - bx[1]) ** 2);
}
export function nearest(query: Text, texts: Text[], mode: "raw" | "standardised") {
  const stats = textFeatures(texts);
  return [...texts].sort((a, b) => dist(query, a, mode, stats) - dist(query, b, mode, stats))[0];
}

export function levels(flags: { readZ: boolean; oneScale: boolean; swapped: boolean; neighbourChanged: boolean }) {
  return { l1: flags.readZ && flags.oneScale, l2: flags.swapped, l3: flags.neighbourChanged };
}
