import { describe, expect, it } from "vitest";
import {
  CATCH, DRY_RUNS, HOME12_SAMPLE, HOME9_ERRORS, NORMAL_WEEK, NOUR_SAMPLE, PUMP_AFTER, PUMP_BEFORE, TRAIN_ERROR, WORN_BEARING,
  flagged, highestNormal, levels, percentile, pumpScore, pumpWarns, warningLine,
} from "../../src/labs/apps/anomaly/model";

describe("Rooftop pump", () => {
  it("has the ten official normal-week scores, with highest 0.25", () => {
    expect([...NORMAL_WEEK]).toEqual([0.12, 0.18, 0.10, 0.22, 0.15, 0.20, 0.14, 0.25, 0.17, 0.13]);
    expect(highestNormal(NORMAL_WEEK)).toBe(0.25);
  });

  it("plays the official scores before re-learning", () => {
    expect(pumpScore("dry", false)).toBe(0.58);
    expect(pumpScore("bearing", false)).toBe(0.74);
    expect(pumpScore("pipe", false)).toBe(0.45);
    expect(PUMP_BEFORE).toEqual({ dry: 0.58, bearing: 0.74, pipe: 0.45 });
  });

  it("a line just above 0.25 warns on both faults and on the new pipe", () => {
    expect(pumpWarns("dry", false, 0.3)).toBe(true);
    expect(pumpWarns("bearing", false, 0.3)).toBe(true);
    expect(pumpWarns("pipe", false, 0.3)).toBe(true);
    expect(pumpWarns("pipe", false, 0.5)).toBe(false);
  });

  it("after re-learning, the new pipe is 0.20, highest normal 0.27, suggested line 0.37, and the faults still warn", () => {
    expect(pumpScore("pipe", true)).toBe(0.20);
    expect(pumpScore("dry", true)).toBe(0.55);
    expect(pumpScore("bearing", true)).toBe(0.70);
    expect(PUMP_AFTER).toMatchObject({ highestNormal: 0.27, suggested: 0.37, pipe: 0.20, dry: 0.55, bearing: 0.70 });
    expect(pumpWarns("dry", true, 0.37)).toBe(true);
    expect(pumpWarns("bearing", true, 0.37)).toBe(true);
    expect(pumpWarns("pipe", true, 0.37)).toBe(false);
  });
});

describe("Learning normal", () => {
  it("training error is 0.53, and Home 9’s 95th percentile is 0.92, 99th is 1.36", () => {
    expect(TRAIN_ERROR).toBe(0.53);
    expect(HOME9_ERRORS[0]).toBe(0.42);
    expect(HOME9_ERRORS[19]).toBe(1.36);
    expect(HOME9_ERRORS).toHaveLength(20);
    expect(percentile(HOME9_ERRORS, 95)).toBe(0.92);
    expect(percentile(HOME9_ERRORS, 99)).toBe(1.36);
    expect(warningLine(95)).toBe(0.92);
    expect(warningLine(99)).toBe(1.36);
    expect(Math.round(20 * 0.95) - 1).toBe(18);
  });

  it("flags the official dry runs and worn-bearing windows, and the healthy samples as written", () => {
    const line95 = 0.92, line99 = 1.36;
    for (const n of DRY_RUNS) expect(flagged(n, line95)).toBe(true);
    for (const n of WORN_BEARING) expect(flagged(n, line95)).toBe(true);
    expect(DRY_RUNS).toEqual([11.63, 10.88]);
    expect(WORN_BEARING).toEqual([48.85, 60.31, 48.97]);
    expect(flagged(HOME12_SAMPLE, line95)).toBe(true);
    expect(flagged(HOME12_SAMPLE, line99)).toBe(false);
    expect(flagged(NOUR_SAMPLE, line95)).toBe(true);
    expect(flagged(NOUR_SAMPLE, line99)).toBe(true);
    expect(CATCH.dry).toEqual([80, 80]);
    expect(CATCH.bearing).toEqual([80, 80]);
    expect(CATCH.home12_95).toEqual([2, 20]);
    expect(CATCH.home12_99).toEqual([0, 20]);
    expect(CATCH.nour).toEqual([20, 20]);
  });
});

describe("levels", () => {
  const off = {
    readWeek: false, setAboveHighest: false, playedDry: false, playedBearing: false, playedPipe: false,
    relearned: false, dryAfter: false, bearingAfter: false, pipeQuiet: false,
    trained: false, line95: false, showedDry: false, showedBearing: false, showedHealthy: false, line99: false,
  };
  it("opens each level only when its official path is done", () => {
    expect(levels(off)).toEqual({ l1: false, l2: false, l3: false });
    expect(levels({ ...off, readWeek: true, setAboveHighest: true, playedDry: true, playedBearing: true, playedPipe: true }).l1).toBe(true);
    expect(levels({ ...off, relearned: true, dryAfter: true, bearingAfter: true, pipeQuiet: true }).l2).toBe(true);
    expect(levels({ ...off, trained: true, line95: true, showedDry: true, showedBearing: true, showedHealthy: true, line99: true }).l3).toBe(true);
  });
});
