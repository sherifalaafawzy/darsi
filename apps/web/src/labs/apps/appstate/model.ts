/**
 * Tap, change, redraw, and one source of truth (appstate, code-m9-3 and code-m10-1).
 * Counter: packed starts at 11, goal 13. Packed +1 never goes above the goal; Undo returns to the previous value.
 * With redraw off, a plain variable changes and the screen stays stale at 11/13 packed.
 * Family 7 starts at 3 boxes. When each screen keeps a copy, Save 4 updates Details only and List stays 3.
 * A restart reloads both from the store (now 4). One repository holds a single copy, so Save 4, 5 and 2 stay in sync.
 */
export const PACKED_START = 11;
export const GOAL = 13;
export const FAMILY = 7;
export const BOXES_START = 3;

export type Mode = "copies" | "repo";

export function applyPacked(packed: number, goal = GOAL): number {
  return Math.min(packed + 1, goal);
}

export function capPacked(packed: number, goal = GOAL): number {
  return Math.max(0, Math.min(packed, goal));
}

export function screenLabel(packed: number, goal = GOAL): string {
  return packed >= goal ? `${packed}/${goal} packed - done` : `${packed}/${goal} packed`;
}

export function isStale(code: number, screen: number): boolean {
  return code !== screen;
}

export type FamilyState = {
  store: number;
  list: number;
  details: number;
};

export function startFamily(): FamilyState {
  return { store: BOXES_START, list: BOXES_START, details: BOXES_START };
}

export function saveFamily(state: FamilyState, mode: Mode, value: number): FamilyState {
  if (mode === "repo") return { store: value, list: value, details: value };
  return { store: value, list: state.list, details: value };
}

export function restartFamily(state: FamilyState): FamilyState {
  return { store: state.store, list: state.store, details: state.store };
}

export function copiesOf(mode: Mode): number {
  return mode === "repo" ? 1 : 2;
}

export function familyStale(state: FamilyState): boolean {
  return state.list !== state.details;
}

export function meetsCounterGoal(redraw: boolean, code: number, screen: number, undid: boolean): boolean {
  return redraw && !isStale(code, screen) && undid && code === PACKED_START + 1;
}

export function meetsRepoGoal(mode: Mode, state: FamilyState, saved: number[]): boolean {
  return mode === "repo" && copiesOf(mode) === 1 && !familyStale(state) && saved.includes(4) && saved.includes(5) && saved.includes(2) && state.details === 2;
}
