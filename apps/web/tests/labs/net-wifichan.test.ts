import { CHANNELS, overlaps, quality, SIGNAL, speed } from "../../src/labs/apps/wifichan/model";

describe("Wi-Fi that works", () => {
  it("reads −45 and −51 in the living room and −69 and −79 in the bedroom with the router in the living room", () => {
    expect(SIGNAL.living.living).toEqual([-45, -51]);
    expect(SIGNAL.living.bedroom).toEqual([-69, -79]);
    expect(SIGNAL.living.bedroom.map(quality)).toEqual(["fair", "weak"]);
  });

  it("with the router in the hallway the bedroom reads −55 and −63: good on both bands", () => {
    expect(SIGNAL.hallway.bedroom).toEqual([-55, -63]);
    expect(SIGNAL.hallway.bedroom.map(quality)).toEqual(["good", "good"]);
  });

  it("grades dBm: −67 or better good, to −70 fair, to −80 weak, below that it drops", () => {
    expect([-45, -67, -68, -70, -71, -80, -81].map(quality)).toEqual(["good", "good", "fair", "fair", "weak", "weak", "drops"]);
  });

  it("channel 1 overlaps 2 networks, 6 overlaps 4 and 11 overlaps 1 (channels fewer than five apart)", () => {
    expect(CHANNELS.map((c) => overlaps(c))).toEqual([2, 4, 1]);
  });

  it("at nine in the evening you get about 14 Mbps on channel 6 and about 36 on 11, of 72", () => {
    expect(Math.round(speed(6, "evening"))).toBe(14);
    expect(Math.round(speed(11, "evening"))).toBe(36);
    expect(Math.round(speed(1, "evening"))).toBe(24);
    expect(speed(6, "morning")).toBeGreaterThan(speed(6, "evening"));
  });
});
