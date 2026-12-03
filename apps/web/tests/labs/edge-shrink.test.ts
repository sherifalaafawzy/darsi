import { describe, expect, it } from "vitest";
import {
  HALL, boardAccuracy, boardBytes, boardParams, fitsFlash, hallFits, kb, layerCounts, levels, standardWeights, depthwiseWeights, timesFewer,
} from "../../src/labs/apps/shrink/model";

describe("Layer counts", () => {
  it("a standard 48 × 48 layer, 32 to 64 channels, 3 × 3, has 18,432 weights and 42,467,328 MACs", () => {
    expect(standardWeights(32, 64, 3)).toBe(18_432);
    const r = layerCounts("standard", 48, 32, 64, 3);
    expect(r.weights).toBe(18_432);
    expect(r.macs).toBe(42_467_328);
  });

  it("the depthwise separable pair has 2,336 weights and 5,382,144 MACs, 7.9 times fewer", () => {
    expect(depthwiseWeights(32, 64, 3)).toBe(2_336);
    const r = layerCounts("depthwise", 48, 32, 64, 3);
    expect(r.weights).toBe(2_336);
    expect(r.macs).toBe(5_382_144);
    expect(timesFewer(48, 32, 64, 3)).toBe(7.9);
  });

  it("with out channels 128 and input 24, the standard and depthwise counts follow the same formulae", () => {
    const std = layerCounts("standard", 24, 32, 128, 3);
    const dw = layerCounts("depthwise", 24, 32, 128, 3);
    expect(std.weights).toBe(3 * 3 * 32 * 128);
    expect(std.macs).toBe(24 * 24 * std.weights);
    expect(dw.weights).toBe(3 * 3 * 32 + 32 * 128);
    expect(dw.macs).toBe(24 * 24 * dw.weights);
    expect(timesFewer(24, 32, 128, 3)).toBe(8.4);
  });
});

describe("Hall person detector", () => {
  it("takes a 96 × 96 grey picture (9,216 bytes), 36,626 parameters and 3.7 million MACs, inside 250 KB and 60 million", () => {
    expect(HALL.bytes).toBe(9_216);
    expect(HALL.params).toBe(36_626);
    expect(HALL.macs).toBe(3_700_000);
    expect(HALL.flashLimit).toBe(250_000);
    expect(HALL.macLimit).toBe(60_000_000);
    const f = hallFits();
    expect(f.fitsFlash).toBe(true);
    expect(f.fitsMacs).toBe(true);
    expect(kb(HALL.params * 4)).toBe(147);
  });
});

describe("Custom network, 64 KB flash", () => {
  it("the default 2-layer 32-neuron 32-bit model is over 64 KB, and 8-bit fits and stays at or above 90%", () => {
    expect(boardParams(2, 32)).toBe(490 * 32 + 32 * 32 + 32 * 4);
    const bytes32 = boardBytes(2, 32, 32, 0);
    const bytes8 = boardBytes(2, 32, 8, 0);
    expect(fitsFlash(bytes32)).toBe(false);
    expect(fitsFlash(bytes8)).toBe(true);
    expect(boardAccuracy(2, 32, 8, 0)).toBeGreaterThanOrEqual(90);
    expect(bytes32 / bytes8).toBe(4);
  });
});

describe("levels", () => {
  it("needs the official layer pair, the 128 / 24 change, and the hall detector", () => {
    expect(levels({ officialStd: false, officialDw: false, altOut: false, altIn: false, seenHall: false })).toEqual({ l1: false, l2: false, l3: false });
    expect(levels({ officialStd: true, officialDw: true, altOut: false, altIn: false, seenHall: false }).l1).toBe(true);
    expect(levels({ officialStd: true, officialDw: true, altOut: true, altIn: true, seenHall: false }).l2).toBe(true);
    expect(levels({ officialStd: true, officialDw: true, altOut: true, altIn: true, seenHall: true })).toEqual({ l1: true, l2: true, l3: true });
  });
});
