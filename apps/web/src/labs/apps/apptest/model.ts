/**
 * Mark as delivered (apptest, code-m12-3).
 * The first “Saved” test waits 300 ms, then looks for the word. On a fast laptop the save
 * finishes in 180 ms, so the test is green. On a CI emulator it takes 800 ms, so the same
 * test turns red. Skipping it lets a real bug ship: the button did not wait for the outbox.
 * Waiting for “Saved” with a 2,000 ms timeout stays green on both machines, and a fake
 * repository finishes at once. The wait still catches a broken button (the save never comes).
 * Lengthening a fixed wait to 2,000 ms still fails if you later add a spinner that never
 * settles: pumpAndSettle times out on an indeterminate indicator.
 */
export type Machine = "laptop" | "emulator";
export type Wait = "fixed300" | "fixed2000" | "waitSaved" | "pumpAndSettle";
export type Verdict = "green" | "red" | "skipped";

export const LAPTOP_MS = 180;
export const EMULATOR_MS = 800;
export const SHORT_WAIT = 300;
export const LONG_WAIT = 2000;

export function saveAtMs(machine: Machine, fakeRepo: boolean, broken: boolean): number | null {
  if (broken) return null;
  if (fakeRepo) return 0;
  return machine === "laptop" ? LAPTOP_MS : EMULATOR_MS;
}

export function testVerdict(opts: {
  machine: Machine;
  wait: Wait;
  fakeRepo: boolean;
  broken: boolean;
  skip: boolean;
  spinner: boolean;
}): Verdict {
  if (opts.skip) return "skipped";
  if (opts.wait === "pumpAndSettle" && opts.spinner) return "red";
  const saved = saveAtMs(opts.machine, opts.fakeRepo, opts.broken);
  const budget = opts.wait === "fixed300" ? SHORT_WAIT : LONG_WAIT;
  return saved != null && saved <= budget ? "green" : "red";
}

export function bugShipped(broken: boolean, verdict: Verdict): boolean {
  return broken && (verdict === "skipped" || verdict === "green");
}

export function bugCaught(broken: boolean, verdict: Verdict): boolean {
  return broken && verdict === "red";
}

export function isGreen(verdict: Verdict): boolean {
  return verdict === "green";
}

/** Green on the emulator, the outbox bug caught, no skipped tests, waiting for Saved. */
export function meetsGoal(opts: {
  wait: Wait;
  fakeRepo: boolean;
  skip: boolean;
  spinner: boolean;
  seenCaught: boolean;
}): boolean {
  if (opts.wait !== "waitSaved" || opts.skip || !opts.fakeRepo || !opts.seenCaught) return false;
  const onCi = testVerdict({ machine: "emulator", wait: opts.wait, fakeRepo: opts.fakeRepo, broken: false, skip: false, spinner: opts.spinner });
  return onCi === "green";
}
