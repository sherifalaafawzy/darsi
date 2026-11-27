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
