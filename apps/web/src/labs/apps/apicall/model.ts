/**
 * Loading, empty or failed? (apicall, code-m10-2).
 * GET /deliveries?day=today: a 500-byte request, a 12 KB JSON answer and 0.3 s on the server.
 * Time = 3 round trips + server time + upload + download.
 * 3G (0.2 s RTT, 1 Mbps up, 2 Mbps down): 0.6 + 0.3 + 0.004 + 0.048 = 0.95 s.
 * 2G (0.6 s, 100 kbps up, 200 kbps down): 1.8 + 0.3 + 0.04 + 0.48 = 2.62 s.
 * On the metro no answer comes, so a 10 s timeout ends the wait. A silent retry adds another 10 s.
 * Hide loading + errors as an empty list + silent retry: 20 s of white, then “No deliveries”.
 * The fixed app shows Loading at 0 s and, at 10 s, “No connection. Showing nothing new. Retry”.
 */
export type Network = "3g" | "2g" | "metro";
export type Phase = "idle" | "white" | "loading" | "data" | "empty" | "error";

export const TIMEOUT_S = 10;
export const TIME_3G = 0.95;
export const TIME_2G = 2.62;
export const REQ_BYTES = 500;
export const RES_BYTES = 12_000;
export const SERVER_S = 0.3;

export type Flags = { hideLoading: boolean; emptyOnError: boolean; silentRetry: boolean };

export const DEFAULT_FLAGS: Flags = { hideLoading: false, emptyOnError: false, silentRetry: false };
export const BAD_FLAGS: Flags = { hideLoading: true, emptyOnError: true, silentRetry: true };

export function loadTime(network: Network): number {
  if (network === "3g") return TIME_3G;
  if (network === "2g") return TIME_2G;
  return TIMEOUT_S;
}

export type Outcome = { phase: Phase; at: number; label: "data" | "empty" | "error" };

/** What the screen shows at time t seconds after Load, and the final outcome. */
export function outcome(network: Network, flags: Flags): Outcome {
  if (network !== "metro") {
    return { phase: "data", at: loadTime(network), label: "data" };
  }
  const wait = flags.silentRetry ? TIMEOUT_S * 2 : TIMEOUT_S;
  if (flags.emptyOnError) return { phase: "empty", at: wait, label: "empty" };
  return { phase: "error", at: wait, label: "error" };
}

export function phaseAt(network: Network, flags: Flags, t: number): Phase {
  if (t < 0) return "idle";
  const end = outcome(network, flags);
  if (t >= end.at) return end.phase;
  if (network === "metro" && flags.hideLoading) return "white";
  return "loading";
}

export function isWhiteThenEmpty(network: Network, flags: Flags): boolean {
  const o = outcome(network, flags);
  return network === "metro" && flags.hideLoading && flags.emptyOnError && flags.silentRetry && o.at === 20 && o.phase === "empty";
}

export function isFixedMetro(network: Network, flags: Flags): boolean {
  const o = outcome(network, flags);
  return network === "metro" && !flags.hideLoading && !flags.emptyOnError && !flags.silentRetry && o.at === TIMEOUT_S && o.phase === "error";
}

export function meetsGoal(saw3g: boolean, saw2g: boolean, sawBad: boolean, sawFixed: boolean): boolean {
  return saw3g && saw2g && sawBad && sawFixed;
}
