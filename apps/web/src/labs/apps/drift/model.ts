/** Official “Rooftop pump through the seasons” figures from the school plan and iot-4-2 lesson 3. */

/** April training (v1): normal window scores 0.10–0.25, warning line 0.35. */
export const APRIL = { lowNormal: 0.10, highNormal: 0.25, line: 0.35 } as const;
/** Weekly average of normal at the last training, used by the retraining rule. */
export const LAST_TRAINING_AVERAGE = 0.18;
/** Re-learn when the weekly average moves more than this from the last training. */
export const RULE_MOVE = 0.1;

/** Twelve weekly averages of normal, April (week 1) to July (week 12). */
export const WEEKLY_AVERAGES = [0.17, 0.18, 0.18, 0.19, 0.18, 0.20, 0.22, 0.25, 0.29, 0.33, 0.36, 0.38] as const;
export const WEEKS = WEEKLY_AVERAGES.length;

/** July, after a week of July data is re-learned (v2). */
export const JULY = { average: 0.38, highestNewNormal: 0.45, newLine: 0.55 } as const;
/** False warnings a day on normal July running: 4 at the April line, none at the new line. */
export const FALSE_WARNINGS_A_DAY = { aprilLine: 4, newLine: 0 } as const;
/** A known fault: the worn bearing. */
export const WORN_BEARING = 0.74;

const r2 = (x: number) => Math.round(x * 100) / 100;

export function weeklyAverage(week: number): number {
  return WEEKLY_AVERAGES[Math.max(1, Math.min(WEEKS, week)) - 1]!;
}

/** How far a week's average has moved from the last training (rounded to hundredths). */
export function moved(week: number, from = LAST_TRAINING_AVERAGE): number {
  return r2(weeklyAverage(week) - from);
}

/** The retraining rule: re-learn when the weekly average moves more than 0.1. */
export function ruleFires(week: number): boolean {
  return Math.abs(moved(week)) > RULE_MOVE;
}

export function firstFiringWeek(): number {
  for (let w = 1; w <= WEEKS; w++) if (ruleFires(w)) return w;
  return 0;
}

/** Highest normal plus 0.1. */
export function lineFrom(highestNormal: number): number {
  return r2(highestNormal + 0.1);
}

export function warns(score: number, line: number): boolean {
  return score >= line;
}

/** False warnings a day on normal July running at the line in use. */
export function falseWarningsADay(line: number): number {
  return line === JULY.newLine ? FALSE_WARNINGS_A_DAY.newLine : FALSE_WARNINGS_A_DAY.aprilLine;
}

export interface Version { v: string; month: "April" | "July"; line: number }
export function versionLog(v2: boolean): Version[] {
  const log: Version[] = [{ v: "v1", month: "April", line: APRIL.line }];
  if (v2) log.push({ v: "v2", month: "July", line: JULY.newLine });
  return log;
}

export function levels(f: {
  ran: boolean; saw8: boolean; saw9: boolean;
  collected: boolean; relearned: boolean; newLine: boolean;
  bearingAfter: boolean; readLog: boolean;
}): { l1: boolean; l2: boolean; l3: boolean } {
  return {
    l1: f.ran && f.saw8 && f.saw9,
    l2: f.collected && f.relearned && f.newLine,
    l3: f.newLine && f.bearingAfter && f.readLog,
  };
}
