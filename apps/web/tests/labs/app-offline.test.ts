import { describe, expect, it } from "vitest";
import {
  addFamily, goOffline, goOnline, isBoxesConflict, isLessonOutbox, isLostUpdate, isMerged,
  nourBoxes, nourPhone, outboxCount, setBoxes, start,
} from "../../src/labs/apps/offline/model";

function lessonEdits() {
  let s = goOffline(start());
  s = setBoxes(s, 7, 5);
  s = setBoxes(s, 12, 4);
  s = addFamily(s, 20);
  return s;
}

describe("the outbox and a conflict", () => {
  it("starts family 7 at version 4 {boxes 3, phone A} and family 12 at version 2 {boxes 2}", () => {
    const s = start();
    expect(s.server[7]).toEqual({ id: 7, boxes: 3, phone: "A", version: 4 });
    expect(s.server[12]).toEqual({ id: 12, boxes: 2, phone: null, version: 2 });
    expect(outboxCount(s)).toBe(0);
  });

  it("three offline changes fill the outbox to 3", () => {
    const s = lessonEdits();
    expect(isLessonOutbox(s)).toBe(true);
    expect(outboxCount(s)).toBe(3);
    expect(s.local[7]?.boxes).toBe(5);
    expect(s.local[12]?.boxes).toBe(4);
    expect(s.local[20]).toBeTruthy();
  });

  it("Nour's phone change raises family 7 to version 5 {boxes 3, phone B}", () => {
    const s = nourPhone(lessonEdits());
    expect(s.server[7]).toEqual({ id: 7, boxes: 3, phone: "B", version: 5 });
  });

  it("last write wins writes {boxes 5, phone A} and raises a lost-update flag", () => {
    const s = goOnline(nourPhone(lessonEdits()), "lww");
    expect(isLostUpdate(s)).toBe(true);
    expect(s.server[7]).toMatchObject({ boxes: 5, phone: "A" });
    expect(s.lostUpdate).toBe(true);
  });

  it("versions + merge fields keep boxes 5 and phone B at version 6, and empty the outbox", () => {
    const s = goOnline(nourPhone(lessonEdits()), "merge");
    expect(isMerged(s)).toBe(true);
    expect(s.server[7]).toEqual({ id: 7, boxes: 5, phone: "B", version: 6 });
    expect(s.server[12]).toEqual({ id: 12, boxes: 4, phone: null, version: 3 });
    expect(s.server[20]?.version).toBe(1);
    expect(outboxCount(s)).toBe(0);
  });

  it("when Nour also changes the boxes to 4, a conflict card asks to keep 5 or 4", () => {
    const s = goOnline(nourBoxes(nourPhone(lessonEdits()), 7, 4), "merge");
    expect(isBoxesConflict(s)).toBe(true);
    expect(s.conflict).toEqual({ id: 7, yours: 5, theirs: 4 });
  });

  it("family 12 and family 20 still apply when family 7 conflicts", () => {
    const s = goOnline(nourBoxes(lessonEdits(), 7, 4), "merge");
    expect(s.server[12]).toMatchObject({ boxes: 4, version: 3 });
    expect(s.server[20]?.version).toBe(1);
    expect(isBoxesConflict(s)).toBe(true);
  });
});
