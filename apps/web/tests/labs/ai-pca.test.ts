import { QUIZ_COV, QUIZ_MEAN, QUIZ_POINTS, QUIZ_PROJECTIONS, TILT_COV, TILT_DEG, covariance, kept, mean, power, projections, spread, within3 } from "../../src/labs/apps/pca/model";

describe("PCA official figures", () => {
  it("puts the two-quiz mean at (12, 12) and the covariance rows at (5, 4) and (4, 5)", () => {
    expect(mean(QUIZ_POINTS)).toEqual(QUIZ_MEAN);
    expect(covariance(QUIZ_POINTS)).toEqual(QUIZ_COV);
  });

  it("spreads 5 at 0°, 9 at 45°, 1 at −45°, and keeps 90% along (0.71, 0.71)", () => {
    expect(spread(QUIZ_COV, 0)).toBeCloseTo(5, 8);
    expect(spread(QUIZ_COV, 45)).toBeCloseTo(9, 8);
    expect(spread(QUIZ_COV, -45)).toBeCloseTo(1, 8);
    const main = power(QUIZ_COV);
    expect(main.printed).toEqual([0.71, 0.71]);
    expect(main.lambda).toBeCloseTo(9, 6);
    expect(kept(main.lambda, QUIZ_COV)).toBeCloseTo(0.9, 6);
    const proj = projections(QUIZ_POINTS, QUIZ_MEAN, main.vec).map((x) => Math.round(x * 100) / 100);
    expect(proj).toEqual([...QUIZ_PROJECTIONS]);
  });

  it("accepts a dial within 3° of the tilted cloud’s main direction", () => {
    const main = power(TILT_COV);
    const deg = Math.atan2(main.vec[1], main.vec[0]) * 180 / Math.PI;
    expect(Math.abs(((deg - TILT_DEG + 180) % 180) - 0)).toBeLessThan(1);
    expect(within3(TILT_DEG)).toBe(true);
    expect(within3(TILT_DEG + 2)).toBe(true);
    expect(within3(TILT_DEG + 4)).toBe(false);
  });
});
