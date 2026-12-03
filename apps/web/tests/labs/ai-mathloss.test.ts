import { A_MAE, A_MISSES, A_MSE, B_MAE, B_MISSES, B_MSE, BUSES, BUSES_NO18, bestGuess, biggerMiss, mae, mse } from "../../src/labs/apps/mathloss/model";

describe("Loss official figures", () => {
  it("gives A 1.6 and 4.0, B 1.8 and 3.4, so the winner changes", () => {
    expect(mae(A_MISSES)).toBeCloseTo(A_MAE, 6);
    expect(mse(A_MISSES)).toBeCloseTo(A_MSE, 6);
    expect(mae(B_MISSES)).toBeCloseTo(B_MAE, 6);
    expect(mse(B_MISSES)).toBeCloseTo(B_MSE, 6);
  });

  it("puts the best single guess at 6 with the 18 and at 3 without it", () => {
    expect(bestGuess(BUSES, "squared")).toBe(6);
    expect(bestGuess(BUSES, "absolute")).toBe(3);
    expect(bestGuess(BUSES_NO18, "squared")).toBe(3);
    expect(bestGuess(BUSES_NO18, "absolute")).toBe(3);
  });

  it("makes A’s four-star miss bigger", () => {
    expect(biggerMiss(A_MISSES)[4]).toBe(6);
  });
});
