/**
 * A flat two-link arm (shoulder at the origin, y up), in centimetres: forward kinematics (angles → where the hand is),
 * inverse kinematics (a target → the angles, usually two answers: elbow up and elbow down; none outside the workspace)
 * and the workspace ring. Pure, so the tests check it without the screen.
 */
export const L1 = 12;
export const L2 = 8;
export const R_MAX = L1 + L2;
export const R_MIN = Math.abs(L1 - L2);
/** How close the hand must be to a target to count as reaching it (cm). */
export const REACH_TOL = 0.6;

export interface Pt { x: number; y: number }
export interface Pose { shoulder: number; elbow: number }
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const round1 = (v: number) => Math.round(v * 10) / 10;

/** Forward kinematics: the elbow and the hand for a shoulder angle (from the +x axis) and an elbow angle (relative). */
export function forward({ shoulder, elbow }: Pose): { elbow: Pt; hand: Pt } {
  const a = rad(shoulder), b = rad(shoulder + elbow);
  const e = { x: L1 * Math.cos(a), y: L1 * Math.sin(a) };
  return { elbow: e, hand: { x: e.x + L2 * Math.cos(b), y: e.y + L2 * Math.sin(b) } };
}

export const dist = (p: Pt, q: Pt) => Math.hypot(p.x - q.x, p.y - q.y);
export type Reach = "ok" | "far" | "near";
/** Whether a point is in the workspace: too far (beyond L1 + L2), too near (inside |L1 − L2|), or reachable. */
export function reach(p: Pt): Reach {
  const r = Math.hypot(p.x, p.y);
  if (r > R_MAX + 1e-9) return "far";
  if (r < R_MIN - 1e-9) return "near";
  return "ok";
}

export interface IkAnswer { pose: Pose; elbowUp: boolean }
/** Inverse kinematics by the law of cosines: [] when unreachable, one answer at the edge, else elbow up and down. */
export function inverse(p: Pt): IkAnswer[] {
  if (reach(p) !== "ok") return [];
  const r2 = p.x * p.x + p.y * p.y;
  const c = Math.max(-1, Math.min(1, (r2 - L1 * L1 - L2 * L2) / (2 * L1 * L2)));
  const base = Math.atan2(p.y, p.x);
  const sol = (sign: 1 | -1): IkAnswer => {
    const e = sign * Math.acos(c);
    const s = base - Math.atan2(L2 * Math.sin(e), L1 + L2 * Math.cos(e));
    return { pose: { shoulder: round1(norm(deg(s))), elbow: round1(deg(e)) }, elbowUp: sign === -1 };
  };
  const down = sol(1), up = sol(-1);
  return Math.abs(down.pose.elbow - up.pose.elbow) < 0.05 ? [up] : [up, down];
}
/** An angle in (−180, 180]. */
export function norm(a: number): number { let x = a % 360; if (x <= -180) x += 360; if (x > 180) x -= 360; return x; }

/** The reach mission's targets (cm), each reachable. */
export const TARGETS: Pt[] = [{ x: 14, y: 6 }, { x: -6, y: 15 }, { x: 4, y: 18 }];
export const reached = (pose: Pose, target: Pt) => dist(forward(pose).hand, target) <= REACH_TOL;

/* ---------- challenges: an obstacle to reach over, and a banana to pick and place ---------- */
/** A box on the table (cm, y up): x from x0 to x1, y from y0 to y1. */
export interface Rect { x0: number; x1: number; y0: number; y1: number }
const inRect = (p: Pt, r: Rect) => p.x >= r.x0 && p.x <= r.x1 && p.y >= r.y0 && p.y <= r.y1;
/** Whether a straight link from a to b passes through a box (checked every 0.1 cm along it). */
export function segmentHits(a: Pt, b: Pt, r: Rect): boolean {
  const n = Math.max(2, Math.ceil(dist(a, b) / 0.1));
  for (let i = 0; i <= n; i++) if (inRect({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n }, r)) return true;
  return false;
}
export type Clash = "table" | "box" | null;
/**
 * What the arm hits in a pose: the table (any part of a link dipping below its top, y < 0, past the shoulder's own mount)
 * or one of the boxes. The links are thin lines here; the drawing gives them some width.
 */
export function clash(pose: Pose, boxes: Rect[] = []): Clash {
  const { elbow, hand } = forward(pose);
  const below = (p: Pt) => p.y < -0.05;
  if (below(elbow) || below(hand)) return "table";
  for (const r of boxes) if (segmentHits({ x: 0, y: 0 }, elbow, r) || segmentHits(elbow, hand, r)) return "box";
  return null;
}
/** Level 5: a box on the table, with a target tucked in behind it. */
export const OBSTACLE: Rect = { x0: 7, x1: 10, y0: 0, y1: 5 };
export const OBSTACLE_TARGET: Pt = { x: 13.5, y: 1.5 };
/** Level 6: a banana lying on the left of the table and a bowl on the right. */
export const BANANA_START: Pt = { x: -14, y: 1.2 };
export const BOWL: Pt = { x: 15, y: 0 };
/** Where the hand must be to drop the banana in the bowl (just above its middle). */
export const BOWL_DROP: Pt = { x: 15, y: 3.2 };
export const GRIP_TOL = 1.2;
export const DROP_TOL = 1.6;
export type Grip = "picked" | "nothing" | "clash";
/** Closing the gripper: it picks the banana up only with the hand on it and the arm touching nothing. */
export function tryGrip(pose: Pose, banana: Pt, boxes: Rect[] = []): Grip {
  if (clash(pose, boxes)) return "clash";
  return dist(forward(pose).hand, banana) <= GRIP_TOL ? "picked" : "nothing";
}
/** Opening the gripper: the banana lands in the bowl when the hand is over it, else it drops to the table under the hand. */
export function release(pose: Pose): { inBowl: boolean; banana: Pt } {
  const h = forward(pose).hand;
  if (dist(h, BOWL_DROP) <= DROP_TOL) return { inBowl: true, banana: { x: BOWL.x, y: 1.6 } };
  return { inBowl: false, banana: { x: Math.max(-19, Math.min(19, h.x)), y: BANANA_START.y } };
}
/** The answers for a point that also keep clear of the boxes and the table. */
export const safeAnswers = (p: Pt, boxes: Rect[] = []) => inverse(p).filter((a) => !clash(a.pose, boxes));
