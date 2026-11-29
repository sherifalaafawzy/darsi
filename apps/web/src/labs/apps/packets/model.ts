/**
 * Packets: a voice note is cut into numbered packets and sent from Cairo to Jeddah. Routers pass each packet one hop
 * closer along the shortest working route; when a link is cut, later packets take the long way round, where a few arrive
 * out of order and one is lost. The receiver sorts by number, sees what is missing and asks for only that again.
 */
export type NodeId = "cairo" | "suez" | "jeddah" | "alex" | "hub" | "riyadh";
/** Every link, named "a-b" (the same name in both directions is not needed: tap the link as written here). */
export const LINKS: readonly (readonly [NodeId, NodeId])[] = [
  ["cairo", "suez"], ["suez", "jeddah"], ["cairo", "alex"], ["alex", "hub"], ["hub", "riyadh"], ["riyadh", "jeddah"],
];
export const linkId = (a: NodeId, b: NodeId) => `${a}-${b}`;

/** The fewest-hop route from Cairo to Jeddah using links that are not cut, or null. */
export function bestRoute(cut: ReadonlySet<string>): NodeId[] | null {
  const up = LINKS.filter(([a, b]) => !cut.has(linkId(a, b)));
  const prev = new Map<NodeId, NodeId | null>([["cairo", null]]);
  const queue: NodeId[] = ["cairo"];
  while (queue.length) {
    const cur = queue.shift()!;
    for (const [a, b] of up) {
      const next = a === cur ? b : b === cur ? a : null;
      if (next && !prev.has(next)) { prev.set(next, cur); queue.push(next); }
    }
  }
  if (!prev.has("jeddah")) return null;
  const out: NodeId[] = [];
  for (let n: NodeId | null = "jeddah"; n; n = prev.get(n) ?? null) out.unshift(n);
  return out;
}
export const hops = (r: NodeId[]) => r.length - 1;

export interface Case {
  id: "voice" | "photo";
  total: number;
  /** How many packets go in the first burst (the rest follow with "Send the rest"). */
  first: number;
  /** On a route of three or more hops these pairs arrive swapped and these packets are lost. */
  swaps: [number, number][];
  lost: number[];
  /** Packets lost on any route the first time (a busy link). */
  busy: number[];
}
export const CASES: Case[] = [
  { id: "voice", total: 20, first: 8, swaps: [[9, 10], [16, 17]], lost: [15], busy: [] },
  { id: "photo", total: 5, first: 5, swaps: [], lost: [], busy: [3] },
];

export interface Burst { packets: number[]; hops: number; arrived: number[]; lost: number[] }
export interface Run { sent: number; got: number[]; bursts: Burst[] }
export const start = (): Run => ({ sent: 0, got: [], bursts: [] });

/** Sends these packets over the best route. `again`: packets asked for a second time get through. */
export function transmit(c: Case, packets: number[], cut: ReadonlySet<string>, again: boolean): Burst {
  const route = bestRoute(cut);
  if (!route) return { packets, hops: 0, arrived: [], lost: packets };
  const h = hops(route), long = h >= 3 && !again;
  const lost = packets.filter((p) => !again && (c.busy.includes(p) || (long && c.lost.includes(p))));
  const arrived = packets.filter((p) => !lost.includes(p));
  if (long) for (const [a, b] of c.swaps) { const i = arrived.indexOf(a), j = arrived.indexOf(b); if (i >= 0 && j >= 0) [arrived[i], arrived[j]] = [arrived[j], arrived[i]]; }
  return { packets, hops: h, arrived, lost };
}

export const missing = (r: Run) => Array.from({ length: r.sent }, (_, i) => i + 1).filter((p) => !r.got.includes(p));
export const complete = (c: Case, r: Run) => r.sent === c.total && missing(r).length === 0;
/** True when the packets that arrived came in an order different from their numbers. */
export const shuffled = (r: Run) => r.got.some((p, i) => i > 0 && p < r.got[i - 1]);

/** "Send": the first burst, then the rest. */
export function send(c: Case, r: Run, cut: ReadonlySet<string>): Run {
  if (r.sent >= c.total) return r;
  const to = r.sent === 0 ? c.first : c.total;
  const b = transmit(c, Array.from({ length: to - r.sent }, (_, i) => r.sent + i + 1), cut, false);
  return { sent: to, got: [...r.got, ...b.arrived], bursts: [...r.bursts, b] };
}
/** "Ask again": the receiver asks for exactly the numbers it is missing. */
export function ask(c: Case, r: Run, cut: ReadonlySet<string>): Run {
  const m = missing(r);
  if (!m.length) return r;
  const b = transmit(c, m, cut, true);
  return { ...r, got: [...r.got, ...b.arrived], bursts: [...r.bursts, b] };
}
