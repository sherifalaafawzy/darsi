import { describe, expect, it } from "vitest";
import {
  EMULATOR_MS, LAPTOP_MS, LONG_WAIT, SHORT_WAIT,
  bugCaught, bugShipped, meetsGoal, saveAtMs, testVerdict,
} from "../../src/labs/apps/apptest/model";

const base = { fakeRepo: false, broken: false, skip: false, spinner: false };

describe("Tests that run every time", () => {
  it("Wait 300 ms is green on a fast laptop (180 ms) and red on a CI emulator (800 ms)", () => {
    expect(LAPTOP_MS).toBe(180);
    expect(EMULATOR_MS).toBe(800);
    expect(SHORT_WAIT).toBe(300);
    expect(testVerdict({ ...base, machine: "laptop", wait: "fixed300" })).toBe("green");
    expect(testVerdict({ ...base, machine: "emulator", wait: "fixed300" })).toBe("red");
    expect(saveAtMs("emulator", false, false)).toBe(800);
  });

  it("Wait for Saved with a 2,000 ms timeout stays green on both machines", () => {
    expect(LONG_WAIT).toBe(2000);
    expect(testVerdict({ ...base, machine: "laptop", wait: "waitSaved" })).toBe("green");
    expect(testVerdict({ ...base, machine: "emulator", wait: "waitSaved" })).toBe("green");
  });

  it("skipping the test lets the outbox bug slip into the release", () => {
    const skipped = testVerdict({ ...base, machine: "emulator", wait: "fixed300", broken: true, skip: true });
    expect(skipped).toBe("skipped");
    expect(bugShipped(true, skipped)).toBe(true);
    expect(bugCaught(true, skipped)).toBe(false);
  });

  it("waiting for Saved catches a broken button, because the save never comes", () => {
    const caught = testVerdict({ ...base, machine: "emulator", wait: "waitSaved", broken: true });
    expect(saveAtMs("emulator", false, true)).toBeNull();
    expect(caught).toBe("red");
    expect(bugCaught(true, caught)).toBe(true);
    expect(bugShipped(true, caught)).toBe(false);
  });

  it("a fake repository finishes at once, so both machines stay green", () => {
    expect(saveAtMs("emulator", true, false)).toBe(0);
    expect(testVerdict({ ...base, machine: "laptop", wait: "waitSaved", fakeRepo: true })).toBe("green");
    expect(testVerdict({ ...base, machine: "emulator", wait: "waitSaved", fakeRepo: true })).toBe("green");
    expect(testVerdict({ ...base, machine: "emulator", wait: "fixed300", fakeRepo: true })).toBe("green");
  });

  it("a fixed 2,000 ms wait still fails if a spinner never settles under pumpAndSettle", () => {
    expect(testVerdict({ ...base, machine: "emulator", wait: "fixed2000" })).toBe("green");
    expect(testVerdict({ ...base, machine: "emulator", wait: "pumpAndSettle", spinner: true })).toBe("red");
    expect(testVerdict({ ...base, machine: "laptop", wait: "pumpAndSettle", spinner: true })).toBe("red");
    expect(testVerdict({ ...base, machine: "emulator", wait: "waitSaved", spinner: true })).toBe("green");
  });

  it("the goal is a green suite on the emulator, a caught bug, no skipped tests, and Wait for Saved", () => {
    expect(meetsGoal({ wait: "waitSaved", fakeRepo: true, skip: false, spinner: false, seenCaught: true })).toBe(true);
    expect(meetsGoal({ wait: "fixed300", fakeRepo: true, skip: false, spinner: false, seenCaught: true })).toBe(false);
    expect(meetsGoal({ wait: "waitSaved", fakeRepo: true, skip: true, spinner: false, seenCaught: true })).toBe(false);
    expect(meetsGoal({ wait: "waitSaved", fakeRepo: false, skip: false, spinner: false, seenCaught: true })).toBe(false);
    expect(meetsGoal({ wait: "waitSaved", fakeRepo: true, skip: false, spinner: false, seenCaught: false })).toBe(false);
  });
});
