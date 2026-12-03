import { describe, expect, it } from "vitest";
import {
  clipScore, fieldCounts, fieldOverall, frameCount, groupPct, levels, samples, spectrogramShape, streamResult,
} from "../../src/labs/apps/spectrogram/model";

describe("Kitchen timer scores", () => {
  const initial = { tamerAdded: false, trained: false, kitchenNoise: false };
  const trained = { tamerAdded: true, trained: true, kitchenNoise: false };
  const noisy = { tamerAdded: true, trained: true, kitchenNoise: true };

  it("scores timer 0.94 and Tamer 0.81 before training, Tamer above the 0.75 line", () => {
    expect(clipScore("timerMum", initial)).toBe(0.94);
    expect(clipScore("timerDad", initial)).toBe(0.94);
    expect(clipScore("tamer", initial)).toBe(0.81);
    expect(clipScore("tamer", initial)).toBeGreaterThan(0.75);
  });

  it("after adding Tamer clips and training again, Tamer is 0.22 and timer is 0.92", () => {
    expect(clipScore("tamer", trained)).toBe(0.22);
    expect(clipScore("timerMum", trained)).toBe(0.92);
    expect(clipScore("tamer", trained)).toBeLessThan(0.75);
    expect(clipScore("timerMum", trained)).toBeGreaterThan(0.75);
  });

  it("adding the clips without training leaves the old scores", () => {
    const added = { tamerAdded: true, trained: false, kitchenNoise: false };
    expect(clipScore("tamer", added)).toBe(0.81);
    expect(clipScore("timerMum", added)).toBe(0.94);
  });

  it("with kitchen noise added, timer stays above 0.75 and Tamer stays below it", () => {
    expect(clipScore("timerMum", noisy)).toBeGreaterThan(0.75);
    expect(clipScore("tamer", noisy)).toBeLessThan(0.75);
  });
});

describe("Field test", () => {
  it("starts at 15, 9 and 11 of 16, overall 35 of 48 (73%), and children at 56%", () => {
    const c = fieldCounts(false);
    const o = fieldOverall(c);
    expect(c.adults).toEqual([15, 16]);
    expect(c.children).toEqual([9, 16]);
    expect(c.older).toEqual([11, 16]);
    expect(o).toEqual({ right: 35, total: 48, pct: 73 });
    expect(groupPct(c.children)).toBe(56);
  });

  it("after children, older adults and training again is 14 of 16 and 14 of 16, overall 43 of 48", () => {
    const c = fieldCounts(true);
    const o = fieldOverall(c);
    expect(c.adults).toEqual([15, 16]);
    expect(c.children).toEqual([14, 16]);
    expect(c.older).toEqual([14, 16]);
    expect(o).toEqual({ right: 43, total: 48, pct: 90 });
    expect(groupPct(c.children)).toBeGreaterThanOrEqual(80);
    expect(groupPct(c.older)).toBeGreaterThanOrEqual(80);
  });
});

describe("Spectrogram shape", () => {
  it("uses 16 kHz, 30 ms every 20 ms, 40 bands → 49 × 40 = 1,960", () => {
    expect(samples(30)).toBe(480);
    expect(samples(20)).toBe(320);
    expect(frameCount(16_000, 480, 320)).toBe(49);
    expect(spectrogramShape(30, 20, "bands")).toEqual({ frames: 49, bands: 40, numbers: 1_960 });
  });

  it("uses 25 ms every 10 ms → 98 × 40 = 3,920, and 10 MFCCs → 49 × 10 = 490", () => {
    expect(samples(25)).toBe(400);
    expect(samples(10)).toBe(160);
    expect(frameCount(16_000, 400, 160)).toBe(98);
    expect(spectrogramShape(25, 10, "bands")).toEqual({ frames: 98, bands: 40, numbers: 3_920 });
    expect(spectrogramShape(30, 20, "mfcc")).toEqual({ frames: 49, bands: 10, numbers: 490 });
  });
});

describe("Stream detections", () => {
  it("at threshold 0.5, smooth 1 and quiet 0 is 161 detections, 151 of them false", () => {
    expect(streamResult(0.5, 1, 0, false)).toEqual({
      detections: 161, trueDetects: 10, falseAccepts: 151, falseRejects: 0, faPerHour: 9060,
    });
  });

  it("a quiet time of 1 s is 18 detections, 10 right and 8 false accepts (480 an hour)", () => {
    expect(streamResult(0.5, 1, 1, false)).toEqual({
      detections: 18, trueDetects: 10, falseAccepts: 8, falseRejects: 0, faPerHour: 480,
    });
  });

  it("smoothing the last 5 scores leaves 4 false accepts (240 an hour) and 0 false rejects", () => {
    expect(streamResult(0.5, 5, 1, false)).toEqual({
      detections: 14, trueDetects: 10, falseAccepts: 4, falseRejects: 0, faPerHour: 240,
    });
  });

  it("threshold 0.8 instead gives 0 false accepts and misses 4 of 10 keywords", () => {
    const r = streamResult(0.8, 1, 0, false);
    expect(r.falseAccepts).toBe(0);
    expect(r.falseRejects).toBe(4);
    expect(r.trueDetects).toBe(6);
  });

  it("teaching that “Ya Mohamed” is not the word, with smoothing and 0.5, gives 0 and 0", () => {
    expect(streamResult(0.5, 5, 1, true)).toEqual({
      detections: 10, trueDetects: 10, falseAccepts: 0, falseRejects: 0, faPerHour: 0,
    });
  });
});

describe("levels", () => {
  const off = {
    seenTimerClip: false, seenTamerClip: false, testedTamerHigh: false, addedTamer: false, trainedTamer: false,
    testedTamerLow: false, testedTimerAfter: false, addedNoise: false, testedTimerNoise: false,
    fieldFirst: false, addedChildren: false, addedOlder: false, fieldTrained: false, fieldAgain: false,
    seenShape: false, changedFrameHop: false, seenMfcc: false, seenDry: false,
    stream161: false, streamQuiet: false, streamSmooth: false, stream08: false, streamTaught: false,
  };
  it("stays closed until each official path is done", () => {
    expect(levels(off)).toEqual({ l1: false, l2: false, l3: false });
    expect(levels({ ...off, seenTimerClip: true, seenTamerClip: true, testedTamerHigh: true, addedTamer: true, trainedTamer: true, testedTamerLow: true, testedTimerAfter: true, addedNoise: true, testedTimerNoise: true }).l1).toBe(true);
    expect(levels({ ...off, fieldFirst: true, addedChildren: true, addedOlder: true, fieldTrained: true, fieldAgain: true }).l2).toBe(true);
    expect(levels({ ...off, seenShape: true, changedFrameHop: true, seenMfcc: true, seenDry: true, stream161: true, streamQuiet: true, streamSmooth: true, stream08: true, streamTaught: true }).l3).toBe(true);
  });
});
