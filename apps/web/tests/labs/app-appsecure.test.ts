import { describe, expect, it } from "vitest";
import {
  FINDINGS, FIX_ORDER, START, TESTED_GROUPS,
  allAudited, applyOfficialFix, checklistMatches, hiddenKeyFailsCode, meetsGoal,
  openFindings, testedGroups, zeroOpen,
} from "../../src/labs/apps/appsecure/model";
import type { SecureState } from "../../src/labs/apps/appsecure/model";

const audited: SecureState = {
  ...START,
  audited: { key: true, token: true, http: true, phone: true, receipt: true },
};

function fixed(extra: Partial<SecureState> = {}): SecureState {
  return {
    ...audited,
    keyFix: "server", tokenFix: "done", httpFix: "done", phoneFix: "done", receiptFix: "done",
    ticked: [...TESTED_GROUPS],
    ...extra,
  };
}

describe("Secrets that must not leak", () => {
  it("the first build has five findings: key, token, phone, http:// and the receipt", () => {
    expect(FINDINGS.map((f) => f.id)).toEqual(["key", "token", "phone", "http", "receipt"]);
    expect(openFindings(START)).toEqual(["key", "token", "http", "phone", "receipt"]);
    expect(FINDINGS.find((f) => f.id === "key")?.group).toBe("CODE");
    expect(FINDINGS.find((f) => f.id === "token")?.group).toBe("STORAGE");
    expect(FINDINGS.find((f) => f.id === "http")?.group).toBe("NETWORK");
    expect(FINDINGS.find((f) => f.id === "phone")?.group).toBe("PLATFORM");
    expect(FINDINGS.find((f) => f.id === "receipt")?.group).toBe("PLATFORM");
  });

  it("hiding the key in a different file still fails the CODE check", () => {
    expect(hiddenKeyFailsCode({ keyFix: "hide" })).toBe(true);
    expect(openFindings({ ...audited, keyFix: "hide" })).toContain("key");
    expect(zeroOpen({ ...fixed(), keyFix: "hide" })).toBe(false);
  });

  it("moving the key to the server clears CODE; the official order is key, HTTPS, backup, logs, receipt", () => {
    expect(openFindings({ ...audited, keyFix: "server" })).not.toContain("key");
    expect(FIX_ORDER).toEqual(["key", "http", "token", "phone", "receipt"]);
    const afterKey = applyOfficialFix(audited, "key");
    expect(afterKey.keyFix).toBe("server");
  });

  it("all five official fixes leave zero open findings", () => {
    expect(zeroOpen(fixed())).toBe(true);
    expect(openFindings(fixed())).toEqual([]);
    expect(zeroOpen(audited)).toBe(false);
  });

  it("the MASVS ticks must match the tests: CODE, STORAGE, NETWORK, PLATFORM and PRIVACY", () => {
    expect(allAudited(audited)).toBe(true);
    expect(testedGroups(audited)).toEqual([...TESTED_GROUPS]);
    expect(checklistMatches(fixed())).toBe(true);
    expect(checklistMatches({ ...fixed(), ticked: ["CODE", "STORAGE", "NETWORK", "PLATFORM", "PRIVACY", "CRYPTO"] })).toBe(false);
    expect(checklistMatches({ ...fixed(), ticked: ["CODE", "STORAGE", "NETWORK", "PLATFORM"] })).toBe(false);
    expect(checklistMatches({ ...START, ticked: [...TESTED_GROUPS] })).toBe(false);
  });

  it("ticking CRYPTO, AUTH or RESILIENCE without running those checks fails the match", () => {
    expect(checklistMatches({ ...fixed(), ticked: ["CRYPTO", "AUTH", "RESILIENCE"] })).toBe(false);
    expect(checklistMatches({ ...fixed(), ticked: [...TESTED_GROUPS, "AUTH"] })).toBe(false);
  });

  it("the goal is zero open findings and a checklist that matches the tests, with the key off the device", () => {
    expect(meetsGoal(fixed())).toBe(true);
    expect(meetsGoal({ ...fixed(), keyFix: "hide" })).toBe(false);
    expect(meetsGoal({ ...fixed(), ticked: ["CODE"] })).toBe(false);
    expect(meetsGoal({ ...fixed(), audited: START.audited })).toBe(false);
  });
});
