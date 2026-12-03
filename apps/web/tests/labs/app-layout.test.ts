import { describe, expect, it } from "vitest";
import {
  NAME, NAME_CHARS, PHONE, PHONE_REVERSED, SCREEN_W, TEXT_COL,
  allGreen, avatarFromStart, checks, meetsGoal, nameWidthDp, phoneDisplay, positions, wraps,
} from "../../src/labs/apps/layout/model";

describe("the volunteer card", () => {
  it("has official English x positions 16, 64 and 296 on a 360 dp row", () => {
    expect(positions("ltr", 48)).toEqual({ avatar: 16, text: 64, button: 296 });
    expect(16 + 40 + 8).toBe(64);
    expect(64 + 224 + 8).toBe(296);
    expect(296 + 48 + 16).toBe(SCREEN_W);
  });

  it("mirrors to 304, 72 and 16 in Arabic, with the avatar 16 dp from the start", () => {
    expect(positions("rtl", 48)).toEqual({ avatar: 304, text: 72, button: 16 });
    expect(360 - 16 - 40).toBe(304);
    expect(360 - 64 - 224).toBe(72);
    expect(360 - 296 - 48).toBe(16);
    expect(avatarFromStart("ltr", 48)).toBe(16);
    expect(avatarFromStart("rtl", 48)).toBe(16);
  });

  it("keeps 010 0000 0123 left to right unless the LTR run is off in Arabic", () => {
    expect(phoneDisplay(true, "rtl")).toBe(PHONE);
    expect(phoneDisplay(true, "ltr")).toBe(PHONE);
    expect(phoneDisplay(false, "rtl")).toBe(PHONE_REVERSED);
    expect(phoneDisplay(false, "ltr")).toBe(PHONE);
  });

  it("a 32 dp call button fails; 48 dp passes", () => {
    expect(checks("ltr", true, 32, true, false).target48).toBe(false);
    expect(checks("ltr", true, 48, true, false).target48).toBe(true);
  });

  it("Abdelrahman Mahmoud at 200% needs about 334 dp and wraps past 224", () => {
    expect(NAME.length).toBe(NAME_CHARS);
    expect(nameWidthDp(32)).toBeCloseTo(334.4, 5);
    expect(nameWidthDp(32) > TEXT_COL).toBe(true);
    expect(wraps(true)).toBe(true);
    expect(wraps(false)).toBe(false);
  });

  it("a fixed row height clips the wrapped name; turning it off passes the text check", () => {
    expect(checks("ltr", true, 48, true, true).textFits).toBe(false);
    expect(checks("ltr", true, 48, true, false).textFits).toBe(true);
    expect(allGreen("ltr", true, 48, true, false)).toBe(true);
    expect(allGreen("rtl", true, 48, true, false)).toBe(true);
  });

  it("the goal is all four checks green in both directions", () => {
    expect(meetsGoal(true, true, true, 48, true, false)).toBe(true);
    expect(meetsGoal(false, true, true, 48, true, false)).toBe(false);
    expect(meetsGoal(true, false, true, 48, true, false)).toBe(false);
    expect(meetsGoal(true, true, false, 48, true, false)).toBe(false);
    expect(meetsGoal(true, true, true, 32, true, false)).toBe(false);
    expect(meetsGoal(true, true, true, 48, false, false)).toBe(false);
    expect(meetsGoal(true, true, true, 48, true, true)).toBe(false);
  });
});
