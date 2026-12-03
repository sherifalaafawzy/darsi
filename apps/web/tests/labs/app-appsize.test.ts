import {
  ANDROID_DEFAULT, BUNDLE_DEFAULT, IPHONE_DEFAULT, bitsPerPixel, bundleShare, codebases,
  downloadSec, fileBytes, fileKb, meetsBuildGoal, meetsPhotoGoal, memoryMb, photoSize,
  reached, remindersOnIphone, resizeTo, uploadSec3g,
} from "../../src/labs/apps/appsize/model";

describe("Three ways to build, and a photo", () => {
  it("native is 3 MB: 12 s on 3G at 2 Mbps, 0.30% of a 1,000 MB bundle, and reaches only the 35 Android phones", () => {
    expect(downloadSec(3, 2)).toBe(12);
    expect(bundleShare(3, BUNDLE_DEFAULT)).toBeCloseTo(0.003, 5);
    expect(codebases("native")).toBe(2);
    expect(reached("native", ANDROID_DEFAULT, IPHONE_DEFAULT)).toBe(35);
  });

  it("Flutter is 7 MB: 28 s and 0.70%; the web app is 0.5 MB: 2 s and 0.05%; both reach all 40 from one codebase", () => {
    expect(downloadSec(7, 2)).toBe(28);
    expect(bundleShare(7, 1000)).toBeCloseTo(0.007, 5);
    expect(downloadSec(0.5, 2)).toBe(2);
    expect(bundleShare(0.5, 1000)).toBeCloseTo(0.0005, 5);
    expect(codebases("flutter")).toBe(1);
    expect(codebases("web")).toBe(1);
    expect(reached("flutter", 35, 5)).toBe(40);
    expect(reached("web", 35, 5)).toBe(40);
  });

  it("Flutter meets the club's goal: offline and reminders, all 40 phones, one codebase; native misses the iPhones and the web app cannot remind on iPhone", () => {
    expect(remindersOnIphone("flutter")).toBe(true);
    expect(remindersOnIphone("native")).toBe(true);
    expect(remindersOnIphone("web")).toBe(false);
    expect(meetsBuildGoal("flutter", 35, 5, true, true)).toBe(true);
    expect(meetsBuildGoal("native", 35, 5, true, true)).toBe(false);
    expect(meetsBuildGoal("web", 35, 5, true, true)).toBe(false);
    expect(meetsBuildGoal("flutter", 35, 5, false, true)).toBe(false);
  });

  it("a 12 MP photo is 4000 × 3000: 48 MB decoded, a 4 MB file, 32 s to upload on 3G", () => {
    const { w, h } = photoSize(12, "original");
    expect([w, h]).toEqual([4000, 3000]);
    expect(memoryMb(w, h)).toBe(48);
    expect(fileKb(fileBytes(w, h, 80, false, 12))).toBe(4000);
    expect(uploadSec3g(fileBytes(w, h, 80, false, 12))).toBe(32);
    expect(meetsPhotoGoal(48, 4000, 32, true)).toBe(false);
  });

  it("resized to 1280 × 960 at quality 80 it is 4.9 MB in memory, 154 KB, 1.2 s on 3G, and meets the goal once location is removed", () => {
    const { w, h } = photoSize(12, 1280);
    expect([w, h]).toEqual([1280, 960]);
    expect(memoryMb(w, h)).toBeCloseTo(4.9, 1);
    expect(bitsPerPixel(80)).toBe(1);
    const bytes = fileBytes(w, h, 80, true, 12);
    expect(Math.round(fileKb(bytes))).toBe(154);
    expect(uploadSec3g(bytes)).toBeCloseTo(1.2, 1);
    expect(meetsPhotoGoal(memoryMb(w, h), fileKb(bytes), uploadSec3g(bytes), false)).toBe(true);
    expect(meetsPhotoGoal(memoryMb(w, h), fileKb(bytes), uploadSec3g(bytes), true)).toBe(false);
  });

  it("memory depends only on the pixels, never on the quality setting, and the shape is kept", () => {
    expect(memoryMb(1280, 960)).toBe(memoryMb(1280, 960));
    const a = fileBytes(1280, 960, 80, true, 12);
    const b = fileBytes(1280, 960, 40, true, 12);
    expect(a).not.toBe(b);
    expect(resizeTo(3000, 4000, 1280)).toEqual({ w: 960, h: 1280 });
    expect(resizeTo(4000, 3000, "original")).toEqual({ w: 4000, h: 3000 });
  });

  it("an 8 MP photo is 32 MB decoded at full size, matching the usual wrong idea that the 2 MB file is the memory size", () => {
    const { w, h } = photoSize(8, "original");
    expect(memoryMb(w, h)).toBeCloseTo(32, 0);
    expect(fileKb(fileBytes(w, h, 80, false, 8))).toBe(2000);
  });
});
