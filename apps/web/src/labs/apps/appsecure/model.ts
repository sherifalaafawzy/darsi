/**
 * The club's first build (appsecure, code-m12-2).
 * Five findings: an API key in the source (CODE), a token in the automatic backup (STORAGE),
 * login over http:// (NETWORK), a delivery phone number in the log (PLATFORM) and a receipt
 * visible on the recents screen (PLATFORM). Personal data in those last two is also a PRIVACY
 * check once you have audited them. Hiding the key in a different file still fails CODE; the
 * key has to leave the app and live on the server. Official fix order: move the key to the
 * server, force HTTPS, exclude the token from backup, strip numbers from logs, mark the
 * receipt screen secure. Tick CODE, STORAGE, NETWORK, PLATFORM and PRIVACY only for the
 * checks you ran — not CRYPTO, AUTH or RESILIENCE, and not groups you never opened.
 */
export const GROUPS = ["STORAGE", "CRYPTO", "AUTH", "NETWORK", "PLATFORM", "CODE", "RESILIENCE", "PRIVACY"] as const;
export type Group = (typeof GROUPS)[number];
export type FindingId = "key" | "http" | "token" | "phone" | "receipt";
export type KeyFix = "none" | "hide" | "server";
export type SimpleFix = "none" | "done";

export const FINDINGS: { id: FindingId; group: Group; label: string }[] = [
  { id: "key", group: "CODE", label: "API key in source" },
  { id: "token", group: "STORAGE", label: "token in backup" },
  { id: "phone", group: "PLATFORM", label: "phone number in the log" },
  { id: "http", group: "NETWORK", label: "http:// login" },
  { id: "receipt", group: "PLATFORM", label: "receipt on the recents screen" },
];

export const FIX_ORDER: FindingId[] = ["key", "http", "token", "phone", "receipt"];
export const TESTED_GROUPS: readonly Group[] = ["CODE", "STORAGE", "NETWORK", "PLATFORM", "PRIVACY"];

export interface SecureState {
  audited: Record<FindingId, boolean>;
  keyFix: KeyFix;
  tokenFix: SimpleFix;
  httpFix: SimpleFix;
  phoneFix: SimpleFix;
  receiptFix: SimpleFix;
  ticked: readonly Group[];
}

export const START: SecureState = {
  audited: { key: false, token: false, http: false, phone: false, receipt: false },
  keyFix: "none", tokenFix: "none", httpFix: "none", phoneFix: "none", receiptFix: "none",
  ticked: [],
};

export function allAudited(state: Pick<SecureState, "audited">): boolean {
  return FINDINGS.every((f) => state.audited[f.id]);
}

export function keyOpen(fix: KeyFix): boolean {
  return fix !== "server";
}

export function openFindings(state: SecureState): FindingId[] {
  const open: FindingId[] = [];
  if (keyOpen(state.keyFix)) open.push("key");
  if (state.tokenFix !== "done") open.push("token");
  if (state.httpFix !== "done") open.push("http");
  if (state.phoneFix !== "done") open.push("phone");
  if (state.receiptFix !== "done") open.push("receipt");
  return open;
}

export function hiddenKeyFailsCode(state: Pick<SecureState, "keyFix">): boolean {
  return state.keyFix === "hide";
}

/** Groups whose checks were actually run: all five findings ticked in Audit, which includes PRIVACY. */
export function testedGroups(state: Pick<SecureState, "audited">): Group[] {
  return allAudited(state) ? [...TESTED_GROUPS] : [];
}

export function checklistMatches(state: SecureState): boolean {
  const need = testedGroups(state);
  if (need.length === 0) return false;
  if (state.ticked.length !== need.length) return false;
  return need.every((g) => state.ticked.includes(g));
}

export function zeroOpen(state: SecureState): boolean {
  return openFindings(state).length === 0;
}

/** Zero open findings, the key left the app, and the MASVS ticks match the tests that were run. */
export function meetsGoal(state: SecureState): boolean {
  return allAudited(state) && zeroOpen(state) && !hiddenKeyFailsCode(state) && checklistMatches(state);
}

export function applyOfficialFix(state: SecureState, id: FindingId): SecureState {
  if (id === "key") return { ...state, keyFix: "server" };
  if (id === "http") return { ...state, httpFix: "done" };
  if (id === "token") return { ...state, tokenFix: "done" };
  if (id === "phone") return { ...state, phoneFix: "done" };
  return { ...state, receiptFix: "done" };
}

export function nextOfficialFix(state: SecureState): FindingId | undefined {
  return FIX_ORDER.find((id) => openFindings(state).includes(id) && (id !== "key" || state.keyFix !== "server"));
}
