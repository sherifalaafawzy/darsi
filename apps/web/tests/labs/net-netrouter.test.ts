import { afterPassword, DEVICES, DOORS, markRight, openDoors, START, type Settings } from "../../src/labs/apps/netrouter/model";

const fixed: Settings = { security: "mixed", wifiPass: "words", wps: false, admin: "changed", firmware: "new", remote: false, guest: true, apart: true, tvOnGuest: true, hideName: false };

describe("Lock down your router", () => {
  it("lists nine devices, seven of them the family's; android-8f3c and Galaxy-A12 are the two to check", () => {
    expect(DEVICES).toHaveLength(9);
    expect(DEVICES.filter((d) => !d.ours).map((d) => d.name)).toEqual(["android-8f3c", "Galaxy-A12"]);
  });

  it("marks are right when they match the family list", () => {
    const [tv, android] = [DEVICES[0], DEVICES[3]];
    expect(markRight(tv, "ours")).toBe(true);
    expect(markRight(tv, "check")).toBe(false);
    expect(markRight(android, "check")).toBe(true);
    expect(markRight(android, undefined)).toBe(false);
  });

  it("starts with seven doors open and each fix closes exactly one", () => {
    expect(DOORS).toHaveLength(7);
    expect(openDoors(START)).toHaveLength(7);
    const steps: Partial<Settings>[] = [{ security: "mixed" }, { wifiPass: "words" }, { wps: false }, { admin: "changed" }, { firmware: "new" }, { remote: false }, { guest: true, apart: true, tvOnGuest: true }];
    let s = START;
    steps.forEach((p, i) => { s = { ...s, ...p }; expect(openDoors(s)).toHaveLength(6 - i); });
    expect(s).toEqual(fixed);
  });

  it("a guest network that does not keep guests apart or that still has the TV off it leaves the door open", () => {
    expect(openDoors({ ...fixed, apart: false })).toEqual(["guest"]);
    expect(openDoors({ ...fixed, tvOnGuest: false })).toEqual(["guest"]);
  });

  it("hiding the network's name changes nothing in the count", () => {
    expect(openDoors({ ...START, hideName: true })).toEqual(openDoors(START));
    expect(openDoors({ ...fixed, hideName: true })).toEqual([]);
  });

  it("changing the password makes the family's seven join again and drops the two unknown devices", () => {
    expect(afterPassword(START)).toEqual({ rejoin: [], dropped: [] });
    const a = afterPassword({ ...START, wifiPass: "words" });
    expect(a.rejoin).toHaveLength(7);
    expect(a.dropped).toEqual(["android-8f3c", "Galaxy-A12"]);
  });
});
