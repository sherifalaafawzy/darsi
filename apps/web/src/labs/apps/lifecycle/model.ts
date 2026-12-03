/**
 * Data that survives (lifecycle, code-m10-3).
 * Six typed fields and 42 families already sent. Memory (a ViewModel) survives a rotation, not process death.
 * Saved state survives a phone call that kills the process: 6 of 6 come back. Swiping away from Recents
 * drops saved state, but the 42 families stay in the local database, and through a phone restart.
 * On a new phone only the server's copy is sure, unless Auto Backup restores the app's files (up to 25 MB).
 */
export const FIELDS = 6;
export const SENT = 42;
export const BACKUP_MB = 25;

export type Store = "memory" | "saved";
export type Event = "call" | "recents" | "restart" | "newphone";

export type Kept = { fields: number; sent: number; onServer: boolean };

export function after(store: Store, event: Event, backup: boolean): Kept {
  if (event === "call") {
    return { fields: store === "saved" ? FIELDS : 0, sent: SENT, onServer: true };
  }
  if (event === "recents" || event === "restart") {
    return { fields: 0, sent: SENT, onServer: true };
  }
  // New phone: server always; local database only if Auto Backup is on.
  return { fields: 0, sent: backup ? SENT : 0, onServer: true };
}

export function fieldsLabel(kept: Kept): string {
  return `${kept.fields} of ${FIELDS}`;
}

export function isCallMemory(store: Store, event: Event, kept: Kept): boolean {
  return store === "memory" && event === "call" && kept.fields === 0 && kept.sent === SENT;
}

export function isCallSaved(store: Store, event: Event, kept: Kept): boolean {
  return store === "saved" && event === "call" && kept.fields === FIELDS && kept.sent === SENT;
}

export function meetsGoal(sawMemory: boolean, sawSaved: boolean, sawRecents: boolean, sawRestart: boolean, sawNewOff: boolean, sawNewOn: boolean): boolean {
  return sawMemory && sawSaved && sawRecents && sawRestart && sawNewOff && sawNewOn;
}
