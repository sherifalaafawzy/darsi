/** Official natural-frequency tree from ai-h2 and ai-3-2, out of 1,000 texts. */
export const TOTAL = 1000;
export const CATCH = 0.9;
export const DEFAULT_BASE = 1 / 10;
export const DEFAULT_FAR = 0.1;

export function tree(base: number, catchRate = CATCH, far = DEFAULT_FAR, total = TOTAL) {
  const spam = Math.round(total * base);
  const normal = total - spam;
  const caught = Math.round(spam * catchRate);
  const falseAlarms = Math.round(normal * far);
  const flagged = caught + falseAlarms;
  const reliable = flagged ? caught / flagged : 0;
  return { total, spam, normal, caught, falseAlarms, flagged, reliable };
}

/** Rounded the way the units print them: 50%, 8%, 90%, 91%. */
export function pct(reliable: number) {
  return Math.round(reliable * 100);
}

export const BASE_1_IN_10 = tree(1 / 10); // 180 flagged, 90 spam, 50%
export const BASE_1_IN_100 = tree(1 / 100); // 108 flagged, 9 spam, ~8%
export const BASE_1_IN_2 = tree(1 / 2); // 500 flagged, 450 spam, 90%
export const FAR_1_PCT = tree(1 / 10, CATCH, 0.01); // 99 flagged, 91%

/** Bayes' rule: P(spam | flagged) = P(flagged | spam) × P(spam) / P(flagged). */
export function bayes(base: number, catchRate = CATCH, far = DEFAULT_FAR) {
  const pFlag = catchRate * base + far * (1 - base);
  return pFlag ? (catchRate * base) / pFlag : 0;
}

export function isReliable(t: { reliable: number }, target = 0.9, eps = 0.005) {
  return Math.abs(t.reliable - target) <= eps;
}

export function levels(flags: { readDefault: boolean; seenRare: boolean; seenCommon: boolean; seenFar1?: boolean; twoReliable?: boolean; pupilsBase?: boolean }) {
  return {
    l1: flags.readDefault,
    l2: flags.seenRare && flags.seenCommon,
    l3: !!flags.seenFar1 || !!flags.twoReliable || !!flags.pupilsBase,
  };
}
