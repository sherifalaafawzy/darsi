import { BASE_1_IN_10, BASE_1_IN_100, BASE_1_IN_2, FAR_1_PCT, bayes, pct, tree } from "../../src/labs/apps/bayes/model";

describe("Bayes official figures", () => {
  it("reads 90 of 180 (50%) at 1 in 10, 108 and 8% at 1 in 100, 500 and 90% at 1 in 2", () => {
    expect(BASE_1_IN_10).toMatchObject({ flagged: 180, caught: 90, spam: 100, normal: 900 });
    expect(pct(BASE_1_IN_10.reliable)).toBe(50);
    expect(BASE_1_IN_100).toMatchObject({ flagged: 108, caught: 9 });
    expect(pct(BASE_1_IN_100.reliable)).toBe(8);
    expect(BASE_1_IN_2).toMatchObject({ flagged: 500 });
    expect(pct(BASE_1_IN_2.reliable)).toBe(90);
  });

  it("prints 99 flagged and 91% when the false-alarm rate is 1% at 1 in 10", () => {
    expect(FAR_1_PCT).toMatchObject({ flagged: 99 });
    expect(pct(FAR_1_PCT.reliable)).toBe(91);
  });

  it("matches Bayes’ rule at the default tree", () => {
    expect(bayes(0.1)).toBeCloseTo(0.5, 10);
    expect(tree(0.1).reliable).toBeCloseTo(0.5, 10);
  });
});
