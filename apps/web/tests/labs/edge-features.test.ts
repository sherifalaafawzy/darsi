import { describe, expect, it } from "vitest";
import {
  FIRST_FEATURES, MYSTERY_10, ROLLING_10, SITTING_10, WALKING_10,
  hostelFeatures, mean, motorCloud, motorTest, nearestClass, networkParams, peakToPeak,
  roundTo, shakeResult, sportsResult, walkingOverlapsRolling,
} from "../../src/labs/apps/features/model";

describe("features model — exact lesson figures", () => {
  it("Steps or not?: first 10 Hz, 1 s windows match the school plan", () => {
    expect(mean(WALKING_10)).toBeCloseTo(2.3, 10);
    expect(peakToPeak(WALKING_10)).toBe(4.0);
    expect(mean(ROLLING_10)).toBeCloseTo(1.0, 10);
    expect(peakToPeak(ROLLING_10)).toBeCloseTo(0.8, 10);
    expect(roundTo(mean(SITTING_10), 2)).toBe(0.13);
    expect(peakToPeak(SITTING_10)).toBeCloseTo(0.1, 10);
    expect(mean(MYSTERY_10)).toBeCloseTo(2.2, 10);
    expect(peakToPeak(MYSTERY_10)).toBe(4.0);
    expect(FIRST_FEATURES.walking).toEqual({ mean: 2.3, p2p: 4.0 });
    expect(FIRST_FEATURES.rolling).toEqual({ mean: 1.0, p2p: 0.8 });
    expect(FIRST_FEATURES.bouncing).toEqual({ mean: 1.0, p2p: 0.8 });
    expect(FIRST_FEATURES.sitting).toEqual({ mean: 0.13, p2p: 0.1 });
    expect(nearestClass(FIRST_FEATURES.mystery)).toBe("walking");
  });

  it("at a 0.2 s window the walking dots spread into the rolling ones, but not at 1 s", () => {
    expect(walkingOverlapsRolling(10, 0.2)).toBe(true);
    expect(walkingOverlapsRolling(10, 1)).toBe(false);
  });

  it("Shake for help: Cousin only is 97% on the same recordings and 8 of 12 on Grandmother, then 11 of 12 with everyone", () => {
    const same = shakeResult(["cousin"], "same")!;
    expect(same.pct).toBe(97);
    expect(same.correct).toBe(97);
    const gm = shakeResult(["cousin"], "grandmother")!;
    expect(gm.correct).toBe(8);
    expect(gm.total).toBe(12);
    expect(gm.pct).toBe(67);
    expect(gm.rows.help).toEqual({ help: 1, walk: 0, bag: 3 });
    expect(gm.rows.walk).toEqual({ help: 0, walk: 4, bag: 0 });
    expect(gm.rows.bag).toEqual({ help: 1, walk: 0, bag: 3 });
    const all = shakeResult(["cousin", "aunt", "neighbour", "oldphone"], "grandmother")!;
    expect(all.correct).toBe(11);
    expect(all.total).toBe(12);
    expect(all.pct).toBe(92);
    expect(all.rows.help.help).toBe(4);
    expect(shakeResult([], "same")).toBeNull();
  });

  it("Sports-day hops: 98% on the same pupils, hop 12 of 24 on Grade 7, then hop 22 of 24 on new Grade 7 after adding four others", () => {
    const same = sportsResult(["g10"], "same")!;
    expect(same.pct).toBe(98);
    const g7 = sportsResult(["g10"], "g7")!;
    expect(g7.rows.hop).toEqual({ hop: 12, walk: 12, stand: 0 });
    expect(g7.rows.walk).toEqual({ hop: 0, walk: 24, stand: 0 });
    expect(g7.rows.stand).toEqual({ hop: 0, walk: 0, stand: 24 });
    const next = sportsResult(["g10", "g7other"], "g7new")!;
    expect(next.rows.hop.hop).toBe(22);
    expect(next.rows.hop.walk).toBe(2);
    expect(sportsResult([], "same")).toBeNull();
  });

  it("Water motor clean windows and the 0.03 g noise change on peak-to-peak", () => {
    expect(hostelFeatures("normal", 0)).toEqual({ rms: 0.146, p2p: 0.426, crossings: 95, topHz: 48 });
    expect(hostelFeatures("dry", 0)).toEqual({ rms: 0.128, p2p: 0.586, crossings: 237, topHz: 147 });
    expect(hostelFeatures("off", 0).rms).toBe(0.003);
    const noisy = hostelFeatures("normal", 0.03);
    expect(noisy.p2p).toBe(0.472);
    expect(noisy.topHz).toBe(48);
    expect(noisy.crossings).toBe(95);
  });

  it("720 windows: dry sits far to the right in crossings, while RMS overlaps normal", () => {
    const pts = motorCloud(0);
    expect(pts).toHaveLength(720);
    const normal = pts.filter((p) => p.state === "normal");
    const dry = pts.filter((p) => p.state === "dry");
    expect(Math.min(...dry.map((p) => p.crossings))).toBeGreaterThan(Math.max(...normal.filter((p) => p.home !== 11).map((p) => p.crossings)));
    const nR = normal.map((p) => p.rms), dR = dry.map((p) => p.rms);
    expect(Math.max(...nR)).toBeGreaterThan(Math.min(...dR));
    expect(Math.min(...nR)).toBeLessThan(Math.max(...dR));
  });

  it("Classes: official scores for nearest example, nearest centre and the small network", () => {
    const exW = motorTest("example", "window")!;
    expect(exW.correct).toBe(144);
    expect(exW.total).toBe(144);
    expect(exW.homesInBoth).toBe(12);
    expect(exW.trainN).toBe(576);
    const exH = motorTest("example", "home")!;
    expect(exH.correct).toBe(108);
    expect(exH.total).toBe(120);
    expect(exH.homesInBoth).toBe(0);
    expect(exH.trainN).toBe(600);
    expect(exH.nour).toEqual({ correct: 48, total: 60, normalCalledDry: 12 });
    const cW = motorTest("centre", "window")!;
    expect(cW.correct).toBe(138);
    expect(cW.total).toBe(144);
    const cH = motorTest("centre", "home")!;
    expect(cH.correct).toBe(108);
    expect(motorTest("network", "home", 8, false)).toBeNull();
    const net = motorTest("network", "home", 8, true)!;
    expect(networkParams(8)).toBe(51);
    expect(networkParams(2)).toBe(15);
    expect(networkParams(32)).toBe(195);
    expect(net.correct).toBe(106);
    expect(net.total).toBe(120);
    expect(net.validation).toEqual({ correct: 120, total: 120 });
    expect(net.rows.normal).toEqual({ off: 0, normal: 26, dry: 14 });
    expect(motorTest("network", "home", 2, true)!.correct).toBe(104);
    expect(motorTest("network", "home", 32, true)!.correct).toBe(106);
  });
});
