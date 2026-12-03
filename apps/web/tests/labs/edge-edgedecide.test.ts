import { describe, expect, it } from "vitest";
import { batteryDays, fitAccuracy, fitFits, fitSizeKb, helpWeek, quizTallies } from "../../src/labs/apps/edgedecide/model";

describe("edgedecide model — exact lesson figures", () => {
  it("Help band: official tallies for threshold and windows in a row", () => {
    expect(helpWeek(0.5, 1)).toMatchObject({ caught: 4, misses: 0, falseAlarms: 9 });
    expect(helpWeek(0.8, 1)).toMatchObject({ caught: 3, misses: 1, falseAlarms: 1 });
    expect(helpWeek(0.6, 2)).toMatchObject({ caught: 4, misses: 0, falseAlarms: 0 });
    expect(helpWeek(0.65, 2)).toMatchObject({ caught: 3, misses: 1, falseAlarms: 0 });
  });

  it("Fit it on the band: 80 KB does not fit, 20 KB does, and the battery lasts 30.7, 10.6 or 38.7 days", () => {
    expect(fitSizeKb(4)).toBe(80);
    expect(fitFits(4)).toBe(false);
    expect(fitAccuracy(4)).toBe(95);
    expect(fitSizeKb(1)).toBe(20);
    expect(fitFits(1)).toBe(true);
    expect(fitAccuracy(1)).toBe(94);
    expect(batteryDays("second")).toBe(30.7);
    expect(batteryDays("tenth")).toBe(10.6);
    expect(batteryDays("jolt")).toBe(38.7);
  });

  it("Quiz buzzer: 0.50, 0.80, a grey zone, then retrained at 0.65", () => {
    const low = quizTallies(0.5, null, false);
    expect(low).toMatchObject({ aCounted: 8, aMissed: 0, aFalse: 0, bCounted: 8, bMissed: 0, bFalse: 3, referee: 0 });
    const high = quizTallies(0.8, null, false);
    expect(high).toMatchObject({ aCounted: 8, aMissed: 0, aFalse: 0, bCounted: 3, bMissed: 5, bFalse: 0, referee: 0 });
    const grey = quizTallies(0.8, { lower: 0.5, upper: 0.8 }, false);
    expect(grey).toMatchObject({ aCounted: 8, aMissed: 0, aFalse: 0, bCounted: 8, bMissed: 0, bFalse: 0, referee: 8 });
    const retrained = quizTallies(0.65, null, true);
    expect(retrained).toMatchObject({ aCounted: 8, aMissed: 0, aFalse: 0, bCounted: 8, bMissed: 0, bFalse: 0, referee: 0 });
  });
});
