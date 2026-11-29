/**
 * A tabletop scene for embodied reasoning, drawn in the browser, and the answers an ER model (Gemini Robotics-ER 2)
 * gave about it, reviewed and baked in: nothing is sent anywhere. Coordinates follow ER's format: a point is [y, x] and
 * a box is [ymin, xmin, ymax, xmax], both normalised to 0–1000 over the picture (the scene is square, so 1 unit is 1
 * pixel of its 1000 × 1000 drawing). Pure, so the tests check the geometry and the baked answers without the screen.
 */
import { BAKED } from "./baked";
import { BANANA_DEFS, bananaSvg } from "../../kit/banana";
export { bananaSvg };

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

/** A pick-and-place task: move one object into another without touching the ones to avoid (kept `clearance` units clear). */
export interface Task { pick: ObjId; place: ObjId; avoid: ObjId[]; clearance: number }
/** The path tasks, from basic to advanced: the first is the one the ER model planned (BAKED.trajectory). */
export const TASKS: Task[] = [
  { pick: "banana", place: "bowl", avoid: ["cup"], clearance: 20 },
  { pick: "cup", place: "bag", avoid: ["bowl"], clearance: 20 },
  { pick: "banana", place: "bag", avoid: ["cup", "bowl"], clearance: 20 },
];
/** The first task, under its old name. */
export const TASK = { pick: TASKS[0].pick, place: TASKS[0].place, avoid: TASKS[0].avoid[0], clearance: TASKS[0].clearance };
export type TrajIssue = "short" | "start" | "end" | "collide" | null;
/** Checks a trajectory (waypoints [y, x]): starts on the object to pick, ends in the place, never passes an object to avoid. */
export function checkTrajectory(pts: YX[], task: Task = TASKS[0]): TrajIssue {
  return trajectoryIssue(pts, task).issue;
}
/** The same check, also naming the object a colliding path touches. */
export function trajectoryIssue(pts: YX[], task: Task = TASKS[0]): { issue: TrajIssue; touched?: ObjId } {
  if (pts.length < 2) return { issue: "short" };
  if (!inside(pts[0], TRUTH[task.pick], 40)) return { issue: "start" };
  if (!inside(pts[pts.length - 1], TRUTH[task.place])) return { issue: "end" };
  for (let i = 1; i < pts.length; i++) for (let t = 0; t <= 1; t += 0.02) {
    const p: YX = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
    for (const o of task.avoid) if (inside(p, TRUTH[o], task.clearance)) return { issue: "collide", touched: o };
  }
  return { issue: null };
}
/** The order the Box mission asks for: big and easy first, the thin banana last. */
export const BOX_ORDER: ObjId[] = ["bowl", "bag", "cup", "banana"];
/** Path length in scene units (shorter plans move less). */
export const pathLength = (pts: YX[]) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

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

/**
 * "Check the model": five of the reviewed answers, each judged against the scene. Exactly one has a flaw: in frame 3 the
 * verdict is right but the reason ("preparing to pick it up") is not what the picture shows (the banana is already lifted).
 */
export type ClaimId = "point_cup" | "box_bowl" | "between" | "frame3" | "trajectory";
export const CLAIMS: { id: ClaimId; flawed: boolean }[] = [
  { id: "point_cup", flawed: false },
  { id: "box_bowl", flawed: false },
  { id: "between", flawed: false },
  { id: "frame3", flawed: true },
  { id: "trajectory", flawed: false },
];
/** The model's own words for a claim (shown as written, in English). */
export function claimRaw(id: ClaimId): string {
  if (id === "point_cup") return JSON.stringify(BAKED.points.items.find((p) => p.label === "cup"));
  if (id === "box_bowl") return JSON.stringify(BAKED.boxes.items.find((b) => b.label === "bowl"));
  if (id === "between") return BAKED.qa.between.raw;
  if (id === "frame3") return BAKED.progress[2].raw;
  return BAKED.trajectory.raw;
}

