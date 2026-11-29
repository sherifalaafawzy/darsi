import { run, spans } from "../../src/labs/apps/transport/model";

describe("TCP or UDP?", () => {
  it("TCP at 10% loss and 50 ms: handshake, ten packets, packet 4 sent again: 10 of 10 in 150 ms", () => {
    const r = run("tcp", 10, 50);
    expect(r.delivered).toBe(10);
    expect(r.time).toBe(150);
    expect(r.events.map((e) => e.kind)).toEqual(["hello", "back", "ready", "send", "ack", "send", "ack"]);
    expect(spans(r.events[4].packets)).toBe("1–3, 5–10");
    expect(r.events[5].packets).toEqual([4]);
  });

  it("UDP at 10% loss: 9 of 10 in 25 ms, packet 4 skipped", () => {
    const r = run("udp", 10, 50);
    expect(r.delivered).toBe(9);
    expect(r.time).toBe(25);
    expect(r.lost).toEqual([4]);
  });

  it("at 30% loss TCP needs 200 ms and UDP delivers 7 in 25 ms", () => {
    expect(run("tcp", 30, 50)).toMatchObject({ delivered: 10, time: 200 });
    expect(run("udp", 30, 50)).toMatchObject({ delivered: 7, time: 25 });
  });

  it("with no loss TCP still pays for the handshake (100 ms) and UDP needs one way", () => {
    expect(run("tcp", 0, 50).time).toBe(100);
    expect(run("udp", 0, 50)).toMatchObject({ delivered: 10, time: 25 });
  });

  it("in a call UDP leaves a 20 ms gap per lost packet and TCP pauses the sound for a round trip per resend", () => {
    expect(run("udp", 10, 50).gap).toBe(20);
    expect(run("tcp", 10, 50).gap).toBe(50);
    expect(run("tcp", 30, 100).gap).toBe(200);
  });
});
