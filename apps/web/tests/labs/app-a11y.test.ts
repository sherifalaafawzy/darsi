import { describe, expect, it } from "vitest";
import {
  AFTER, BEFORE, BLACK, DARK, GREY, SAVE_START, START, WHITE,
  allGreen, checks, contrast, contrastOk, labelsOk, meetsGoal, targetOk, transcript,
} from "../../src/labs/apps/a11y/model";

describe("Deliveries everyone can use", () => {
  it("#9E9E9E on white is 2.68:1 and fails the 4.5:1 body-text bar", () => {
    expect(contrast(GREY, WHITE)).toBeCloseTo(2.68, 2);
    expect(contrastOk(GREY)).toBe(false);
  });

  it("#616161 on white is 6.19:1 and passes; black on white is 21.00:1", () => {
    expect(contrast(DARK, WHITE)).toBeCloseTo(6.19, 2);
    expect(contrastOk(DARK)).toBe(true);
    expect(contrast(BLACK, WHITE)).toBeCloseTo(21, 2);
  });

  it("Save at 36 dp fails the 48 dp target; 48 dp passes", () => {
    expect(SAVE_START).toBe(36);
    expect(targetOk(36)).toBe(false);
    expect(targetOk(48)).toBe(true);
  });

  it("before any labels, the reader says button, button, image, button, then the status and Save", () => {
    expect(transcript(START)).toBe(BEFORE);
    expect(labelsOk(START)).toBe(false);
  });

  it("after labels, a heading and a decorative van, the official after transcript is read", () => {
    const labelled = { ...START, back: "Back", filter: "Filter deliveries", add: "Add a delivery", heading: true, vanDecorative: true };
    expect(transcript(labelled)).toBe(AFTER);
    expect(labelsOk(labelled)).toBe(true);
  });

  it("all five checks turn green only once contrast is measured, Save is 48 dp, text is 200%, and focus is shown", () => {
    const almost = {
      ...START, back: "Back", filter: "Filter deliveries", add: "Add a delivery",
      heading: true, vanDecorative: true, color: DARK, saveDp: 48, text200: true, showFocus: true, measured: false, listened: true,
    };
    expect(checks(almost).contrast).toBe(false);
    expect(allGreen(almost)).toBe(false);
    expect(allGreen({ ...almost, measured: true })).toBe(true);
    expect(checks({ ...almost, measured: true, saveDp: 36 }).target48).toBe(false);
    expect(checks({ ...almost, measured: true, text200: false }).text200).toBe(false);
    expect(checks({ ...almost, measured: true, showFocus: false }).focus).toBe(false);
  });

  it("the goal is every control named, 6.19:1 contrast, 48 dp, 200% text and the RTL focus order shown", () => {
    const done = {
      ...START, back: "Back", filter: "Filter deliveries", add: "Add a delivery",
      heading: true, vanDecorative: true, color: DARK, saveDp: 48, text200: true, showFocus: true, measured: true, listened: true,
    };
    expect(meetsGoal(done)).toBe(true);
    expect(meetsGoal({ ...done, color: GREY })).toBe(false);
    expect(meetsGoal({ ...done, vanDecorative: false })).toBe(false);
    expect(meetsGoal({ ...done, back: "" })).toBe(false);
  });
});