/* ---------- the drawing ---------- */
// Shading lives in gradients and a soft blur for shadows (ids start "ers-" so they never clash with the page). The objects
// keep exactly the outlines in TRUTH, so the baked answers (asked about an earlier, flatter drawing of the same scene)
// still describe where everything is.
export const SCENE_DEFS = [
  `<defs>`,
  BANANA_DEFS,
  `<linearGradient id="ers-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset="1" stop-color="#d9e1e8"/></linearGradient>`,
  `<radialGradient id="ers-light" cx="0.3" cy="0.1" r="0.8"><stop offset="0" stop-color="#fffaf0" stop-opacity="0.9"/><stop offset="1" stop-color="#fffaf0" stop-opacity="0"/></radialGradient>`,
  `<linearGradient id="ers-table" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9ae80"/><stop offset="0.55" stop-color="#c79563"/><stop offset="1" stop-color="#a8764a"/></linearGradient>`,
  `<linearGradient id="ers-edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f6440"/><stop offset="1" stop-color="#b78a5e"/></linearGradient>`,
  `<linearGradient id="ers-bag" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f6656"/><stop offset="0.3" stop-color="#4f9a80"/><stop offset="0.65" stop-color="#3f8069"/><stop offset="1" stop-color="#265446"/></linearGradient>`,
  `<linearGradient id="ers-bag-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d4337"/><stop offset="1" stop-color="#2f6656"/></linearGradient>`,
  `<linearGradient id="ers-bowl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1d4f91"/><stop offset="0.35" stop-color="#4a8ad8"/><stop offset="0.7" stop-color="#2f6fbf"/><stop offset="1" stop-color="#1a467f"/></linearGradient>`,
  `<radialGradient id="ers-bowl-in" cx="0.5" cy="0.35" r="0.7"><stop offset="0" stop-color="#5b97de"/><stop offset="1" stop-color="#173f73"/></radialGradient>`,
  `<linearGradient id="ers-mug" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f2c25"/><stop offset="0.3" stop-color="#e0645a"/><stop offset="0.55" stop-color="#c8453b"/><stop offset="1" stop-color="#7d241e"/></linearGradient>`,
  `<radialGradient id="ers-tea" cx="0.45" cy="0.4" r="0.6"><stop offset="0" stop-color="#7a4a2a"/><stop offset="1" stop-color="#3b2212"/></radialGradient>`,
  `<linearGradient id="ers-metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a535d"/><stop offset="0.4" stop-color="#9aa6b2"/><stop offset="0.6" stop-color="#7d8995"/><stop offset="1" stop-color="#3b434c"/></linearGradient>`,
  `<linearGradient id="ers-metal-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d98a4"/><stop offset="1" stop-color="#3b434c"/></linearGradient>`,
  `</defs>`,
].join("");


/** The robot's gripper drawn at (0, 0) (the fingers' centre), its column running up out of the picture. */
export function gripperSvg(closed: boolean): string {
  const w = closed ? 26 : 50;
  const finger = (fx: number) => `<path d="M${fx - 7} -30 h14 v48 q0 8 -7 8 q-7 0 -7 -8 Z" fill="url(#ers-metal)" stroke="#2b3138" stroke-width="2"/><rect x="${fx - 5}" y="4" width="10" height="18" rx="4" fill="#2b3138"/>`;
  return `<rect x="-10" y="-1200" width="20" height="1154" fill="url(#ers-metal)"/>`
    + `<rect x="-16" y="-80" width="32" height="34" rx="6" fill="url(#ers-metal-v)" stroke="#2b3138" stroke-width="2"/>`
    + `<rect x="-50" y="-50" width="100" height="22" rx="7" fill="url(#ers-metal-v)" stroke="#2b3138" stroke-width="2"/>`
    + `<circle cx="-36" cy="-39" r="3" fill="#2b3138"/><circle cx="36" cy="-39" r="3" fill="#2b3138"/>`
    + finger(-w) + finger(w);
}

/** The scene as SVG markup (the lab draws it, and the authoring script renders the same drawing for the ER model).
 *  `noBanana`: leave the banana out (the controller draws it itself, so it can travel in the gripper). */
