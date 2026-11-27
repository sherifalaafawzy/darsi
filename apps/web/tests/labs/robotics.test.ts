// The robotics labs' models: the arm's kinematics, the grid planner, and the ER scene with its baked model answers.
import { L1, L2, R_MAX, R_MIN, TARGETS, forward, inverse, reach, reached } from "../../src/labs/apps/arm/model";
import { MAPS, blocked, plan, turns } from "../../src/labs/apps/planpath/model";
import {
  BAKED, DEVICE, FRAMES, OBJECTS, QUESTIONS, TRUTH, boxOf, centre, checkTrajectory, compile, hit, inside, iou, refuse, sceneDocument, type YX,
} from "../../src/labs/apps/er-scene/model";

describe("arm: a two-link arm", () => {
  it("puts the hand at L1 + L2 when straight out, and folds back to |L1 − L2|", () => {
    const out = forward({ shoulder: 0, elbow: 0 }).hand;
    expect(out.x).toBeCloseTo(L1 + L2); expect(out.y).toBeCloseTo(0);
    const fold = forward({ shoulder: 90, elbow: 180 }).hand;
    expect(Math.hypot(fold.x, fold.y)).toBeCloseTo(R_MIN);
  });
  it("solves inverse kinematics with two answers that both land on the target", () => {
    for (const t of TARGETS) {
      const a = inverse(t);
      expect(a.length).toBe(2);
      expect(new Set(a.map((x) => x.elbowUp))).toEqual(new Set([true, false]));
      for (const x of a) expect(reached(x.pose, t)).toBe(true);
    }
  });
  it("finds no answer outside the workspace ring", () => {
    expect(reach({ x: R_MAX + 1, y: 0 })).toBe("far");
    expect(reach({ x: 1, y: 1 })).toBe("near");
    expect(inverse({ x: 0, y: R_MAX + 0.5 })).toEqual([]);
    expect(inverse({ x: 0.5, y: 0.5 })).toEqual([]);
    expect(inverse({ x: R_MAX, y: 0 }).length).toBe(1); // the edge: one answer, arm straight
  });
});

describe("planpath: search on an occupancy grid", () => {
  it("finds equally short paths with breadth-first and A*, and A* explores no more", () => {
    for (const g of MAPS) {
      const b = plan(g, "bfs"), a = plan(g, "astar");
      expect(b.path).not.toBeNull();
      expect(a.path!.length).toBe(b.path!.length);
      expect(a.explored.length).toBeLessThanOrEqual(b.explored.length);
    }
    expect(plan(MAPS[0], "astar").explored.length).toBeLessThan(plan(MAPS[0], "bfs").explored.length);
  });
  it("keeps a path one square from walls with the margin, and reports none when the aisles close", () => {
    const g = MAPS[0], p = plan(g, "astar", true);
    const bad = blocked(g, true);
    expect(p.path).not.toBeNull();
    expect(p.path!.every((c) => !bad.has(`${c.x},${c.y}`))).toBe(true);
    expect(plan(MAPS[1], "astar", true).path).toBeNull();
  });
  it("moves one square at a time and counts turns", () => {
    const p = plan(MAPS[2], "bfs").path!;
    for (let i = 1; i < p.length; i++) expect(Math.abs(p[i].x - p[i - 1].x) + Math.abs(p[i].y - p[i - 1].y)).toBe(1);
    expect(turns([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 1 }])).toBe(2);
  });
});

