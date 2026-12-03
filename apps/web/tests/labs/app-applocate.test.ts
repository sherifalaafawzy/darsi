import {
  approxRadiusM, batteryShare, dataKbAnHour, errorM, fixesAnHour, GAP_M, gpsJoulesAnHour,
  HIGH_GPS_J_HOUR, isRunning, meetsGoal, tellsStopsApart,
} from "../../src/labs/apps/applocate/model";

describe("Just enough location", () => {
  it("stops are 400 m apart, so an error of at most 200 m tells them apart", () => {
    expect(GAP_M).toBe(400);
    expect(errorM("high")).toBe(5);
    expect(errorM("balanced")).toBe(100);
    expect(tellsStopsApart("high")).toBe(true);
    expect(tellsStopsApart("balanced")).toBe(true);
    expect(tellsStopsApart("approximate")).toBe(false);
  });

  it("approximate permission is about 3 km², a radius of about 977 m", () => {
    expect(approxRadiusM).toBeCloseTo(977, 0);
    expect(errorM("approximate")).toBeCloseTo(977, 0);
    expect(errorM("approximate") > 200).toBe(true);
  });

  it("plan A: GPS every second is 3,600 fixes and 540 KB an hour, about 835 J (1.51%)", () => {
    expect(fixesAnHour(1)).toBe(3600);
    expect(dataKbAnHour(3600)).toBe(540);
    expect(gpsJoulesAnHour("high", 1, true)).toBe(HIGH_GPS_J_HOUR);
    expect(batteryShare(HIGH_GPS_J_HOUR)).toBeCloseTo(0.0151, 4);
  });

  it("plan B: balanced every 30 s is 120 fixes and 18 KB, and tells the stops apart", () => {
    expect(fixesAnHour(30)).toBe(120);
    expect(dataKbAnHour(120)).toBe(18);
    expect(tellsStopsApart("balanced")).toBe(true);
    expect(gpsJoulesAnHour("balanced", 30, true)).toBe(0);
  });

  it("plan C: approximate cannot tell the stops apart, even at 30 s", () => {
    expect(fixesAnHour(30)).toBe(120);
    expect(dataKbAnHour(120)).toBe(18);
    expect(tellsStopsApart("approximate")).toBe(false);
    expect(meetsGoal("approximate", 30, false, true)).toBe(false);
  });

  it("the goal is balanced, 30 s, map open, no background: tells stops apart with the fewest useful fixes", () => {
    expect(meetsGoal("balanced", 30, false, true)).toBe(true);
    expect(meetsGoal("high", 1, true, true)).toBe(false); // background, too many fixes
    expect(meetsGoal("high", 30, false, true)).toBe(false); // more accuracy than needed
    expect(meetsGoal("balanced", 1, false, true)).toBe(false);
    expect(meetsGoal("balanced", 30, true, true)).toBe(false);
    expect(meetsGoal("balanced", 30, false, false)).toBe(false);
  });

  it("updates stop when the map is closed and background is off", () => {
    expect(isRunning(true, false)).toBe(true);
    expect(isRunning(false, false)).toBe(false);
    expect(isRunning(false, true)).toBe(true);
    expect(gpsJoulesAnHour("high", 1, false)).toBe(0);
  });
});
