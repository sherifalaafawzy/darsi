/**
 * A tabletop scene for embodied reasoning, drawn in the browser, and the answers an ER model (Gemini Robotics-ER 2)
 * gave about it, reviewed and baked in: nothing is sent anywhere. Coordinates follow ER's format: a point is [y, x] and
 * a box is [ymin, xmin, ymax, xmax], both normalised to 0–1000 over the picture (the scene is square, so 1 unit is 1
 * pixel of its 1000 × 1000 drawing). Pure, so the tests check the geometry and the baked answers without the screen.
 */
import { BAKED } from "./baked";

export type ObjId = "cup" | "bowl" | "banana" | "bag";
export const OBJECTS: ObjId[] = ["cup", "bowl", "banana", "bag"];
export type Box = [number, number, number, number]; // ymin, xmin, ymax, xmax
export type YX = [number, number];
/** Where each object really is (what the drawing below draws): the truth the learner's and the model's answers are checked against. */
export const TRUTH: Record<ObjId, Box> = {
  bag: [330, 800, 610, 960],
  bowl: [560, 540, 680, 770],
  cup: [500, 380, 650, 490],
  banana: [645, 115, 730, 335],
};
export const centre = (b: Box): YX => [Math.round((b[0] + b[2]) / 2), Math.round((b[1] + b[3]) / 2)];
export const inside = ([y, x]: YX, b: Box, pad = 0) => y >= b[0] - pad && y <= b[2] + pad && x >= b[1] - pad && x <= b[3] + pad;
export function iou(a: Box, b: Box): number {
  const ih = Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])), iw = Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const inter = ih * iw, area = (q: Box) => Math.max(0, q[2] - q[0]) * Math.max(0, q[3] - q[1]);
  const uni = area(a) + area(b) - inter;
  return uni > 0 ? inter / uni : 0;
}
/** A box from two corners in any order. */
export const boxOf = (p: YX, q: YX): Box => [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])];
/** The object a tap lands on (the front-most first), if any. */
export function hit(p: YX): ObjId | null {
  for (const id of ["banana", "cup", "bowl", "bag"] as ObjId[]) if (inside(p, TRUTH[id])) return id;
  return null;
}
export const BOX_IOU_OK = 0.5;

/** The pick-and-place task: banana into the bowl without touching the cup (kept 20 units clear). */
export const TASK = { pick: "banana" as ObjId, place: "bowl" as ObjId, avoid: "cup" as ObjId, clearance: 20 };
export type TrajIssue = "short" | "start" | "end" | "collide" | null;
/** Checks a trajectory (waypoints [y, x]): starts at the banana, ends in the bowl, never passes through the cup. */
export function checkTrajectory(pts: YX[]): TrajIssue {
  if (pts.length < 2) return "short";
  if (!inside(pts[0], TRUTH[TASK.pick], 40)) return "start";
  if (!inside(pts[pts.length - 1], TRUTH[TASK.place])) return "end";
  for (let i = 1; i < pts.length; i++) for (let t = 0; t <= 1; t += 0.02) {
    const p: YX = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
    if (inside(p, TRUTH[TASK.avoid], TASK.clearance)) return "collide";
  }
  return null;
}

/** Spatial questions with the right object, worked out from TRUTH (the tests check each one against the geometry). */
export const QUESTIONS: { id: "closest" | "right" | "between" | "front"; answer: ObjId }[] = [
  { id: "closest", answer: "cup" },
  { id: "right", answer: "bag" },
  { id: "between", answer: "cup" },
  { id: "front", answer: "banana" },
];

/** The progress frames: the robot picking the banana and placing it in the bowl. */
export type Progress = "not-started" | "in-progress" | "done";
export interface Frame { banana: YX; gripper: YX | null; closed: boolean; truth: Progress }
export const FRAMES: Frame[] = [
  { banana: [700, 225], gripper: [140, 140], closed: false, truth: "not-started" },
  { banana: [700, 225], gripper: [610, 225], closed: false, truth: "in-progress" },
  { banana: [420, 460], gripper: [380, 460], closed: true, truth: "in-progress" },
  { banana: [600, 655], gripper: [200, 760], closed: false, truth: "done" },
];
export const PROGRESS: Progress[] = ["not-started", "in-progress", "done"];

