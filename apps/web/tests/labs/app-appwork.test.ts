import {
  arrivesAt, BATTERY_J, batteryShare, dataKb, fmtTime, GOAL_BATTERY, joules, JOULES_PER_WAKE,
  meetsGoal, runsPerDay, wakeupsADay, withinFiveOfEight,
} from "../../src/labs/apps/appwork/model";

describe("Reminders and background work", () => {
  it("raises a 5-minute sync to 15 minutes: 96 wake-ups a day", () => {
    expect(runsPerDay(5)).toBe(96);
    expect(runsPerDay(15)).toBe(96);
    expect(runsPerDay(30)).toBe(48);
    expect(wakeupsADay("poll5")).toBe(96);
  });

  it("each wake-up costs 6 J, so polling is 576 J and 1.04% of a 55,440 J battery, plus 192 KB", () => {
    expect(JOULES_PER_WAKE).toBe(6);
    expect(joules(96)).toBe(576);
    expect(batteryShare(576)).toBeCloseTo(0.0104, 4);
    expect(BATTERY_J).toBe(55_440);
    expect(dataKb(96)).toBe(192);
  });

  it("push twice a day costs 2 wake-ups and 12 J: 0.02%", () => {
    expect(wakeupsADay("push2")).toBe(2);
    expect(joules(2)).toBe(12);
    expect(batteryShare(12)).toBeCloseTo(0.0002, 4);
    expect(dataKb(2)).toBe(4);
  });

  it("a local reminder at 8:00 uses no network, but arrives at 8:47 on a phone dozing since 1:00", () => {
    expect(wakeupsADay("local8")).toBe(0);
    expect(joules(0)).toBe(0);
    expect(fmtTime(arrivesAt("local8", "dozing", "yes"))).toBe("08:47");
    expect(fmtTime(arrivesAt("local8", "awake", "yes"))).toBe("08:00");
  });

  it("with notifications denied, nothing appears", () => {
    expect(arrivesAt("local8", "dozing", "no")).toBe(null);
    expect(arrivesAt("priority755", "dozing", "no")).toBe(null);
    expect(arrivesAt("poll5", "awake", "no")).toBe(null);
  });

  it("a high-priority push at 7:55 arrives at once even in Doze, within 5 minutes of 8:00, under 0.1% battery", () => {
    expect(fmtTime(arrivesAt("priority755", "dozing", "yes"))).toBe("07:55");
    expect(withinFiveOfEight(7 * 60 + 55)).toBe(true);
    expect(withinFiveOfEight(8 * 60 + 47)).toBe(false);
    expect(wakeupsADay("priority755")).toBe(1);
    expect(batteryShare(joules(1)) < GOAL_BATTERY).toBe(true);
    expect(meetsGoal("priority755", "dozing", "yes")).toBe(true);
  });

  it("polling, ordinary push and a late local reminder miss the goal on a dozing phone", () => {
    expect(meetsGoal("poll5", "dozing", "yes")).toBe(false);
    expect(meetsGoal("push2", "dozing", "yes")).toBe(false);
    expect(meetsGoal("local8", "dozing", "yes")).toBe(false);
    expect(meetsGoal("priority755", "dozing", "no")).toBe(false);
    expect(meetsGoal("priority755", "awake", "yes")).toBe(false);
  });
});
