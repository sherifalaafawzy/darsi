/**
 * Just enough location (applocate, code-m11-2).
 * Microbus stops 400 m apart: a fix is good enough if its error is at most half the gap (200 m).
 * Approximate permission is about 3 km², a radius of sqrt(3,000,000 / π) ≈ 977 m.
 * Plan A (high accuracy every 1 s, also in the background): 3,600 fixes, 540 KB, about 835 J an hour.
 * Plan B (balanced every 30 s, map open only): 120 fixes, 18 KB, 100 m error, tells the stops apart.
 */
export const GAP_M = 400;
export const HALF_GAP_M = 200;
export const FIX_BYTES = 150;
export const BATTERY_J = 55_440;
export const HIGH_GPS_J_HOUR = 835; // lesson figure (≈ 0.23 W × 3,600 s)
export const APPROX_KM2 = 3;

export type Accuracy = "high" | "balanced" | "approximate";
export type EveryS = 1 | 30 | 120;

export function errorM(accuracy: Accuracy): number {
  if (accuracy === "high") return 5;
  if (accuracy === "balanced") return 100;
  return Math.sqrt((APPROX_KM2 * 1_000_000) / Math.PI);
}

export function fixesAnHour(everyS: number): number {
  return Math.floor(3600 / everyS);
}

export function dataKbAnHour(fixes: number): number {
  return (fixes * FIX_BYTES) / 1000;
}

export function tellsStopsApart(accuracy: Accuracy): boolean {
  return errorM(accuracy) <= HALF_GAP_M;
}

/** Joules an hour for GPS. High + every second (GPS always on) uses the lesson's 835 J; otherwise GPS is mostly off. */
export function gpsJoulesAnHour(accuracy: Accuracy, everyS: number, running: boolean): number {
  if (!running) return 0;
  if (accuracy === "high" && everyS === 1) return HIGH_GPS_J_HOUR;
  if (accuracy === "high") return HIGH_GPS_J_HOUR * (1 / everyS);
  return 0; // balanced / approximate: GPS mostly off
}

export function batteryShare(j: number): number {
  return j / BATTERY_J;
}

export function isRunning(mapOpen: boolean, background: boolean): boolean {
  return mapOpen || background;
}

/** Fewest fixes that still tell the stops apart, with no background access: balanced, 30 s, map only. */
export function meetsGoal(accuracy: Accuracy, everyS: EveryS, background: boolean, mapOpen: boolean): boolean {
  return (
    mapOpen &&
    !background &&
    tellsStopsApart(accuracy) &&
    accuracy === "balanced" &&
    everyS === 30
  );
}

export const approxRadiusM = errorM("approximate");
