import { firstJump, HOPS, ROUTER_PING, SERVER_PING, stats } from "../../src/labs/apps/traceroute/model";

describe("Ping and traceroute", () => {
  it("ten pings to the router all come back in about 4 ms", () => {
    expect(stats(ROUTER_PING)).toEqual({ sent: 10, lost: 0, avg: 4, min: 3, max: 5, jitter: expect.any(Number) });
  });

  it("the Thursday evening server pings give 1 of 10 lost, average 130, lowest 96, highest 170, jitter 36", () => {
    expect(stats(SERVER_PING.thursday.evening)).toEqual({ sent: 10, lost: 1, avg: 130, min: 96, max: 170, jitter: 36 });
  });

  it("the morning pings come back with no loss and an average of 62 ms", () => {
    const m = stats(SERVER_PING.thursday.morning);
    expect(m.lost).toBe(0);
    expect(m.avg).toBe(62);
  });

  it("the delay jumps at hop 4 in the evening (4, 9, 12, 118, 130) and in the morning (4, 9, 12, 55, 62)", () => {
    expect(HOPS.thursday.evening).toEqual([4, 9, 12, 118, 130]);
    expect(HOPS.thursday.morning).toEqual([4, 9, 12, 55, 62]);
    expect(firstJump(HOPS.thursday.evening)).toBe(4);
    expect(firstJump(HOPS.thursday.morning)).toBe(4);
  });

  it("hop 3's 210 ms in the lonely spike case is not a jump that stays high", () => {
    expect(HOPS.spike.evening[2]).toBe(210);
    expect(firstJump(HOPS.spike.evening)).toBeNull();
  });
});
