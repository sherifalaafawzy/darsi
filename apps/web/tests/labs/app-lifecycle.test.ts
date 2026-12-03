import { describe, expect, it } from "vitest";
import { FIELDS, SENT, after, fieldsLabel, isCallMemory, isCallSaved } from "../../src/labs/apps/lifecycle/model";

describe("data that survives", () => {
  it("memory loses all 6 fields when a phone call kills the process, and keeps the 42 sent families", () => {
    const k = after("memory", "call", false);
    expect(k.fields).toBe(0);
    expect(k.sent).toBe(SENT);
    expect(fieldsLabel(k)).toBe("0 of 6");
    expect(isCallMemory("memory", "call", k)).toBe(true);
  });

  it("saved state brings all 6 fields back after the same phone call", () => {
    const k = after("saved", "call", false);
    expect(k.fields).toBe(FIELDS);
    expect(k.sent).toBe(42);
    expect(fieldsLabel(k)).toBe("6 of 6");
    expect(isCallSaved("saved", "call", k)).toBe(true);
  });

  it("swiping away from Recents drops saved state but keeps the 42 families", () => {
    expect(after("saved", "recents", false)).toEqual({ fields: 0, sent: 42, onServer: true });
    expect(after("memory", "recents", false).sent).toBe(42);
  });

  it("restarting the phone keeps the 42 families in the local database", () => {
    expect(after("saved", "restart", false)).toEqual({ fields: 0, sent: 42, onServer: true });
  });

  it("a new phone without Auto Backup keeps only the server's copy", () => {
    expect(after("saved", "newphone", false)).toEqual({ fields: 0, sent: 0, onServer: true });
  });

  it("Auto Backup restores the 42 families on a new phone", () => {
    expect(after("saved", "newphone", true)).toEqual({ fields: 0, sent: 42, onServer: true });
  });

  it("memory also cannot restore fields after Recents or a new phone", () => {
    expect(after("memory", "recents", false).fields).toBe(0);
    expect(after("memory", "newphone", true).fields).toBe(0);
    expect(after("memory", "newphone", true).sent).toBe(42);
  });
});