describe("er-scene: ER-style answers about a drawn tabletop", () => {
  it("checks boxes, taps and trajectories against where things really are", () => {
    expect(iou(TRUTH.bowl, TRUTH.bowl)).toBe(1);
    expect(iou(TRUTH.bowl, TRUTH.bag)).toBe(0);
    expect(boxOf([10, 20], [5, 40])).toEqual([5, 20, 10, 40]);
    for (const o of OBJECTS) expect(hit(centre(TRUTH[o]))).toBe(o);
    expect(hit([100, 100])).toBeNull();
    expect(checkTrajectory([centre(TRUTH.banana), centre(TRUTH.bowl)])).toBe("collide"); // straight through the cup
    expect(checkTrajectory([centre(TRUTH.banana), [820, 430], centre(TRUTH.bowl)])).toBeNull(); // round the front
    expect(checkTrajectory([centre(TRUTH.bowl), centre(TRUTH.banana)])).toBe("start");
  });
  it("asks spatial questions whose answers follow from the geometry", () => {
    const c = (o: (typeof OBJECTS)[number]) => centre(TRUTH[o]);
    const d = (a: YX, b: YX) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const ans = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.answer]));
    const others = OBJECTS.filter((o) => o !== "banana");
    expect(ans.closest).toBe(others.reduce((a, b) => (d(c(a), c("banana")) <= d(c(b), c("banana")) ? a : b)));
    expect(ans.right).toBe(OBJECTS.reduce((a, b) => (TRUTH[a][3] >= TRUTH[b][3] ? a : b)));
    expect(ans.front).toBe(OBJECTS.reduce((a, b) => (TRUTH[a][2] >= TRUTH[b][2] ? a : b)));
    expect(c(ans.between)[1]).toBeGreaterThan(c("banana")[1]);
    expect(c(ans.between)[1]).toBeLessThan(c("bowl")[1]);
  });
  it("bakes in reviewed ER model answers that agree with the scene", () => {
    expect(BAKED.model).toBe("gemini-robotics-er-2-preview");
    for (const o of OBJECTS) {
      const p = BAKED.points.items.find((x) => x.label === o);
      expect(p, o).toBeTruthy();
      expect(inside(p!.point, TRUTH[o], 15), `${o} point`).toBe(true);
      const b = BAKED.boxes.items.find((x) => x.label === o);
      expect(iou(b!.box_2d, TRUTH[o]), `${o} box`).toBeGreaterThanOrEqual(0.5);
    }
    expect(checkTrajectory(BAKED.trajectory.points)).toBeNull();
    for (const q of QUESTIONS) expect(BAKED.qa[q.id].answer, q.id).toBe(q.answer);
    expect(BAKED.progress.map((p) => p.verdict)).toEqual(FRAMES.map((f) => f.truth));
    for (const raw of [BAKED.points.raw, BAKED.boxes.raw, BAKED.trajectory.raw]) expect(() => JSON.parse(raw)).not.toThrow();
  });
  it("draws one self-contained SVG for the lab and the authoring renders", () => {
    const svg = sceneDocument(FRAMES[2]);
    expect(svg.startsWith("<svg")).toBe(true);
    expect(svg).not.toMatch(/<script|href=/);
  });
});

describe("er-scene controller: a teaching simulation of an MHS-style driver", () => {
  const plan = BAKED.trajectory.points;
  it("turns the plan into read/write commands: open, approach, close, follow, open", () => {
    const c = compile(plan);
    expect(c[0]).toEqual({ op: "write", what: "grip", close: false });
    expect(c[2]).toEqual({ op: "write", what: "grip", close: true });
    expect(c.filter((x) => x.op === "write" && x.what === "move").length).toBe(plan.length);
    expect(c[c.length - 1]).toEqual({ op: "read", what: "pose" });
  });
  it("lets the device refuse: outside its bounds, with a person in the workspace, after the e-stop", () => {
    const ok = { person: false, estop: false };
    for (const c of compile(plan)) expect(refuse(c, ok)).toBeNull();
    expect(refuse({ op: "write", what: "move", to: [DEVICE.bounds.y[0] - 50, 500] }, ok)).toBe("bounds");
    expect(refuse({ op: "write", what: "grip", close: true }, { person: true, estop: false })).toBe("interlock");
    expect(refuse({ op: "read", what: "pose" }, { person: true, estop: false })).toBeNull();
    expect(refuse({ op: "read", what: "pose" }, { person: false, estop: true })).toBe("estop");
  });
});