/** The scene as SVG markup (the lab draws it, and the authoring script renders the same drawing for the ER model). */
export function sceneSvg(frame?: Frame): string {
  const banana = frame?.banana ?? centre(TRUTH.banana);
  const [by, bx] = banana;
  const g = frame?.gripper;
  const parts = [
    `<rect x="0" y="0" width="1000" height="380" fill="#e9eef2"/>`,
    `<rect x="0" y="370" width="1000" height="14" fill="#b8c2cc"/>`,
    `<rect x="0" y="380" width="1000" height="620" fill="#c99b6d"/>`,
    `<path d="M0 520 H1000 M0 700 H1000 M0 880 H1000" stroke="#b98a5e" stroke-width="4"/>`,
    // bag (back right): a tote with handles
    `<path d="M830 400 Q880 300 930 400" fill="none" stroke="#2f5d50" stroke-width="16"/>`,
    `<path d="M805 400 H955 L960 610 H800 Z" fill="#3f7f6b"/><rect x="840" y="460" width="80" height="50" rx="8" fill="#356b5a"/>`,
    // bowl: a wide blue bowl seen from the side
    `<ellipse cx="655" cy="580" rx="115" ry="22" fill="#1f4e8c"/>`,
    `<path d="M540 580 Q545 680 655 680 Q765 680 770 580 Z" fill="#2f6fbf"/>`,
    // cup: a red mug with its handle
    `<path d="M385 505 H470 L462 648 H393 Z" fill="#c8453b"/><ellipse cx="427" cy="505" rx="43" ry="10" fill="#8f2c25"/>`,
    `<path d="M468 540 Q500 545 498 575 Q496 605 465 608" fill="none" stroke="#c8453b" stroke-width="12"/>`,
    // banana: a yellow crescent with its stem
    `<path d="M${bx - 105} ${by - 32} Q${bx} ${by + 72} ${bx + 100} ${by - 38} L${bx + 98} ${by - 14} Q${bx} ${by + 34} ${bx - 96} ${by - 14} Z" fill="#f2c230" stroke="#9c7a12" stroke-width="5" stroke-linejoin="round"/>`,
    `<rect x="${bx + 92}" y="${by - 52}" width="14" height="18" rx="4" fill="#5b4a17"/>`,
  ];
  if (g) {
    const [gy, gx] = g, w = frame?.closed ? 26 : 50;
    parts.push(`<rect x="${gx - 9}" y="0" width="18" height="${gy - 40}" fill="#59636e"/>`,
      `<rect x="${gx - 45}" y="${gy - 48}" width="90" height="20" rx="6" fill="#3b434c"/>`,
      `<rect x="${gx - w - 6}" y="${gy - 30}" width="12" height="55" rx="4" fill="#3b434c"/><rect x="${gx + w - 6}" y="${gy - 30}" width="12" height="55" rx="4" fill="#3b434c"/>`);
  }
  return parts.join("");
}
export const sceneDocument = (frame?: Frame) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">${sceneSvg(frame)}</svg>`;

/* ---------- the controller: a teaching simulation of an "MHS-style" read/write driver (not the real standard) ---------- */
export const DEVICE = {
  name: "darsi-sim-arm",
  tags: ["arm", "gripper", "teaching-simulation"],
  read: ["pose", "gripper", "estop", "interlock"],
  write: ["move", "grip"],
  bounds: { y: [300, 950], x: [50, 950] },
  interlocks: ["person_in_workspace"],
  estop: true,
};
export type Cmd = { op: "write"; what: "move"; to: YX } | { op: "write"; what: "grip"; close: boolean } | { op: "read"; what: "pose" };
/** The controller turns the ER plan (text) into driver commands: open, go to the first waypoint, close, follow, open. */
export function compile(pts: YX[]): Cmd[] {
  if (!pts.length) return [];
  return [{ op: "write", what: "grip", close: false }, { op: "write", what: "move", to: pts[0] }, { op: "write", what: "grip", close: true },
    ...pts.slice(1).map((to) => ({ op: "write" as const, what: "move" as const, to })), { op: "write", what: "grip", close: false }, { op: "read", what: "pose" }];
}
export type Refusal = "bounds" | "interlock" | "estop" | null;
/** The device's own checks, which the agent inherits: a move outside the bounds, with a person in the workspace or after the e-stop is refused. */
export function refuse(cmd: Cmd, state: { person: boolean; estop: boolean }): Refusal {
  if (state.estop) return "estop";
  if (cmd.op === "write" && state.person) return "interlock";
  if (cmd.op === "write" && cmd.what === "move") {
    const [y, x] = cmd.to, b = DEVICE.bounds;
    if (y < b.y[0] || y > b.y[1] || x < b.x[0] || x > b.x[1]) return "bounds";
  }
  return null;
}
export const cmdText = (c: Cmd) => c.op === "read" ? `read ${c.what}` : c.what === "move" ? `write move {"y": ${Math.round(c.to[0])}, "x": ${Math.round(c.to[1])}}` : `write grip {"closed": ${c.close}}`;

export { BAKED };
