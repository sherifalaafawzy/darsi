import { describe, expect, it } from "vitest";
import {
  APRIL, FALSE_WARNINGS_A_DAY, JULY, LAST_TRAINING_AVERAGE, WEEKLY_AVERAGES, WORN_BEARING,
  falseWarningsADay, firstFiringWeek, levels, lineFrom, moved, ruleFires, versionLog, warns,
} from "../../src/labs/apps/drift/model";

describe("Rooftop pump through the seasons", () => {
  it("starts from the April training: normal 0.10–0.25, line 0.35, last-training average 0.18", () => {
    expect(APRIL).toEqual({ lowNormal: 0.10, highNormal: 0.25, line: 0.35 });
    expect(lineFrom(APRIL.highNormal)).toBe(0.35);
    expect(LAST_TRAINING_AVERAGE).toBe(0.18);
  });

  it("has the twelve official weekly averages, April to July", () => {
    expect([...WEEKLY_AVERAGES]).toEqual([0.17, 0.18, 0.18, 0.19, 0.18, 0.20, 0.22, 0.25, 0.29, 0.33, 0.36, 0.38]);
    expect(WEEKLY_AVERAGES[11]).toBe(JULY.average);
  });

  it("the retraining rule does not fire in weeks 1–8 and first fires in week 9 (0.29, 0.11 above 0.18)", () => {
    for (let w = 1; w <= 8; w++) expect(ruleFires(w), `week ${w}`).toBe(false);
    expect(moved(8)).toBe(0.07);
    expect(moved(9)).toBe(0.11);
    expect(ruleFires(9)).toBe(true);
    expect(firstFiringWeek()).toBe(9);
  });

  it("July at the April line gives 4 false warnings a day; the new line 0.55 from new normal 0.45 gives none", () => {
    expect(FALSE_WARNINGS_A_DAY.aprilLine).toBe(4);
    expect(falseWarningsADay(APRIL.line)).toBe(4);
    expect(JULY.highestNewNormal).toBe(0.45);
    expect(lineFrom(JULY.highestNewNormal)).toBe(0.55);
    expect(JULY.newLine).toBe(0.55);
    expect(falseWarningsADay(JULY.newLine)).toBe(0);
  });

  it("the worn bearing (0.74) still warns at the new line", () => {
    expect(WORN_BEARING).toBe(0.74);
    expect(warns(WORN_BEARING, JULY.newLine)).toBe(true);
    expect(warns(JULY.highestNewNormal, JULY.newLine)).toBe(false);
  });

  it("logs v1 April (0.35), and v2 July (0.55) only after the new line", () => {
    expect(versionLog(false)).toEqual([{ v: "v1", month: "April", line: 0.35 }]);
    expect(versionLog(true)).toEqual([{ v: "v1", month: "April", line: 0.35 }, { v: "v2", month: "July", line: 0.55 }]);
  });
});

describe("levels", () => {
  const off = { ran: false, saw8: false, saw9: false, collected: false, relearned: false, newLine: false, bearingAfter: false, readLog: false };
  it("opens each level only when its path is done; re-learning without a fault test is not enough", () => {
    expect(levels(off)).toEqual({ l1: false, l2: false, l3: false });
    expect(levels({ ...off, ran: true, saw8: true, saw9: true }).l1).toBe(true);
    expect(levels({ ...off, ran: true, saw9: true }).l1).toBe(false);
    expect(levels({ ...off, collected: true, relearned: true, newLine: true }).l2).toBe(true);
    expect(levels({ ...off, collected: true, relearned: true, newLine: true }).l3).toBe(false);
    expect(levels({ ...off, newLine: true, bearingAfter: true, readLog: true }).l3).toBe(true);
  });
});
