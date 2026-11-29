/** Ping and traceroute for the Thursday lesson (cyber-h2 lesson 3) and for a lonely spike. Pure numbers, no words. */
export type Case = "thursday" | "spike";
export type Time = "evening" | "morning";

/** Ten pings to the home router: all come back, about 4 ms. */
export const ROUTER_PING: readonly number[] = [4, 3, 4, 5, 4, 4, 4, 3, 5, 4];

/** Ten pings to the server; -1 means no reply. */
export const SERVER_PING: Record<Case, Record<Time, readonly number[]>> = {
  thursday: {
    evening: [118, 131, 96, -1, 170, 122, 145, 101, 138, 149],
    morning: [58, 66, 61, 63, 59, 65, 60, 64, 62, 62],
  },
  spike: {
    evening: [21, 23, 22, 20, 24, 22, 21, 23, 22, 22],
    morning: [21, 23, 22, 20, 24, 22, 21, 23, 22, 22],
  },
};

/** Delay in ms at each hop: home router, the company's first router, its core, its international link, the server. */
export const HOPS: Record<Case, Record<Time, readonly number[]>> = {
  thursday: { evening: [4, 9, 12, 118, 130], morning: [4, 9, 12, 55, 62] },
  spike: { evening: [4, 9, 210, 14, 22], morning: [4, 9, 210, 14, 22] },
};

export interface PingStats { sent: number; lost: number; avg: number; min: number; max: number; jitter: number }

/** Lost, average, lowest, highest and jitter (the average change between one reply and the next, lost ones skipped). */
export function stats(times: readonly number[]): PingStats {
  const got = times.filter((t) => t >= 0);
  const change = got.slice(1).reduce((a, t, i) => a + Math.abs(t - got[i]), 0);
  return {
    sent: times.length,
    lost: times.length - got.length,
    avg: Math.round(got.reduce((a, t) => a + t, 0) / got.length),
    min: Math.min(...got),
    max: Math.max(...got),
    jitter: Math.round(change / Math.max(1, got.length - 1)),
  };
}

/** The first hop (1-based) where the delay jumps by 30 ms or more and no later hop is faster than it; null if there is none. */
export function firstJump(hops: readonly number[]): number | null {
  for (let i = 1; i < hops.length; i++) {
    if (hops[i] - hops[i - 1] >= 30 && hops.slice(i).every((h) => h >= hops[i])) return i + 1;
  }
  return null;
}
