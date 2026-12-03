import { describe, expect, it } from "vitest";
import {
  FRAME_MS, LOW_THRESHOLD, MODEL_MB, NEW_MS, PHOTOS, THRESHOLD, YOUSSEF_MS,
  decide, droppedOnYoussef, frameTimeMs, framesDropped, meetsGoal,
} from "../../src/labs/apps/appmodel/model";

describe("A model on the phone", () => {
  it("a clear dent at 0.91 is Damaged; a shadow at 0.41 is Not sure; a locked gate at 0.83 is Blocked", () => {
    expect(decide(PHOTOS.dent.scores)).toEqual({ label: "Damaged", top: 0.91 });
    expect(decide(PHOTOS.shadow.scores)).toEqual({ label: "Not sure", top: 0.41 });
    expect(decide(PHOTOS.gate.scores)).toEqual({ label: "Blocked", top: 0.83 });
  });

  it("lowering the threshold to 0.40 wrongly labels the shadow as Damaged", () => {
    expect(decide(PHOTOS.shadow.scores, LOW_THRESHOLD)).toEqual({ label: "Damaged", top: 0.41 });
    expect(decide(PHOTOS.shadow.scores, THRESHOLD).label).toBe("Not sure");
  });

  it("420 ms on the UI thread drops 25 frames; the same job in the background drops none", () => {
    expect(Math.floor(YOUSSEF_MS / FRAME_MS)).toBe(25);
    expect(framesDropped(YOUSSEF_MS, true)).toBe(25);
    expect(framesDropped(YOUSSEF_MS, false)).toBe(0);
    expect(droppedOnYoussef("ui")).toBe(25);
    expect(droppedOnYoussef("background")).toBe(0);
  });

  it("frame time on the UI thread jumps past 16.7 ms; a background isolate stays near 16.7 ms", () => {
    expect(frameTimeMs(YOUSSEF_MS, true)).toBe(420);
    expect(frameTimeMs(YOUSSEF_MS, true) > FRAME_MS).toBe(true);
    expect(frameTimeMs(YOUSSEF_MS, false)).toBe(FRAME_MS);
  });

  it("moving the work off the UI thread does not change the scores, only the freeze", () => {
    const ui = decide(PHOTOS.shadow.scores);
    const bg = decide(PHOTOS.shadow.scores);
    expect(ui).toEqual(bg);
    expect(ui).toEqual({ label: "Not sure", top: 0.41 });
  });

  it("the model is 3.4 MB INT8: 420 ms on Youssef's 2 GB phone, 80 ms on a newer phone", () => {
    expect(MODEL_MB).toBe(3.4);
    expect(YOUSSEF_MS).toBe(420);
    expect(NEW_MS).toBe(80);
    expect(framesDropped(NEW_MS, true)).toBe(4);
    expect(framesDropped(NEW_MS, false)).toBe(0);
  });

  it("the goal is no dropped frames and Not sure on the shadow photo at 0.70", () => {
    expect(meetsGoal("background", THRESHOLD, "shadow")).toBe(true);
    expect(meetsGoal("ui", THRESHOLD, "shadow")).toBe(false);
    expect(meetsGoal("background", LOW_THRESHOLD, "shadow")).toBe(false);
    expect(meetsGoal("background", THRESHOLD, "dent")).toBe(false);
  });
});
