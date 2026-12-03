import { describe, expect, it } from "vitest";
import {
  EDIT, FAMILIES, FAMILY_7, back, backLandsOnEdit, builtRows, cancel, meetsBuggySave, meetsFixedSave,
  meetsLazyGoal, openEdit, openFamily, pop, save, startStack, top, visibleRows,
} from "../../src/labs/apps/screens/model";

function path(mode: "push" | "pop") {
  let s = startStack();
  s = openFamily(s);
  s = openEdit(s);
  s = save(s, mode);
  return s;
}

describe("family records and a long list", () => {
  it("opens Family 7, then Edit, from Families", () => {
    let s = startStack();
    expect(top(s)).toBe(FAMILIES);
    s = openFamily(s);
    s = openEdit(s);
    expect(s).toEqual([FAMILIES, FAMILY_7, EDIT]);
  });

  it("a buggy Save pushes Family 7 again: the stack is 4 and Back lands on Edit", () => {
    const s = path("push");
    expect(s).toEqual([FAMILIES, FAMILY_7, EDIT, FAMILY_7]);
    expect(s.length).toBe(4);
    expect(meetsBuggySave(s)).toBe(true);
    expect(backLandsOnEdit(s)).toBe(true);
    expect(top(back(s))).toBe(EDIT);
  });

  it("a fixed Save pops Edit: the stack is 2, and Back lands on Families", () => {
    const s = path("pop");
    expect(s).toEqual([FAMILIES, FAMILY_7]);
    expect(meetsFixedSave(s)).toBe(true);
    expect(top(back(s))).toBe(FAMILIES);
    expect(back(s).length).toBe(1);
  });

  it("Back never pops the last screen", () => {
    expect(pop([FAMILIES])).toEqual([FAMILIES]);
    expect(back([FAMILIES]).length).toBe(1);
  });

  it("1,000 rows of 64 dp on a 640 dp screen fit 10, and a lazy list builds 14", () => {
    expect(visibleRows()).toBe(10);
    expect(builtRows(1000, "all")).toBe(1000);
    expect(builtRows(1000, "visible")).toBe(14);
  });

  it("the lazy-list goal is 1,000 rows built as visible rows (14)", () => {
    expect(meetsLazyGoal(1000, "visible")).toBe(true);
    expect(meetsLazyGoal(1000, "all")).toBe(false);
    expect(meetsLazyGoal(100, "visible")).toBe(false);
  });

  it("Cancel also pops Edit", () => {
    let s = startStack();
    s = openFamily(s);
    s = openEdit(s);
    expect(cancel(s)).toEqual([FAMILIES, FAMILY_7]);
  });
});
