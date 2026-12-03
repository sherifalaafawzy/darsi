/** A made-up 24 × 24 person detector on drawn rooms: official scores, features and bytes from the school plan. */

export type SceneId = "full" | "two" | "empty" | "sun" | "dark" | "bag";
export type Version = 1 | 2;
export type Leaves = "answer" | "picture";

export const SCENES: readonly SceneId[] = ["full", "two", "empty", "sun", "dark", "bag"];
/** Scenes that really have people in them. */
export const HAS_PEOPLE: ReadonlySet<SceneId> = new Set(["full", "two", "dark"]);
export const LINE_MIN = 0.3;
export const LINE_MAX = 0.8;
export const LINE_STEP = 0.05;
export const LINE_DEFAULT = 0.5;
export const SIZE = 24;
/** One yes or no a minute. */
export const ANSWER_BYTES_A_DAY = 1_440;
/** This 24 × 24 picture once a minute. */
export const PICTURE_24_BYTES_A_DAY = 24 * 24 * 60 * 24; // 829,440
/** A real 96 × 96 camera once a minute. */
export const PICTURE_96_BYTES_A_DAY = 96 * 96 * 60 * 24; // 13,271,040

export function kbFromBytes(bytes: number): number {
  return Math.floor(bytes / 1_000);
}

function blank(bg: number): number[][] {
  return Array.from({ length: SIZE }, () => Array.from({ length: SIZE }, () => bg));
}
function desk(img: number[][], y: number, x: number, w: number, h: number, val: number) {
  for (let dy = -h; dy <= h; dy++) for (let dx = -w; dx <= w; dx++) {
    const yy = y + dy, xx = x + dx;
    if (yy >= 0 && yy < SIZE && xx >= 0 && xx < SIZE) img[yy][xx] = val;
  }
}
function head(img: number[][], y: number, x: number, centre: number, neigh: number, deskVal: number) {
  desk(img, y, x, 2, 2, deskVal);
  for (const [dy, dx] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]] as const) {
    img[y + dy][x + dx] = neigh;
  }
  img[y][x] = centre;
}
function anchors(img: number[][]) {
  img[0][0] = 0;
  img[0][SIZE - 1] = 255;
}

/** A drawn 24 × 24 greyscale room (0 = black, 255 = white). No real faces. */
export function picture(scene: SceneId): number[][] {
  if (scene === "empty") {
    const img = blank(200);
    anchors(img);
    for (const [y, x] of [[6, 6], [6, 17], [15, 6], [15, 17]] as const) desk(img, y, x, 3, 2, 255);
    return img;
  }
  if (scene === "full") {
    const img = blank(200);
    anchors(img);
    for (const y of [4, 9, 14, 19]) for (const x of [3, 7, 11, 15, 19]) head(img, y, x, 20, 90, 245);
    return img;
  }
  if (scene === "two") {
    const img = blank(200);
    anchors(img);
    for (const [y, x] of [[8, 8], [8, 16]] as const) head(img, y, x, 20, 90, 245);
    return img;
  }
  if (scene === "bag") {
    const img = blank(200);
    anchors(img);
    head(img, 10, 12, 25, 90, 245);
    return img;
  }
  if (scene === "sun") {
    const img = blank(85);
    anchors(img);
    for (const y of [3, 6, 9, 12, 15, 18]) for (let x = 4; x < 20; x++) img[y][x] = 50;
    return img;
  }
  const img = blank(90);
  head(img, 8, 8, 20, 80, 100);
  head(img, 8, 16, 70, 85, 100);
  return img;
}

export function stretch(img: number[][]): number[][] {
  let lo = 255, hi = 0;
  for (const row of img) for (const v of row) { if (v < lo) lo = v; if (v > hi) hi = v; }
  const span = Math.max(1, hi - lo);
  return img.map((row) => row.map((v) => Math.round((v - lo) * 255 / span)));
}

function isSpot(im: number[][], y: number, x: number): boolean {
  if (y === 0 || y === SIZE - 1 || x === 0 || x === SIZE - 1) return false;
  let sum = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dy || dx) sum += im[y + dy][x + dx];
  return im[y][x] <= sum / 8 - 40;
}

/** Head-like 3 × 3 patches; touching patches count once. */
export function spots(img: number[][]): number {
  const marked = Array.from({ length: SIZE }, () => Array<boolean>(SIZE).fill(false));
  let count = 0;
  const flood = (y: number, x: number) => {
    const stack: [number, number][] = [[y, x]];
    while (stack.length) {
      const [cy, cx] = stack.pop()!;
      if (cy < 0 || cy >= SIZE || cx < 0 || cx >= SIZE || marked[cy][cx] || !isSpot(img, cy, cx)) continue;
      marked[cy][cx] = true;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dy || dx) stack.push([cy + dy, cx + dx]);
    }
  };
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    if (!marked[y][x] && isSpot(img, y, x)) { count++; flood(y, x); }
  }
  return count;
}

/** Rows with a dark run of 12 or more pixels below 80 (window-bar shadows). */
export function stripes(img: number[][]): number {
  let n = 0;
  for (const row of img) {
    let run = 0, ok = false;
    for (const v of row) {
      if (v < 80) { run++; if (run >= 12) ok = true; }
      else run = 0;
    }
    if (ok) n++;
  }
  return n;
}

export function features(scene: SceneId, version: Version): { spots: number; stripes: number } {
  const raw = picture(scene);
  const img = version === 2 ? stretch(raw) : raw;
  return { spots: spots(img), stripes: stripes(img) };
}

const W_STRIPES: Record<Version, number> = { 1: 0.4, 2: -0.6 };

export function rawScore(scene: SceneId, version: Version): number {
  const f = features(scene, version);
  const z = -2.2 + 1.8 * f.spots + W_STRIPES[version] * f.stripes;
  return 1 / (1 + Math.exp(-z));
}

/** Official two-decimal people score. */
export function peopleScore(scene: SceneId, version: Version): number {
  return Math.round(rawScore(scene, version) * 100) / 100;
}

export function verdict(scene: SceneId, version: Version, line: number): { yes: boolean; right: boolean; score: number } {
  const score = peopleScore(scene, version);
  const yes = score >= line;
  return { yes, right: yes === HAS_PEOPLE.has(scene), score };
}

export function bytesADay(_leaves: Leaves): { answer: number; picture24: number; picture96: number } {
  return {
    answer: ANSWER_BYTES_A_DAY,
    picture24: PICTURE_24_BYTES_A_DAY,
    picture96: PICTURE_96_BYTES_A_DAY,
  };
}

export function allSixRight(version: Version, line: number): boolean {
  return SCENES.every((id) => verdict(id, version, line).right);
}

export function levels(flags: {
  seenFull: boolean; seenEmpty: boolean; seenSun: boolean; seenDark: boolean;
  retrainedAllRight: boolean; seenAnswer: boolean; seenPicture: boolean;
}) {
  return {
    l1: flags.seenFull && flags.seenEmpty && flags.seenSun && flags.seenDark,
    l2: flags.retrainedAllRight,
    l3: flags.seenAnswer && flags.seenPicture,
  };
}
