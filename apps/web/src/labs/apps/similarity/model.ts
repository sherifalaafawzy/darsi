/** Official vectors from ai-m1, ai-h1 and ai-3-2. */
export type Vec = readonly [number, number];
export type Measure = "distance" | "cosine";

export const MONA: Vec = [2, 1];
export const KARIM_UNI: Vec = [4, 2];
export const HANA: Vec = [1, 2];
export const YOU: Vec = [40, 10];
export const KARIM_SCHOOL: Vec = [80, 20];
export const SARA: Vec = [20, 40];

export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1];
export const norm = (a: Vec) => Math.sqrt(dot(a, a));
export const distance = (a: Vec, b: Vec) => norm([a[0] - b[0], a[1] - b[1]]);
export const cosine = (a: Vec, b: Vec) => {
  const d = norm(a) * norm(b);
  return d ? dot(a, b) / d : 0;
};
export const scale = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k];

/** Two-decimal figures as the units print them (2.24, 1.41, 0.80, 1.00, 0.65). */
export const r2 = (x: number) => Math.round(x * 100 + Number.EPSILON) / 100;
/** One-decimal figures (36.1, 123.7). */
export const r1 = (x: number) => Math.round(x * 10 + Number.EPSILON) / 10;

export function uniTable(karim: Vec = KARIM_UNI, hana: Vec = HANA, mona: Vec = MONA) {
  return {
    karim: { distance: r2(distance(mona, karim)), cosine: r2(cosine(mona, karim)) },
    hana: { distance: r2(distance(mona, hana)), cosine: r2(cosine(mona, hana)) },
  };
}

export function schoolTable(you: Vec = YOU, karim: Vec = KARIM_SCHOOL, sara: Vec = SARA) {
  return {
    karim: { distance: r1(distance(you, karim)), cosine: r2(cosine(you, karim)) },
    sara: { distance: r1(distance(you, sara)), cosine: r2(cosine(you, sara)) },
  };
}

/** Nearer than Karim by distance, but less alike than Hana by cosine. */
export function nearButNotAlike(you: Vec, mona: Vec = MONA, karim: Vec = KARIM_UNI, hana: Vec = HANA) {
  return distance(mona, you) < distance(mona, karim) && cosine(mona, you) < cosine(mona, hana);
}

export function rank<T extends { id: string; vec: Vec }>(origin: Vec, people: T[], measure: Measure): T[] {
  return [...people].sort((a, b) => (measure === "distance"
    ? distance(origin, a.vec) - distance(origin, b.vec)
    : cosine(origin, b.vec) - cosine(origin, a.vec)));
}

export function levels(flags: { readTable: boolean; scaled: boolean; near: boolean; doubled?: boolean; sara90?: boolean }) {
  return { l1: flags.readTable, l2: flags.scaled || !!flags.doubled, l3: flags.near || !!flags.sara90 };
}