export function sceneSvg(frame?: Frame, opts: { noBanana?: boolean } = {}): string {
  const [by, bx] = frame?.banana ?? centre(TRUTH.banana);
  const g = frame?.gripper;
  const parts = [
    SCENE_DEFS,
    `<rect x="0" y="0" width="1000" height="380" fill="url(#ers-wall)"/>`,
    `<rect x="0" y="0" width="1000" height="380" fill="url(#ers-light)"/>`,
    `<rect x="0" y="352" width="1000" height="18" fill="#c9d2da"/><rect x="0" y="368" width="1000" height="4" fill="#aab5bf"/>`,
    `<rect x="0" y="372" width="1000" height="628" fill="url(#ers-table)"/>`,
    `<rect x="0" y="372" width="1000" height="10" fill="#e6c39c" opacity="0.8"/>`,
    `<g fill="none" stroke="#9c6d43" stroke-width="3" opacity="0.35"><path d="M0 470 C200 462 420 480 640 468 S900 474 1000 466"/><path d="M0 600 C180 610 380 592 600 604 S880 596 1000 606"/><path d="M0 760 C220 752 470 770 700 758 S920 764 1000 756"/><path d="M0 900 C250 908 520 892 760 902 S940 896 1000 904"/></g>`,
    `<g fill="none" stroke="#b5855a" stroke-width="2" opacity="0.4"><path d="M60 520 c40 -6 90 -2 130 4"/><path d="M700 540 c50 4 90 0 140 -6"/><path d="M300 820 c60 -8 110 -4 160 4"/><path d="M820 860 c40 6 80 4 120 -4"/></g>`,
    // bag (back right): a canvas tote with handles, a pocket and stitching
    `<ellipse cx="882" cy="612" rx="96" ry="12" fill="#2a1a0c" opacity="0.35" filter="url(#ers-soft)"/>`,
    `<path d="M836 402 C836 330 924 330 924 402" fill="none" stroke="#1f473b" stroke-width="15" stroke-linecap="round"/>`,
    `<path d="M805 400 H955 L960 610 H800 Z" fill="url(#ers-bag)" stroke="#1f473b" stroke-width="3" stroke-linejoin="round"/>`,
    `<path d="M805 400 H955 L956 420 H804 Z" fill="url(#ers-bag-in)"/>`,
    `<path d="M812 428 H948" stroke="#a8d8c4" stroke-width="2" stroke-dasharray="7 6" opacity="0.7"/>`,
    `<path d="M846 404 C846 346 914 346 914 404" fill="none" stroke="#2f6656" stroke-width="14" stroke-linecap="round"/>`,
    `<path d="M846 404 C846 352 914 352 914 404" fill="none" stroke="#5aa58a" stroke-width="4" stroke-linecap="round" opacity="0.6"/>`,
    `<rect x="838" y="465" width="84" height="58" rx="9" fill="#356b5a" stroke="#1f473b" stroke-width="2"/>`,
    `<rect x="844" y="471" width="72" height="46" rx="6" fill="none" stroke="#a8d8c4" stroke-width="1.5" stroke-dasharray="5 5" opacity="0.6"/>`,
    `<path d="M820 560 C860 575 900 572 945 556" fill="none" stroke="#1f473b" stroke-width="3" opacity="0.35"/>`,
    // bowl: a glazed blue bowl, its inside and rim lit from the left
    `<ellipse cx="655" cy="684" rx="112" ry="13" fill="#2a1a0c" opacity="0.35" filter="url(#ers-soft)"/>`,
    `<path d="M540 580 C542 650 590 678 655 678 C720 678 768 650 770 580 Z" fill="url(#ers-bowl)" stroke="#143a6b" stroke-width="3" stroke-linejoin="round"/>`,
    `<path d="M610 676 h90 l-6 4 h-78 Z" fill="#173f73"/>`,
    `<ellipse cx="655" cy="580" rx="115" ry="22" fill="#2f6fbf" stroke="#143a6b" stroke-width="3"/>`,
    `<ellipse cx="655" cy="582" rx="103" ry="16" fill="url(#ers-bowl-in)"/>`,
    `<path d="M560 600 C570 640 590 656 612 664" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.35"/>`,
    `<path d="M575 571 C610 562 660 560 700 564" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.45"/>`,
    // cup: a glazed red mug with tea, a handle and a highlight
    `<ellipse cx="428" cy="650" rx="52" ry="9" fill="#2a1a0c" opacity="0.4" filter="url(#ers-soft)"/>`,
    `<path d="M466 538 C506 536 508 610 462 612" fill="none" stroke="#7d241e" stroke-width="15" stroke-linecap="round"/>`,
    `<path d="M466 538 C500 538 502 606 462 610" fill="none" stroke="#d9574d" stroke-width="7" stroke-linecap="round"/>`,
    `<path d="M385 505 L393 640 C394 648 461 648 462 640 L470 505 Z" fill="url(#ers-mug)" stroke="#6b1e19" stroke-width="3" stroke-linejoin="round"/>`,
    `<ellipse cx="427.5" cy="505" rx="42.5" ry="10" fill="#c8453b" stroke="#6b1e19" stroke-width="3"/>`,
    `<ellipse cx="427.5" cy="507" rx="36" ry="7" fill="url(#ers-tea)"/>`,
    `<path d="M404 520 L409 628" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity="0.3"/>`,
  ];
  if (!opts.noBanana) parts.push(bananaSvg(bx, by));
  if (g) parts.push(`<g transform="translate(${g[1]} ${g[0]})">${gripperSvg(!!frame?.closed)}</g>`);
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
/** Where the arm and the banana are after the commands so far: closing the gripper near the banana picks it up, and
 *  opening it puts the banana down where the gripper is. */
export function simulate(cmds: Cmd[], home: YX = [140, 140]): { arm: YX; closed: boolean; banana: YX; carrying: boolean } {
  let arm = home, closed = false, carrying = false, banana = centre(TRUTH.banana);
  for (const c of cmds) {
    if (c.op !== "write") continue;
    if (c.what === "move") { arm = c.to; if (carrying) banana = [arm[0] + 30, arm[1]]; }
    else {
      closed = c.close;
      if (closed && Math.abs(arm[0] - banana[0]) < 70 && Math.abs(arm[1] - banana[1]) < 130) { carrying = true; banana = [arm[0] + 30, arm[1]]; }
      if (!closed) carrying = false;
    }
  }
  return { arm, closed, banana, carrying };
}

export { BAKED };
