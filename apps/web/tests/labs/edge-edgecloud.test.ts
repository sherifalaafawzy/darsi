import { describe, expect, it } from "vitest";
import {
  BATTERY_MAH, LTE_MA, MOTOR_BYTES_PER_S, MOTOR_CHIP_S, MOTOR_CLOUD_2G_S, MOTOR_CLOUD_4G_S,
  READING_BYTES, SOUND_BYTES_PER_S, WAKE_CLOUD_3G_S, WAKE_DEVICE_S,
  dataBytesPerDayRaw, daysFromHours, factors, kb, levels, mb, resultBytesPerDay,
} from "../../src/labs/apps/edgecloud/model";

describe("edgecloud model — exact lesson figures", () => {
  it("wake word: 16,000 × 2 × 86,400 = 2,764.8 MB a day, about 276 MB squeezed ten times", () => {
    expect(SOUND_BYTES_PER_S).toBe(32_000);
    expect(dataBytesPerDayRaw("wake")).toBe(2_764_800_000);
    expect(mb(dataBytesPerDayRaw("wake"), 1)).toBe(2764.8);
    expect(mb(dataBytesPerDayRaw("wake") / 10, 0)).toBe(276);
    const cloud = factors({ caseId: "wake", where: "cloud", network: "3g" });
    expect(cloud.delayS).toBe(WAKE_CLOUD_3G_S);
    expect(cloud.delayS).toBe(0.5);
    expect(cloud.dataBytes).toBe(2_764_800_000);
    expect(cloud.worksOffline).toBe(false);
    expect(cloud.leaves).toBe("sound");
    const squeezed = factors({ caseId: "wake", where: "cloud", network: "3g", squeeze: true });
    expect(squeezed.dataBytes).toBe(276_480_000);
    const device = factors({ caseId: "wake", where: "device", network: "3g" });
    expect(device.delayS).toBe(WAKE_DEVICE_S);
    expect(device.delayS!).toBeLessThan(0.1);
    expect(device.dataBytes).toBe(0);
    expect(device.worksOffline).toBe(true);
    expect(device.leaves).toBe("nothing");
    const down = factors({ caseId: "wake", where: "cloud", network: "none" });
    expect(down.delayS).toBeNull();
    expect(down.worksOffline).toBe(false);
    expect(factors({ caseId: "wake", where: "device", network: "none" }).worksOffline).toBe(true);
  });

  it("a hard question is the one row the cloud wins: the model is too big for the phone", () => {
    const cloud = factors({ caseId: "hard", where: "cloud", network: "3g" });
    const device = factors({ caseId: "hard", where: "device", network: "3g" });
    expect(cloud.needsBigModel).toBe(true);
    expect(device.needsBigModel).toBe(true);
    expect(cloud.dataBytes).toBeLessThan(dataBytesPerDayRaw("wake"));
  });

  it("reading app: 19.2 MB a pupil a night, 768 MB for a class of 40; squeezed, about 1.9 MB and 77 MB", () => {
    expect(READING_BYTES).toBe(19_200_000);
    expect(mb(READING_BYTES, 1)).toBe(19.2);
    expect(mb(dataBytesPerDayRaw("reading", 40), 0)).toBe(768);
    expect(mb(READING_BYTES / 10, 1)).toBe(1.9);
    expect(Math.round(mb(dataBytesPerDayRaw("reading", 40) / 10, 1))).toBe(77);
    const one = factors({ caseId: "reading", where: "cloud", network: "3g", pupils: 1 });
    expect(one.dataBytes).toBe(19_200_000);
    const forty = factors({ caseId: "reading", where: "cloud", network: "3g", pupils: 40 });
    expect(forty.dataBytes).toBe(768_000_000);
    const g2 = factors({ caseId: "reading", where: "cloud", network: "2g", pupils: 40 });
    expect(g2.delayS).toBeGreaterThan(one.delayS!);
    const none = factors({ caseId: "reading", where: "cloud", network: "none", pupils: 40 });
    expect(none.delayS).toBeNull();
    expect(none.worksOffline).toBe(false);
    const device = factors({ caseId: "reading", where: "device", network: "none", pupils: 40 });
    expect(device.worksOffline).toBe(true);
    expect(device.dataBytes).toBe(40);
    expect(device.leaves).toBe("result");
  });

  it("water motor: 2,400 B/s → 207.36 MB/day in the cloud; 28.8 KB/day on the chip (7,200× less)", () => {
    expect(MOTOR_BYTES_PER_S).toBe(2_400);
    expect(dataBytesPerDayRaw("motor")).toBe(207_360_000);
    expect(mb(dataBytesPerDayRaw("motor"), 2)).toBe(207.36);
    expect(resultBytesPerDay("motor")).toBe(28_800);
    expect(kb(resultBytesPerDay("motor"), 1)).toBe(28.8);
    expect(dataBytesPerDayRaw("motor") / resultBytesPerDay("motor")).toBe(7_200);
    const cloud4g = factors({ caseId: "motor", where: "cloud", network: "4g" });
    expect(cloud4g.delayS).toBe(MOTOR_CLOUD_4G_S);
    expect(cloud4g.delayS).toBeCloseTo(1.18, 2);
    expect(mb(cloud4g.dataBytes, 2)).toBe(207.36);
    expect(cloud4g.batteryHours).toBeCloseTo(BATTERY_MAH / LTE_MA, 5);
    expect(cloud4g.batteryHours).toBeCloseTo(8.54, 2);
    const chip = factors({ caseId: "motor", where: "device", network: "lora" });
    expect(chip.delayS).toBe(MOTOR_CHIP_S);
    expect(chip.dataBytes).toBe(28_800);
    expect(daysFromHours(chip.batteryHours!, 1)).toBe(13.3);
    const cloud2g = factors({ caseId: "motor", where: "cloud", network: "2g" });
    expect(cloud2g.delayS).toBe(MOTOR_CLOUD_2G_S);
    expect(cloud2g.delayS).toBe(2.08);
    const down = factors({ caseId: "motor", where: "cloud", network: "none" });
    expect(down.delayS).toBeNull();
    expect(down.worksOffline).toBe(false);
    expect(factors({ caseId: "motor", where: "device", network: "none" }).worksOffline).toBe(true);
  });

  it("three Try-it levels complete only after the official steps", () => {
    const none = levels({
      seenWakeCloud3g: false, seenWakeDeviceOffline: false,
      seenReading1: false, seenReading40: false, seenReading2g: false, seenReadingNone: false,
      seenMotorCloud4g: false, seenMotorChipLora: false, seenMotorDown: false,
    });
    expect(none).toEqual({ l1: false, l2: false, l3: false });
    const all = levels({
      seenWakeCloud3g: true, seenWakeDeviceOffline: true,
      seenReading1: true, seenReading40: true, seenReading2g: true, seenReadingNone: true,
      seenMotorCloud4g: true, seenMotorChipLora: true, seenMotorDown: true,
    });
    expect(all).toEqual({ l1: true, l2: true, l3: true });
  });
});
