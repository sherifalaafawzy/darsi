import { BOTTOM, BOTTOM_LOSS, CLIMB_STEPS, GOOD_LOSSES, GOOD_STEPS, RATE_BIG, RATE_CLIMB, RATE_GOOD, RATE_ONE, factor, loss, measuredSlope, slope, tinyAfter, walk } from "../../src/labs/apps/slope/model";

describe("Slope official figures", () => {
  it("has a bowl with bottom 2, loss 0.5, and L'(w) = 5w − 10", () => {
    expect(loss(BOTTOM)).toBe(BOTTOM_LOSS);
    expect(slope(0)).toBe(-10);
    expect(slope(1.5)).toBe(-2.5);
    expect(measuredSlope(0)).toBeCloseTo(-10, 6);
    expect(measuredSlope(1.5)).toBeCloseTo(-2.5, 6);
  });

  it("takes four good steps 1, 1.5, 1.75, 1.875 with the official losses", () => {
    expect(walk(0, RATE_GOOD, 4)).toEqual([...GOOD_STEPS]);
    expect(GOOD_STEPS.map((w) => loss(w))).toEqual([...GOOD_LOSSES]);
  });

  it("bounces at 0.4, climbs at 0.5, crawls to 1.30 in ten tiny steps, and lands in one step at 0.2", () => {
    expect(walk(0, RATE_BIG, 4)).toEqual([4, 0, 4, 0]);
    expect(factor(RATE_BIG)).toBe(-1);
    expect(walk(0, RATE_CLIMB, 3)).toEqual([...CLIMB_STEPS]);
    expect(tinyAfter(10)).toBeCloseTo(1.3, 2);
    expect(walk(0, RATE_ONE, 1)).toEqual([2]);
  });
});
