import { describe, expect, it } from "vitest";
import {
  FONTS, FREE_ON_PHONE, MODEL, OTHER, PHOTOS,
  closedTestingBlocked, fatApk, formHonest, freeAfterInstall, meetsGoal,
  playDownload, startupS, uploadSize, youssefDownload,
} from "../../src/labs/apps/apprelease/model";

const honest = { addresses: true, phones: true, crashReporter: true, crashListed: true, noData: false };

describe("Small enough, and honest on the store", () => {
  it("a fat APK is 87 MB: 22 × 3 ABIs + 6 + 6 + 3 + 6", () => {
    expect(fatApk()).toBe(87);
    expect(22 * 3 + MODEL + PHOTOS + FONTS + OTHER).toBe(87);
    expect(uploadSize("apk")).toBe(87);
    expect(youssefDownload("apk", false, 6, 3)).toBe(87);
  });

  it("an app bundle still uploads 87 MB, but Youssef downloads 43 MB (22 + 15 + 6)", () => {
    expect(uploadSize("bundle")).toBe(87);
    expect(playDownload(false, 6, 3)).toBe(43);
    expect(22 + 15 + 6).toBe(43);
    expect(youssefDownload("bundle", false, 6, 3)).toBe(43);
  });

  it("defer the model and shrink photos and fonts to 2 MB: the download falls to 32 MB", () => {
    expect(playDownload(true, 2, 2)).toBe(32);
    expect(22 + 0 + 2 + 2 + 6).toBe(32);
    expect(youssefDownload("bundle", true, 2, 2)).toBe(32);
  });

  it("on a phone with 120 MB free, a fat APK leaves 33 MB, a 32 MB slice leaves 88 MB", () => {
    expect(FREE_ON_PHONE).toBe(120);
    expect(freeAfterInstall(87)).toBe(33);
    expect(freeAfterInstall(43)).toBe(77);
    expect(freeAfterInstall(32)).toBe(88);
  });

  it("start-up is 4.8 s when the first screen loads the model and full photos, and 1.3 s after", () => {
    expect(startupS(true, true)).toBeCloseTo(4.8, 5);
    expect(1.3 + 1.9 + 1.6).toBeCloseTo(4.8, 5);
    expect(startupS(false, false)).toBeCloseTo(1.3, 5);
  });

  it("ticking No data collected while the crash reporter is on blocks closed testing", () => {
    expect(formHonest({ ...honest, noData: true })).toBe(false);
    expect(closedTestingBlocked({ crashReporter: true, noData: true, honest: false })).toBe(true);
    expect(formHonest(honest)).toBe(true);
    expect(formHonest({ ...honest, crashListed: false })).toBe(false);
    expect(formHonest({ ...honest, addresses: false })).toBe(false);
    expect(closedTestingBlocked({ crashReporter: true, noData: false, honest: true })).toBe(false);
  });

  it("the goal is a download at or under 32 MB, start-up at or under 1.3 s, and an honest form before closed testing", () => {
    const done = {
      build: "bundle" as const, modelDeferred: true, photoMb: 2, fontMb: 2,
      loadModel: false, decodePhotos: false, ...honest, closedPressed: true,
    };
    expect(meetsGoal(done)).toBe(true);
    expect(meetsGoal({ ...done, build: "apk" })).toBe(false);
    expect(meetsGoal({ ...done, modelDeferred: false })).toBe(false);
    expect(meetsGoal({ ...done, loadModel: true })).toBe(false);
    expect(meetsGoal({ ...done, noData: true })).toBe(false);
    expect(meetsGoal({ ...done, closedPressed: false })).toBe(false);
  });
});
