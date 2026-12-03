import { describe, expect, it } from "vitest";
import {
  BAD_FLAGS, DEFAULT_FLAGS, TIME_2G, TIME_3G, TIMEOUT_S,
  isFixedMetro, isWhiteThenEmpty, loadTime, outcome, phaseAt,
} from "../../src/labs/apps/apicall/model";

describe("loading, empty or failed", () => {
  it("3G reaches Data at 0.95 s", () => {
    expect(loadTime("3g")).toBe(TIME_3G);
    expect(TIME_3G).toBe(0.95);
    expect(Math.round((0.6 + 0.3 + 0.004 + 0.048) * 100) / 100).toBe(0.95);
    expect(outcome("3g", DEFAULT_FLAGS)).toEqual({ phase: "data", at: 0.95, label: "data" });
    expect(phaseAt("3g", DEFAULT_FLAGS, 0)).toBe("loading");
    expect(phaseAt("3g", DEFAULT_FLAGS, 0.95)).toBe("data");
  });

  it("2G reaches Data at 2.62 s", () => {
    expect(loadTime("2g")).toBe(TIME_2G);
    expect(TIME_2G).toBe(2.62);
    expect(1.8 + 0.3 + 0.04 + 0.48).toBeCloseTo(2.62, 10);
    expect(outcome("2g", DEFAULT_FLAGS).at).toBe(2.62);
    expect(phaseAt("2g", DEFAULT_FLAGS, 2)).toBe("loading");
    expect(phaseAt("2g", DEFAULT_FLAGS, 2.62)).toBe("data");
  });

  it("the metro times out at 10 s, or 20 s with a silent retry", () => {
    expect(TIMEOUT_S).toBe(10);
    expect(outcome("metro", DEFAULT_FLAGS)).toEqual({ phase: "error", at: 10, label: "error" });
    expect(outcome("metro", { ...DEFAULT_FLAGS, silentRetry: true }).at).toBe(20);
  });

  it("hide loading, empty-on-error and silent retry: 20 s of white, then an empty list", () => {
    expect(isWhiteThenEmpty("metro", BAD_FLAGS)).toBe(true);
    expect(phaseAt("metro", BAD_FLAGS, 0)).toBe("white");
    expect(phaseAt("metro", BAD_FLAGS, 19)).toBe("white");
    expect(phaseAt("metro", BAD_FLAGS, 20)).toBe("empty");
    expect(outcome("metro", BAD_FLAGS)).toEqual({ phase: "empty", at: 20, label: "empty" });
  });

  it("the fixed metro call shows Loading, then an error at 10 s", () => {
    expect(isFixedMetro("metro", DEFAULT_FLAGS)).toBe(true);
    expect(phaseAt("metro", DEFAULT_FLAGS, 0)).toBe("loading");
    expect(phaseAt("metro", DEFAULT_FLAGS, 10)).toBe("error");
  });

  it("hiding the loading state is not enough on its own to pass the bad-path check", () => {
    expect(isWhiteThenEmpty("metro", { hideLoading: true, emptyOnError: false, silentRetry: true })).toBe(false);
    expect(isWhiteThenEmpty("3g", BAD_FLAGS)).toBe(false);
  });

  it("3G and 2G still succeed even with the bad flags", () => {
    expect(outcome("3g", BAD_FLAGS).phase).toBe("data");
    expect(outcome("2g", BAD_FLAGS).phase).toBe("data");
  });
});
