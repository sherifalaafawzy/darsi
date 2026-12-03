import { HALF_TEMP, PCT_T1, PCT_T2, SCAM_T05, SCORES, officialWorking, order, softmax } from "../../src/labs/apps/softmax/model";

describe("Softmax official figures", () => {
  it("prints 4.48, 1.65, 1, total 7.13, and 63, 23, 14 percent", () => {
    const w = officialWorking(1);
    expect(w.exps[0]).toBeCloseTo(4.48, 2);
    expect(w.exps[1]).toBeCloseTo(1.65, 2);
    expect(w.exps[2]).toBe(1);
    expect(w.total).toBeCloseTo(7.13, 2);
    expect(w.pct).toEqual([...PCT_T1]);
  });

  it("flattens at temperature 2 and sharpens scam to about 84% at 0.5, without changing the order", () => {
    expect(officialWorking(2).pct).toEqual([...PCT_T2]);
    expect(Math.round(softmax([SCORES.scam, SCORES.advert, SCORES.personal], 0.5)[0] * 100)).toBe(SCAM_T05);
    expect(order([1.5, 0.5, 0], 2)).toEqual(order([1.5, 0.5, 0], 0.5));
  });

  it("drops scam below half at about 1.8", () => {
    const p = softmax([1.5, 0.5, 0], HALF_TEMP)[0];
    expect(p).toBeLessThan(0.5);
    expect(softmax([1.5, 0.5, 0], 1.7)[0]).toBeGreaterThan(0.5);
  });
});
