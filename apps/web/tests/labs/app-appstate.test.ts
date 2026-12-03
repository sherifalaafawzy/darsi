import { describe, expect, it } from "vitest";
import {
  BOXES_START, GOAL, PACKED_START, applyPacked, copiesOf, familyStale, isStale,
  meetsCounterGoal, meetsRepoGoal, restartFamily, saveFamily, screenLabel, startFamily,
} from "../../src/labs/apps/appstate/model";

describe("the packed counter and one repository", () => {
  it("starts at 11 of 13, then 12, then 13 done, and never goes above the goal", () => {
    expect(PACKED_START).toBe(11);
    expect(GOAL).toBe(13);
    expect(applyPacked(11)).toBe(12);
    expect(applyPacked(12)).toBe(13);
    expect(applyPacked(13)).toBe(13);
    expect(screenLabel(12)).toBe("12/13 packed");
    expect(screenLabel(13)).toBe("13/13 packed - done");
  });

  it("with redraw off, two +1 taps leave a stale screen at 11", () => {
    const code = applyPacked(applyPacked(11));
    const screen = 11;
    expect(code).toBe(13);
    expect(isStale(code, screen)).toBe(true);
    expect(screenLabel(screen)).toBe("11/13 packed");
  });

  it("with redraw on, the screen equals the state, and undo returns to 12", () => {
    const after = applyPacked(11);
    expect(after).toBe(12);
    expect(isStale(after, after)).toBe(false);
    expect(meetsCounterGoal(true, 12, 12, true)).toBe(true);
    expect(meetsCounterGoal(false, 12, 12, true)).toBe(false);
  });

  it("each screen keeping a copy: Save 4 updates Details only, List stays 3", () => {
    const s = saveFamily(startFamily(), "copies", 4);
    expect(s.details).toBe(4);
    expect(s.list).toBe(BOXES_START);
    expect(familyStale(s)).toBe(true);
    expect(copiesOf("copies")).toBe(2);
  });

  it("restarting the app reloads both screens from the store", () => {
    const s = restartFamily(saveFamily(startFamily(), "copies", 4));
    expect(s.list).toBe(4);
    expect(s.details).toBe(4);
    expect(familyStale(s)).toBe(false);
  });

  it("one repository: Save 4, 5 and 2 stay in sync, and there is one copy of family 7", () => {
    let s = startFamily();
    s = saveFamily(s, "repo", 4);
    s = saveFamily(s, "repo", 5);
    s = saveFamily(s, "repo", 2);
    expect(s.list).toBe(2);
    expect(s.details).toBe(2);
    expect(copiesOf("repo")).toBe(1);
    expect(familyStale(s)).toBe(false);
    expect(meetsRepoGoal("repo", s, [4, 5, 2])).toBe(true);
  });

  it("the repository goal fails while each screen still keeps a copy", () => {
    const s = saveFamily(startFamily(), "copies", 2);
    expect(meetsRepoGoal("copies", s, [4, 5, 2])).toBe(false);
  });
});
