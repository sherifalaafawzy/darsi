/**
 * Reminders and background work (appwork, code-m11-1).
 * Polling every 5 minutes is raised to WorkManager's 15-minute minimum (96 wake-ups a day).
 * Each wake-up costs 1 s at 1.2 W plus an 8 s radio tail at 0.6 W = 6 J, and about 2 KB.
 * A 4,000 mAh battery holds 55,440 J. A high-priority push at 7:55 is delivered at once, even in Doze.
 */
export const BATTERY_J = 55_440;
export const PERIODIC_MIN = 15;
export const JOULES_PER_WAKE = 1 * 1.2 + 8 * 0.6; // 6
export const KB_PER_WAKE = 2;
export const TARGET_MIN = 8 * 60; // 8:00
export const GOAL_WINDOW_MIN = 5;
export const GOAL_BATTERY = 0.001; // 0.1%

export type Plan = "poll5" | "push2" | "local8" | "priority755";
export type Phone = "awake" | "dozing";
export type Notices = "yes" | "no";

export function runsPerDay(everyMin: number): number {
  return Math.floor(1440 / Math.max(everyMin, PERIODIC_MIN));
}

export function wakeupsADay(plan: Plan): number {
  if (plan === "poll5") return runsPerDay(5);
  if (plan === "push2") return 2;
  if (plan === "priority755") return 1;
  return 0; // local reminder uses no network
}

export function joules(wakeups: number): number {
  return wakeups * JOULES_PER_WAKE;
}

export function batteryShare(j: number): number {
  return j / BATTERY_J;
}

export function dataKb(wakeups: number): number {
  return wakeups * KB_PER_WAKE;
}

/** Minutes since midnight when the reminder appears, or null if it never does. */
export function arrivesAt(plan: Plan, phone: Phone, notices: Notices): number | null {
  if (notices === "no") return null;
  if (plan === "local8") return phone === "dozing" ? 8 * 60 + 47 : TARGET_MIN;
  if (plan === "priority755") return 7 * 60 + 55; // high-priority, even in Doze
  if (plan === "push2") return null; // news arrives sometime, not at 8:00
  // Periodic work on a dozing phone waits for a maintenance window past 8:00.
  return phone === "dozing" ? 8 * 60 + 47 : TARGET_MIN;
}

export function withinFiveOfEight(at: number | null): boolean {
  return at !== null && Math.abs(at - TARGET_MIN) <= GOAL_WINDOW_MIN;
}

export function meetsGoal(plan: Plan, phone: Phone, notices: Notices): boolean {
  if (phone !== "dozing") return false;
  const at = arrivesAt(plan, phone, notices);
  return withinFiveOfEight(at) && batteryShare(joules(wakeupsADay(plan))) < GOAL_BATTERY;
}

export function fmtTime(min: number | null): string | null {
  if (min === null) return null;
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
