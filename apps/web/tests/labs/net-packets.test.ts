import { ask, bestRoute, CASES, complete, hops, missing, send, shuffled, start } from "../../src/labs/apps/packets/model";

const voice = CASES[0], photo = CASES[1];
const none = new Set<string>();
const sea = new Set(["suez-jeddah"]);

describe("Packets", () => {
  it("takes the short way over the sea: 2 hops, and 4 hops when Suez–Jeddah is cut", () => {
    expect(hops(bestRoute(none)!)).toBe(2);
    expect(bestRoute(sea)).toEqual(["cairo", "alex", "hub", "riyadh", "jeddah"]);
    expect(hops(bestRoute(sea)!)).toBe(4);
    expect(bestRoute(new Set(["suez-jeddah", "alex-hub"]))).toBeNull();
  });

  it("the voice note is 30,000 bytes in 1,500-byte packets: 20, the first 8 before the cut", () => {
    expect(30000 / 1500).toBe(voice.total);
    const r = send(voice, start(), none);
    expect(r.sent).toBe(8);
    expect(r.got).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(r.bursts[0].hops).toBe(2);
  });

  it("without a cut every packet arrives in order, 20 of 20", () => {
    const r = send(voice, send(voice, start(), none), none);
    expect(r.got).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(complete(voice, r)).toBe(true);
  });

  it("with the sea link cut, 9–20 take 4 hops: 10 before 9, 17 before 16, 15 lost, as in the lesson's code step", () => {
    const r = send(voice, send(voice, start(), none), sea);
    expect(r.bursts[1].hops).toBe(4);
    expect(r.got).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 10, 9, 11, 12, 13, 14, 17, 16, 18, 19, 20]);
    expect(r.got).toHaveLength(19);
    expect(missing(r)).toEqual([15]);
    expect(shuffled(r)).toBe(true);
    expect(complete(voice, r)).toBe(false);
  });

  it("asking again sends only what is missing, and then it is in order", () => {
    let r = send(voice, send(voice, start(), none), sea);
    r = ask(voice, r, sea);
    expect(r.bursts[2].packets).toEqual([15]);
    expect(r.got).toHaveLength(20);
    expect(complete(voice, r)).toBe(true);
    expect(ask(voice, r, sea)).toBe(r);
  });

  it("with both ways cut nothing gets through and Ask again does not help", () => {
    const both = new Set(["suez-jeddah", "riyadh-jeddah"]);
    let r = send(voice, send(voice, start(), none), both);
    expect(r.got).toHaveLength(8);
    r = ask(voice, r, both);
    expect(r.got).toHaveLength(8);
    expect(missing(r)).toHaveLength(12);
  });

  it("the 5-packet photo loses packet 3 on a busy link and gets only that one again", () => {
    let r = send(photo, start(), none);
    expect(r.got).toEqual([1, 2, 4, 5]);
    expect(missing(r)).toEqual([3]);
    r = ask(photo, r, none);
    expect(complete(photo, r)).toBe(true);
    expect(r.bursts[1].packets).toEqual([3]);
  });
});
