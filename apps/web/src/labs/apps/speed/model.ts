/**
 * Bandwidth or latency?: sending a job takes the time its data needs at the line's speed (bits ÷ bandwidth) plus a
 * round trip of latency for each request, one after another. A game update is one huge request; a game move is one tiny
 * one; a web page is thirty small requests in a row.
 */
export type Job = "update" | "move" | "page";
export const JOBS: Record<Job, { bits: number; requests: number }> = {
  update: { bits: 300 * 8 * 1_000_000, requests: 1 },
  move: { bits: 100 * 8, requests: 1 },
  page: { bits: 600 * 8 * 1_000, requests: 30 },
};
export type Server = "frankfurt" | "cairo";
export const BANDWIDTHS = [5, 20, 100] as const;
/** Round-trip time in ms to each server; Frankfurt gets slower when the Red Sea cable is cut. */
export const latency = (server: Server, cut: boolean) => (server === "cairo" ? 10 : cut ? 100 : 60);

export interface Timing { data: number; travel: number; total: number }
/** Seconds. */
export function time(job: Job, mbps: number, ms: number): Timing {
  const { bits, requests } = JOBS[job];
  const data = bits / (mbps * 1_000_000), travel = (requests * ms) / 1000;
  return { data, travel, total: data + travel };
}
/** The unit each job is shown in: a move is milliseconds, the others seconds. */
export const unit = (job: Job): "ms" | "s" => (job === "move" ? "ms" : "s");
/** The number shown for a time in seconds, in the job's unit: 120, 60, 0.5. */
export const shown = (job: Job, seconds: number) => (unit(job) === "ms" ? Math.round(seconds * 1000) : job === "page" ? Math.round(seconds * 10) / 10 : Math.round(seconds));
