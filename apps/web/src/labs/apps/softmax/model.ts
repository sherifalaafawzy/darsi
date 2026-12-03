/** Official message-sorter scores and calibration counts from ai-h2. */
export const E = 2.718;
export const SCORES = { scam: 1.5, advert: 0.5, personal: 0 } as const;
export const LABELS = ["scam", "advert", "personal"] as const;
export type Label = (typeof LABELS)[number];

export function expApprox(x: number, e = E) {
  return e ** x;
}

export function softmax(scores: readonly number[], temperature = 1, e = E): number[] {
  const t = temperature <= 0 ? Number.EPSILON : temperature;
  const exps = scores.map((s) => expApprox(s / t, e));
  const total = exps.reduce((a, b) => a + b, 0);
  return exps.map((v) => v / total);
}

export function officialWorking(temperature = 1) {
  const scores = LABELS.map((k) => SCORES[k]);
  const scaled = scores.map((s) => s / (temperature || 1));
  const exps = scaled.map((s) => expApprox(s));
  const total = exps.reduce((a, b) => a + b, 0);
  const shares = exps.map((v) => v / total);
  return { scores, scaled, exps, total, shares, pct: shares.map((s) => Math.round(s * 100)) };
}

/** Official printed powers and total at temperature 1, using e ≈ 2.718. */
export const WORK_E = [4.48, 1.65, 1] as const;
export const WORK_TOTAL = 7.13;
export const PCT_T1 = [63, 23, 14] as const;
export const PCT_T2 = [48, 29, 23] as const;
/** Scam at temperature 0.5 is “about 84%”. */
export const SCAM_T05 = 84;
/** Scam drops below half at about 1.8. */
export const HALF_TEMP = 1.8;

export function order(scores: readonly number[], temperature = 1) {
  const p = softmax(scores, temperature);
  return [...p.keys()].sort((a, b) => p[b] - p[a]);
}

export const WEATHER = { name: "weather", said: 70, days: 20, rained: 14 } as const;
export const OVERSURE = { name: "oversure", said: 90, days: 20, rained: 12 } as const;
export function calibrated(said: number, days: number, rained: number) {
  return { actual: (rained / days) * 100, honest: rained / days === said / 100 };
}

export function levels(flags: { shownWork: boolean; seenHot: boolean; seenCold: boolean; checked: boolean; belowHalf?: boolean }) {
  return {
    l1: flags.shownWork,
    l2: flags.seenHot && flags.seenCold,
    l3: flags.checked || !!flags.belowHalf,
  };
}
