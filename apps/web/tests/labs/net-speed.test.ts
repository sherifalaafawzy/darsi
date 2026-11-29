import { latency, shown, time } from "../../src/labs/apps/speed/model";

const t = (job: "update" | "move" | "page", mbps: number, server: "frankfurt" | "cairo", cut = false) => time(job, mbps, latency(server, cut));

describe("Bandwidth or latency?", () => {
  it("the 300 MB update takes 120 s at 20 Mbps and 24 s at 100 Mbps from Frankfurt", () => {
    expect(shown("update", t("update", 20, "frankfurt").total)).toBe(120);
    expect(shown("update", t("update", 100, "frankfurt").total)).toBe(24);
  });

  it("the game move takes 60 ms from Frankfurt at any bandwidth, and 10 ms from the Cairo copy", () => {
    expect(shown("move", t("move", 20, "frankfurt").total)).toBe(60);
    expect(shown("move", t("move", 100, "frankfurt").total)).toBe(60);
    expect(shown("move", t("move", 20, "cairo").total)).toBe(10);
  });

  it("the web page (30 requests, 600 KB) takes 2.0 s from Frankfurt, 0.5 s from Cairo and 3.2 s with the cable cut", () => {
    expect(shown("page", t("page", 20, "frankfurt").total)).toBe(2);
    expect(shown("page", t("page", 20, "cairo").total)).toBe(0.5);
    expect(shown("page", t("page", 20, "frankfurt", true).total)).toBe(3.2);
    expect(latency("frankfurt", true)).toBe(100);
    expect(latency("cairo", true)).toBe(10);
  });

  it("splits the time into travelling and sending the data", () => {
    const x = t("page", 20, "frankfurt");
    expect(x.travel).toBeCloseTo(1.8, 6);
    expect(x.data).toBeCloseTo(0.24, 6);
  });
});
