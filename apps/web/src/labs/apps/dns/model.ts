/**
 * Names and numbers: a phone asks its resolver for the address behind a name. A resolver with no saved answer asks the
 * root, the .example servers and the site's own name server (about 110 ms), then saves the answer for its TTL; a saved
 * answer comes back in about 5 ms until the TTL runs out, even if the address has changed since.
 * All addresses are from the ranges set aside for examples (RFC 5737).
 */
export const OLD = "198.51.100.7", NEW = "203.0.113.25", LOOKALIKE = "192.0.2.66";
export const NAMES = ["bakery-hoda.example", "bakery-h0da.example"] as const;
export type Name = (typeof NAMES)[number];
export type Who = "you" | "friend";
export const SAVED_MS = 5, ASKED_MS = 110;
export const TTLS = [300, 3600, 86400] as const;

export interface Saved { addr: string; at: number; ttl: number }
export interface World { changedAt: number | null; cache: Record<Who, Partial<Record<Name, Saved>>> }
export const fresh = (): World => ({ changedAt: null, cache: { you: {}, friend: {} } });

/** What the bakery's own name server would say at minute t (minutes since midnight). */
export const trueAddr = (name: Name, w: World, t: number) => (name === "bakery-h0da.example" ? LOOKALIKE : w.changedAt !== null && t >= w.changedAt ? NEW : OLD);
/** The saved answer, if it is still good at minute t (TTL in seconds). */
export const saved = (w: World, who: Who, name: Name, t: number) => {
  const s = w.cache[who][name];
  return s && t >= s.at && t * 60 < s.at * 60 + s.ttl ? s : undefined;
};
/** The minute a saved answer runs out. */
export const expires = (s: Saved) => s.at + s.ttl / 60;

export interface Answer { addr: string; fromSaved: boolean; ms: number; stale: boolean; expires: number; steps: ("saved" | "root" | "tld" | "name")[] }
export function lookup(w: World, who: Who, name: Name, t: number, ttl: number): { world: World; answer: Answer } {
  const s = saved(w, who, name, t);
  if (s) return { world: w, answer: { addr: s.addr, fromSaved: true, ms: SAVED_MS, stale: s.addr !== trueAddr(name, w, t), expires: expires(s), steps: ["saved"] } };
  const addr = trueAddr(name, w, t), entry: Saved = { addr, at: t, ttl };
  return {
    world: { ...w, cache: { ...w.cache, [who]: { ...w.cache[who], [name]: entry } } },
    answer: { addr, fromSaved: false, ms: ASKED_MS, stale: false, expires: expires(entry), steps: ["root", "tld", "name"] },
  };
}
/** The first minute at or after t when this resolver would ask again (and so see the real address). */
export const nextFresh = (w: World, who: Who, name: Name, t: number) => { const s = saved(w, who, name, t); return s ? Math.ceil(expires(s)) : t; };
