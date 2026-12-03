/**
 * Offline first: outbox, sync and conflicts (offline, code-m10-4).
 * Server: family 7 at version 4 {boxes 3, phone A}, family 12 at version 2 {boxes 2}.
 * Offline: family 7 boxes → 5, family 12 boxes → 4, add family 20: the outbox holds 3.
 * Meanwhile Nour changes family 7's phone to B, so the server is at version 5.
 * Last write wins (whole record) writes {boxes 5, phone A}: Nour's phone change is lost.
 * Versions + merge fields: boxes 5 and phone B at version 6; family 12 version 3; family 20 version 1; outbox empty.
 * If Nour also changed the boxes to 4, both changed one field: a conflict card asks to keep 5 or 4.
 */
export type Strategy = "lww" | "merge";
export type Phone = "A" | "B";

export type Family = { id: number; boxes: number; phone: Phone | null; version: number };
export type Change =
  | { kind: "boxes"; id: number; boxes: number; from: number; baseVersion: number }
  | { kind: "phone"; id: number; phone: Phone; from: Phone | null; baseVersion: number }
  | { kind: "create"; id: number };

export type Snapshot = {
  server: Record<number, Family>;
  local: Record<number, Family>;
  outbox: Change[];
  online: boolean;
  lostUpdate: boolean;
  conflict: { id: number; yours: number; theirs: number } | null;
};

export function start(): Snapshot {
  const f7: Family = { id: 7, boxes: 3, phone: "A", version: 4 };
  const f12: Family = { id: 12, boxes: 2, phone: null, version: 2 };
  return { server: { 7: { ...f7 }, 12: { ...f12 } }, local: { 7: { ...f7 }, 12: { ...f12 } }, outbox: [], online: true, lostUpdate: false, conflict: null };
}

export function goOffline(s: Snapshot): Snapshot {
  return { ...s, online: false, lostUpdate: false, conflict: null };
}

function enqueue(s: Snapshot, change: Change): Snapshot {
  return { ...s, outbox: [...s.outbox, change], local: { ...s.local } };
}

export function setBoxes(s: Snapshot, id: number, boxes: number): Snapshot {
  if (s.online) return s;
  const cur = s.local[id];
  if (!cur) return s;
  const next = { ...s, local: { ...s.local, [id]: { ...cur, boxes } } };
  return enqueue(next, { kind: "boxes", id, boxes, from: cur.boxes, baseVersion: cur.version });
}

export function addFamily(s: Snapshot, id: number): Snapshot {
  if (s.online || s.local[id]) return s;
  const created: Family = { id, boxes: 0, phone: null, version: 0 };
  const next = { ...s, local: { ...s.local, [id]: created } };
  return enqueue(next, { kind: "create", id });
}

/** Nour's change happens on the server while the phone is offline. */
export function nourPhone(s: Snapshot, id = 7, phone: Phone = "B"): Snapshot {
  const cur = s.server[id];
  if (!cur) return s;
  return { ...s, server: { ...s.server, [id]: { ...cur, phone, version: cur.version + 1 } } };
}

export function nourBoxes(s: Snapshot, id = 7, boxes = 4): Snapshot {
  const cur = s.server[id];
  if (!cur) return s;
  return { ...s, server: { ...s.server, [id]: { ...cur, boxes, version: cur.version + 1 } } };
}

export function goOnline(s: Snapshot, strategy: Strategy): Snapshot {
  if (s.online) return s;
  let server = { ...s.server };
  const leftover: Change[] = [];
  let lostUpdate = false;
  let conflict: Snapshot["conflict"] = null;
  const applied = new Set<number>();
  for (const ch of s.outbox) {
    if (ch.kind === "create") {
      server[ch.id] = { id: ch.id, boxes: s.local[ch.id]?.boxes ?? 0, phone: s.local[ch.id]?.phone ?? null, version: 1 };
      continue;
    }
    const remote = server[ch.id];
    if (!remote) continue;
    if (strategy === "lww") {
      if (applied.has(ch.id)) continue;
      applied.add(ch.id);
      const local = s.local[ch.id]!;
      if (remote.phone !== local.phone) lostUpdate = true;
      if (remote.boxes !== local.boxes && remote.boxes !== (ch.kind === "boxes" ? ch.from : remote.boxes)) lostUpdate = true;
      server[ch.id] = { ...remote, boxes: local.boxes, phone: local.phone, version: remote.version + 1 };
      continue;
    }
    // Versions + merge fields.
    if (ch.kind === "boxes") {
      if (remote.boxes !== ch.from && remote.boxes !== ch.boxes) {
        conflict = { id: ch.id, yours: ch.boxes, theirs: remote.boxes };
        leftover.push(ch);
        continue;
      }
      server[ch.id] = { ...server[ch.id]!, boxes: ch.boxes, version: server[ch.id]!.version + 1 };
    } else {
      if (remote.phone !== ch.from && remote.phone !== ch.phone) {
        leftover.push(ch);
        continue;
      }
      server[ch.id] = { ...server[ch.id]!, phone: ch.phone, version: server[ch.id]!.version + 1 };
    }
  }
  const local: Record<number, Family> = {};
  for (const id of new Set([...Object.keys(server), ...Object.keys(s.local)].map(Number))) {
    local[id] = { ...(server[id] ?? s.local[id]!) };
  }
  return { server, local, outbox: leftover, online: true, lostUpdate, conflict };
}

export function outboxCount(s: Snapshot): number {
  return s.outbox.length;
}

export function family7(s: Snapshot, side: "server" | "local" = "server"): Family | undefined {
  return s[side][7];
}

export function isLessonOutbox(s: Snapshot): boolean {
  return !s.online && outboxCount(s) === 3 && s.local[7]?.boxes === 5 && s.local[12]?.boxes === 4 && !!s.local[20];
}

export function isLostUpdate(s: Snapshot): boolean {
  return s.online && s.lostUpdate && family7(s)?.boxes === 5 && family7(s)?.phone === "A";
}

export function isMerged(s: Snapshot): boolean {
  const f7 = family7(s);
  const f12 = s.server[12];
  const f20 = s.server[20];
  return s.online && !s.lostUpdate && !s.conflict && outboxCount(s) === 0
    && f7?.boxes === 5 && f7?.phone === "B" && f7.version === 6
    && f12?.boxes === 4 && f12.version === 3
    && f20?.version === 1;
}

export function isBoxesConflict(s: Snapshot): boolean {
  return !!s.conflict && s.conflict.id === 7 && s.conflict.yours === 5 && s.conflict.theirs === 4;
}
