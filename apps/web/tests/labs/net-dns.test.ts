import { ASKED_MS, expires, fresh, lookup, NEW, OLD, saved, SAVED_MS, trueAddr } from "../../src/labs/apps/dns/model";

const m = (h: number, min: number) => h * 60 + min;
const bakery = "bakery-hoda.example", alike = "bakery-h0da.example";

describe("Names and numbers", () => {
  it("a first lookup at 19:40 asks the root, .example and the bakery, takes 110 ms and is saved until 20:40", () => {
    const r = lookup(fresh(), "you", bakery, m(19, 40), 3600);
    expect(r.answer.steps).toEqual(["root", "tld", "name"]);
    expect(r.answer.ms).toBe(ASKED_MS);
    expect(r.answer.addr).toBe(OLD);
    expect(expires(r.world.cache.you[bakery]!)).toBe(m(20, 40));
  });

  it("after the change at 20:00, You still get the old address from memory in 5 ms at 20:10 and Friend gets the new one in 110 ms", () => {
    let w = lookup(fresh(), "you", bakery, m(19, 40), 3600).world;
    w = { ...w, changedAt: m(20, 0) };
    const you = lookup(w, "you", bakery, m(20, 10), 3600);
    expect(you.answer).toMatchObject({ addr: OLD, fromSaved: true, ms: SAVED_MS, stale: true });
    const friend = lookup(you.world, "friend", bakery, m(20, 10), 3600);
    expect(friend.answer).toMatchObject({ addr: NEW, fromSaved: false, ms: ASKED_MS, stale: false });
  });

  it("the first minute You get the new address is 20:40, when the TTL runs out", () => {
    let w = lookup(fresh(), "you", bakery, m(19, 40), 3600).world;
    w = { ...w, changedAt: m(20, 0) };
    expect(lookup(w, "you", bakery, m(20, 39), 3600).answer.addr).toBe(OLD);
    expect(saved(w, "you", bakery, m(20, 40))).toBeUndefined();
    expect(lookup(w, "you", bakery, m(20, 40), 3600).answer.addr).toBe(NEW);
  });

  it("a 5-minute TTL brings the new address after 19:45 instead", () => {
    let w = lookup(fresh(), "you", bakery, m(19, 40), 300).world;
    w = { ...w, changedAt: m(19, 42) };
    expect(lookup(w, "you", bakery, m(19, 44), 300).answer.addr).toBe(OLD);
    expect(lookup(w, "you", bakery, m(19, 45), 300).answer.addr).toBe(NEW);
  });

  it("the look-alike name with a zero gets an address too", () => {
    const r = lookup(fresh(), "you", alike, m(19, 40), 3600);
    expect(r.answer.addr).toBe(trueAddr(alike, fresh(), 0));
    expect(r.answer.addr).not.toBe(OLD);
  });
});
