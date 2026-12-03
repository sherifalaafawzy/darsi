/** Official Rooftop-pump and Learning-normal figures from the school plan and iot-h2-3 / iot-m11-4. */

export type CaseId = "pump" | "learn";
export type PumpPlay = "none" | "dry" | "bearing" | "pipe";
export type LearnShow = "none" | "dry" | "bearing" | "healthy";
export type KeepPct = 95 | 99;

/** Ten normal-week window scores. Highest is 0.25. */
export const NORMAL_WEEK = [0.12, 0.18, 0.10, 0.22, 0.15, 0.20, 0.14, 0.25, 0.17, 0.13] as const;
export const LINE_DEFAULT = 0.5;
export const LINE_MIN = 0.1;
export const LINE_MAX = 0.9;
export const LINE_STEP = 0.01;

export const PUMP_BEFORE = { dry: 0.58, bearing: 0.74, pipe: 0.45 } as const;
/** After re-learning with a day of the new pipe. */
export const PUMP_AFTER = { dry: 0.55, bearing: 0.70, pipe: 0.20, highestNormal: 0.27, suggested: 0.37 } as const;

export function highestNormal(week: readonly number[]): number {
  return Math.max(...week);
}

export function pumpScore(play: Exclude<PumpPlay, "none">, relearned: boolean): number {
  return relearned ? PUMP_AFTER[play] : PUMP_BEFORE[play];
}

export function pumpWarns(play: Exclude<PumpPlay, "none">, relearned: boolean, line: number): boolean {
  return pumpScore(play, relearned) >= line;
}

export const TRAIN_ERROR = 0.53;

/**
 * Home 9’s 20 held-out normal errors, from 0.42 to 1.36.
 * The 95th percentile is the 19th smallest (position round(20 × 0.95) − 1 = 18): 0.92.
 * The 99th percentile is the 20th (position 19): 1.36.
 */
export const HOME9_ERRORS = [
  0.42, 0.44, 0.47, 0.49, 0.51, 0.53, 0.55, 0.58, 0.60, 0.63,
  0.66, 0.70, 0.74, 0.78, 0.82, 0.86, 0.89, 0.91, 0.92, 1.36,
] as const;

export function percentile(values: readonly number[], pct: number): number {
  const xs = [...values].sort((a, b) => a - b);
  const i = Math.round(xs.length * (pct / 100)) - 1;
  return xs[Math.max(0, Math.min(xs.length - 1, i))]!;
}

export function warningLine(keep: KeepPct, home = HOME9_ERRORS): number {
  return percentile(home, keep);
}

export const DRY_RUNS = [11.63, 10.88] as const;
export const WORN_BEARING = [48.85, 60.31, 48.97] as const;
/** A healthy window from home 12, and Nour’s healthy motor. */
export const HOME12_SAMPLE = 1.00;
export const NOUR_SAMPLE = 6.44;
export const CATCH = {
  dry: [80, 80] as const,
  bearing: [80, 80] as const,
  home12_95: [2, 20] as const,
  home12_99: [0, 20] as const,
  nour: [20, 20] as const,
};

export function flagged(error: number, line: number): boolean {
  return error >= line;
}

export function levels(flags: {
  readWeek: boolean; setAboveHighest: boolean; playedDry: boolean; playedBearing: boolean; playedPipe: boolean;
  relearned: boolean; dryAfter: boolean; bearingAfter: boolean; pipeQuiet: boolean;
  trained: boolean; line95: boolean; showedDry: boolean; showedBearing: boolean; showedHealthy: boolean; line99: boolean;
}): { l1: boolean; l2: boolean; l3: boolean } {
  return {
    l1: flags.readWeek && flags.setAboveHighest && flags.playedDry && flags.playedBearing && flags.playedPipe,
    l2: flags.relearned && flags.dryAfter && flags.bearingAfter && flags.pipeQuiet,
    l3: flags.trained && flags.line95 && flags.showedDry && flags.showedBearing && flags.showedHealthy && flags.line99,
  };
}
