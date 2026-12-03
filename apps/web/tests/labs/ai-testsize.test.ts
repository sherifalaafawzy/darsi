import { FRIEND_INTERVAL, P_18_OF_20, SMALLEST_N, YOUR_INTERVAL, atLeastRate, runTests, smallestN } from "../../src/labs/apps/testsize/model";

describe("Test size official figures", () => {
  it("prints ±13 (77–100%) for 18 of 20 and ±7 (78–92%) for 85 of 100", () => {
    expect(YOUR_INTERVAL.marginPct).toBe(13);
    expect(YOUR_INTERVAL.lowPct).toBe(77);
    expect(YOUR_INTERVAL.highPct).toBe(100);
    expect(FRIEND_INTERVAL.marginPct).toBe(7);
    expect(FRIEND_INTERVAL.lowPct).toBe(78);
    expect(FRIEND_INTERVAL.highPct).toBe(92);
  });

  it("gives P(18 or more) as 0.40 on a true 85% filter with 20 texts", () => {
    expect(P_18_OF_20).toBeCloseTo(0.4, 2);
  });

  it("finds 118 as the smallest test size with fewer than 1 in 20 runs at 90% or more", () => {
    expect(smallestN()).toBe(SMALLEST_N);
    expect(atLeastRate(117, 0.85).p).toBeGreaterThanOrEqual(0.05);
    expect(atLeastRate(118, 0.85).p).toBeLessThan(0.05);
  });

  it("runs 100 seeded tests without throwing", () => {
    const r = runTests(20, 0.85, 100, 1);
    expect(r.hits).toHaveLength(100);
    expect(r.thresh).toBe(18);
    expect(r.count).toBeGreaterThanOrEqual(0);
  });
});
