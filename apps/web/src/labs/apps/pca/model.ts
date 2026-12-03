/** Official two-quiz cloud from ai-m1, plus a tilted cloud whose main direction is not 45°. */
export type Vec = readonly [number, number];
export type Mat = readonly [Vec, Vec];

export const QUIZ_POINTS: Vec[] = [[8, 9], [11, 12], [12, 10], [12, 13], [14, 12], [15, 16]];
export const QUIZ_MEAN: Vec = [12, 12];
export const QUIZ_COV: Mat = [[5, 4], [4, 5]];
export const QUIZ_EIGEN: Vec = [0.71, 0.71];
export const QUIZ_LAMBDA = 9;
export const QUIZ_KEPT = 0.9;
export const QUIZ_PROJECTIONS = [-4.95, -0.71, -1.41, 0.71, 1.41, 4.95] as const;

export const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1]];
export const scale = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k];
export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1];
export const norm = (a: Vec) => Math.sqrt(dot(a, a));
export const unit = (a: Vec): Vec => {
  const n = norm(a);
  return n ? [a[0] / n, a[1] / n] : [1, 0];
};
export const dir = (deg: number): Vec => {
  const r = (deg * Math.PI) / 180;
  return [Math.cos(r), Math.sin(r)];
};
export function matVec(C: Mat, v: Vec): Vec {
  return [C[0][0] * v[0] + C[0][1] * v[1], C[1][0] * v[0] + C[1][1] * v[1]];
}
/** Variance of the cloud along a unit direction: vᵀ C v. */
export function spread(C: Mat, deg: number) {
  const v = dir(deg);
  return dot(v, matVec(C, v));
}
export function mean(points: Vec[]): Vec {
  const n = points.length || 1;
  return [points.reduce((s, p) => s + p[0], 0) / n, points.reduce((s, p) => s + p[1], 0) / n];
}
export function covariance(points: Vec[], m = mean(points)): Mat {
  const n = points.length || 1;
  let xx = 0, xy = 0, yy = 0;
  for (const p of points) {
    const d = sub(p, m);
    xx += d[0] * d[0];
    xy += d[0] * d[1];
    yy += d[1] * d[1];
  }
  return [[xx / n, xy / n], [xy / n, yy / n]];
}
/** Power iteration, as the unit describes it, then rounded like (0.71, 0.71). */
export function power(C: Mat, start: Vec = [1, 0], steps = 20): { vec: Vec; printed: Vec; lambda: number } {
  let v = unit(start);
  for (let i = 0; i < steps; i++) v = unit(matVec(C, v));
  const Cv = matVec(C, v);
  const lambda = dot(v, Cv);
  const printed: Vec = [Math.round(v[0] * 100) / 100, Math.round(v[1] * 100) / 100];
  return { vec: v, printed, lambda };
}
export function kept(lambda: number, C: Mat) {
  const total = C[0][0] + C[1][1];
  return total ? lambda / total : 0;
}
export function project(points: Vec[], m: Vec, v: Vec): Vec[] {
  const u = unit(v);
  return points.map((p) => add(m, scale(u, dot(sub(p, m), u))));
}
export function projections(points: Vec[], m: Vec, v: Vec) {
  const u = unit(v);
  return points.map((p) => dot(sub(p, m), u));
}

/**
 * Tilted cloud: same spreads 9 and 1 as the quizzes, rotated to 30°, centred at (10, 8).
 * The learner must set the dial within 3° of 30° (or 30° + 180°) before pressing.
 */
export const TILT_DEG = 30;
export const TILT_MEAN: Vec = [10, 8];
function rot(deg: number): Mat {
  const [c, s] = dir(deg);
  return [[c, -s], [s, c]];
}
function rotCov(deg: number, l1 = 9, l2 = 1): Mat {
  const R = rot(deg);
  const D: Mat = [[l1, 0], [0, l2]];
  // C = R D Rᵀ
  const RD: Mat = [
    [R[0][0] * D[0][0] + R[0][1] * D[1][0], R[0][0] * D[0][1] + R[0][1] * D[1][1]],
    [R[1][0] * D[0][0] + R[1][1] * D[1][0], R[1][0] * D[0][1] + R[1][1] * D[1][1]],
  ];
  const Rt: Mat = [[R[0][0], R[1][0]], [R[0][1], R[1][1]]];
  return [
    [RD[0][0] * Rt[0][0] + RD[0][1] * Rt[1][0], RD[0][0] * Rt[0][1] + RD[0][1] * Rt[1][1]],
    [RD[1][0] * Rt[0][0] + RD[1][1] * Rt[1][0], RD[1][0] * Rt[0][1] + RD[1][1] * Rt[1][1]],
  ];
}
export const TILT_COV: Mat = rotCov(TILT_DEG);
const TILT_LOCAL: Vec[] = [[-3, 0], [-1.5, 0.6], [-0.5, -0.5], [0.5, 0.4], [1.8, -0.4], [3.2, 0.2]].map((p) => {
  const [c, s] = dir(TILT_DEG);
  return [c * p[0] - s * p[1], s * p[0] + c * p[1]] as Vec;
});
export const TILT_POINTS: Vec[] = TILT_LOCAL.map((p) => add(p, TILT_MEAN));

export function angleDiff(a: number, b: number) {
  let d = Math.abs(((a - b) % 180 + 180) % 180);
  if (d > 90) d = 180 - d;
  return d;
}
export function within3(dial: number, main = TILT_DEG) {
  return angleDiff(dial, main) <= 3;
}

export function levels(flags: { readQuizzes: boolean; turnedDial: boolean; foundMain: boolean; projected: boolean; within3: boolean }) {
  return { l1: flags.readQuizzes && flags.turnedDial, l2: flags.foundMain && flags.projected, l3: flags.within3 };
}
