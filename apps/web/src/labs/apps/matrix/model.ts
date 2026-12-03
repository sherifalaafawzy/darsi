/** Official matrices, points and layers from ai-m1, ai-h1 and ai-3-2. */
export type Vec = number[];
export type Mat = number[][];

export const PLANE: Mat = [[2, 1], [0, 1]];
export const QUARTER: Mat = [[0, -1], [1, 0]];
export const MIRROR: Mat = [[-1, 0], [0, 1]];
export const PIXEL: Vec = [1, 2];
export const PIXEL_OUT: Vec = [4, 2];

/** Official 2×3 layer: rows (1, 0, 2) and (0, 1, 1) send (3, 1, 2) to (7, 3). */
export const LAYER_2X3: Mat = [[1, 0, 2], [0, 1, 1]];
export const LAYER_IN: Vec = [3, 1, 2];
export const LAYER_OUT: Vec = [7, 3];

export const STACK_W1: Mat = [[2, 1], [0, 1]];
export const STACK_W2: Mat = [[1, -1]];

/** Lost Oasis book (adventure, science, poetry) and the three readers. */
export const LOST_OASIS: Vec = [2, 1, 0];
export const YOU_W: Vec = [1, 1, -1];
export const YOU_B = 1;
export const KARIM_W: Vec = [0, 2, 0];
export const KARIM_B = 1;
export const SARA_W: Vec = [-1, 0, 2];
export const SARA_B = 3;
export const READERS: Mat = [YOU_W, KARIM_W, SARA_W];
export const READER_BIASES: Vec = [YOU_B, KARIM_B, SARA_B];

/** Umbrella and sun-hat neurons (ai-3-2). Official English uses an ASCII minus in the biases. */
export const UMBRELLA_W: Vec = [1, 3, 2];
export const UMBRELLA_B = -1;
export const SUNHAT_W: Vec = [-2, -1, 1];
export const SUNHAT_B = 1;
export const HAT_W: Mat = [UMBRELLA_W, SUNHAT_W];
export const HAT_B: Vec = [UMBRELLA_B, SUNHAT_B];
export const DAY_CLOUDY: Vec = [1, 1, 0];
export const DAY_SEASON: Vec = [0, 0, 1];
export const DAY_MIX: Vec = [1, 0, 1];
export const BATCH_DAYS: Mat = [DAY_CLOUDY, DAY_SEASON, DAY_MIX];

export function dot(a: Vec, b: Vec) {
  return a.reduce((s, x, i) => s + x * (b[i] ?? 0), 0);
}
export function add(a: Vec, b: Vec): Vec {
  return a.map((x, i) => x + (b[i] ?? 0));
}
export function matVec(M: Mat, x: Vec): Vec {
  return M.map((row) => dot(row, x));
}
export function matMul(A: Mat, B: Mat): Mat {
  const cols = B[0]?.length ?? 0;
  return A.map((row) => Array.from({ length: cols }, (_, j) => dot(row, B.map((c) => c[j] ?? 0))));
}
export function transpose(M: Mat): Mat {
  const cols = M[0]?.length ?? 0;
  return Array.from({ length: cols }, (_, j) => M.map((row) => row[j] ?? 0));
}
/** Columns of a batch as a matrix whose columns are the days, then W X. */
export function batchProduct(W: Mat, columns: Mat): Mat {
  return matMul(W, transpose(columns));
}
export function det2(M: Mat) {
  return (M[0]?.[0] ?? 0) * (M[1]?.[1] ?? 0) - (M[0]?.[1] ?? 0) * (M[1]?.[0] ?? 0);
}
export function relu(x: Vec): Vec {
  return x.map((v) => (v > 0 ? v : 0));
}
export function shapeFits(M: Mat, x: Vec) {
  return (M[0]?.length ?? 0) === x.length;
}
export function neuron(weights: Vec, bias: number, x: Vec) {
  return dot(weights, x) + bias;
}
export function layer(W: Mat, bias: Vec, x: Vec): Vec {
  return add(matVec(W, x), bias);
}

/** W2 W1, the one-layer equivalent of two linear layers. */
export function oneLayerEquivalent(W1: Mat, W2: Mat): Mat {
  return matMul(W2, W1);
}

export function stackForward(W1: Mat, W2: Mat, x: Vec, bend: "none" | "relu") {
  const mid = matVec(W1, x);
  const bent = bend === "relu" ? relu(mid) : mid;
  const two = matVec(W2, bent);
  const shortcut = matVec(oneLayerEquivalent(W1, W2), x);
  const same = two.length === shortcut.length && two.every((v, i) => v === shortcut[i]);
  return { mid, bent, two, shortcut, collapses: bend === "none" || same };
}

export function almostEqual(a: number, b: number, eps = 1e-6) {
  return Math.abs(a - b) <= eps;
}
export function matClose(A: Mat, B: Mat, eps = 1e-6) {
  return A.length === B.length && A.every((row, i) => row.length === B[i].length && row.every((v, j) => almostEqual(v, B[i][j], eps)));
}
export function isMirror(M: Mat) {
  return matClose(M, MIRROR);
}

export function levels(flags: {
  shownPoint: boolean;
  quarter: boolean;
  layerOut: boolean;
  shapeWarn: boolean;
  mirror: boolean;
  stackLinear?: boolean;
  stackRelu?: boolean;
  oasisSums?: boolean;
  poetry2?: boolean;
  hats?: boolean;
  batch?: boolean;
}) {
  const l1 = flags.shownPoint || !!flags.oasisSums || !!flags.hats;
  const l2 = flags.quarter || flags.layerOut || !!flags.poetry2 || !!flags.hats;
  const l3 = flags.mirror || (flags.stackLinear && flags.stackRelu) || (flags.shapeWarn && flags.mirror) || !!flags.batch;
  return { l1, l2, l3 };
}
