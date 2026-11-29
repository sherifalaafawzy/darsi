// The robotics labs' levels: each challenge can be solved, and the checks behind them say what the learner sees.
import { BANANA_START, BOWL_DROP, OBSTACLE, OBSTACLE_TARGET, TARGETS, clash, forward, inverse, reached, release, safeAnswers, tryGrip } from "../../src/labs/apps/arm/model";
import { DETOUR_MIN, HALL, MAPS, MAZE, detour, plan, saves } from "../../src/labs/apps/planpath/model";
import {
  BAKED, BOX_ORDER, CLAIMS, FRAMES, OBJECTS, TASKS, TRUTH, bananaSvg, centre, checkTrajectory, claimRaw, compile, inside, iou, sceneDocument, simulate, trajectoryIssue, type YX,
} from "../../src/labs/apps/er-scene/model";

describe("arm levels", () => {
  it("reaches over the box with exactly one of the two answers, and flags the other", () => {
    const all = inverse(OBSTACLE_TARGET);
    expect(all.length).toBe(2);
    const safe = safeAnswers(OBSTACLE_TARGET, [OBSTACLE]);
    expect(safe.length).toBe(1);
    expect(reached(safe[0].pose, OBSTACLE_TARGET)).toBe(true);
    expect(all.filter((a) => clash(a.pose, [OBSTACLE])).length).toBe(1);
  });
  it("calls a pose that dips into the table a clash, and the start pose clear", () => {
    expect(clash({ shoulder: -30, elbow: 0 })).toBe("table");
    expect(clash({ shoulder: 60, elbow: -40 })).toBeNull();
    for (const t of TARGETS) expect(safeAnswers(t).length).toBeGreaterThan(0);
  });
  it("picks the banana up only with the hand on it, and drops it in the bowl only over the bowl", () => {
    const [atBanana] = safeAnswers(BANANA_START);
    expect(atBanana).toBeTruthy();
    expect(tryGrip(atBanana.pose, BANANA_START)).toBe("picked");
    expect(tryGrip({ shoulder: 90, elbow: 0 }, BANANA_START)).toBe("nothing");
    const [overBowl] = safeAnswers(BOWL_DROP);
    expect(release(overBowl.pose).inBowl).toBe(true);
    const elsewhere = release({ shoulder: 90, elbow: 0 });
    expect(elsewhere.inBowl).toBe(false);
    expect(elsewhere.banana.y).toBe(BANANA_START.y); // it falls to the table
    expect(Math.abs(elsewhere.banana.x - forward({ shoulder: 90, elbow: 0 }).hand.x)).toBeLessThan(1e-9);
  });
});

describe("planpath levels", () => {
  it("solves the two new maps with both methods", () => {
    for (const g of [MAPS[HALL], MAPS[MAZE]]) {
      const b = plan(g, "bfs"), a = plan(g, "astar");
      expect(b.path).not.toBeNull();
      expect(a.path!.length).toBe(b.path!.length);
    }
  });
  it("shows A* halving the work in the open hall, but barely helping in the maze", () => {
    expect(saves(MAPS[HALL]).half).toBe(true);
    const m = saves(MAPS[MAZE]);
    expect(m.half).toBe(false);
    expect(m.astar / m.bfs).toBeGreaterThan(0.8);
  });
  it("counts a detour only when walls make the classroom path long enough, and still reachable", () => {
    const g = MAPS[0];
    expect(detour(plan(g, "astar"))).toBe(false);
    const walls = [...g.walls, ...[1, 2, 3, 4, 5, 6, 7].map((y) => ({ x: 4, y })), ...[0, 1, 2, 3, 4, 5, 6].map((y) => ({ x: 8, y }))];
    const p = plan({ ...g, walls }, "astar");
    expect(p.path!.length - 1).toBeGreaterThanOrEqual(DETOUR_MIN);
    expect(detour(p)).toBe(true);
    const sealed = plan({ ...g, walls: [...walls, { x: 4, y: 0 }] }, "astar");
    expect(sealed.path).toBeNull();
    expect(detour(sealed)).toBe(false);
  });
});

describe("er-scene levels", () => {
  it("has three path tasks, each solvable and each blocked on the straight line", () => {
    const ok: YX[][] = [
      [centre(TRUTH.banana), [820, 430], centre(TRUTH.bowl)],
      [centre(TRUTH.cup), [450, 600], centre(TRUTH.bag)],
      [centre(TRUTH.banana), [450, 300], [420, 600], [470, 880]],
    ];
    TASKS.forEach((t, i) => {
      expect(checkTrajectory(ok[i], t), `task ${i}`).toBeNull();
      expect(checkTrajectory([centre(TRUTH[t.pick]), centre(TRUTH[t.place])], t), `task ${i} straight`).toBe("collide");
    });
    expect(trajectoryIssue([centre(TRUTH.banana), centre(TRUTH.bag)], TASKS[2]).touched).toBe("cup");
    expect(trajectoryIssue([centre(TRUTH.bag), centre(TRUTH.bag)], TASKS[2]).issue).toBe("start");
  });
  it("asks for every object in the box mission, and the model's boxes match them", () => {
    expect([...BOX_ORDER].sort()).toEqual([...OBJECTS].sort());
    for (const o of BOX_ORDER) expect(iou(BAKED.boxes.items.find((b) => b.label === o)!.box_2d, TRUTH[o])).toBeGreaterThanOrEqual(0.5);
  });
  it("hides exactly one flawed answer in Check the model, and the others agree with the scene", () => {
    expect(CLAIMS.filter((c) => c.flawed).map((c) => c.id)).toEqual(["frame3"]);
    expect(inside(BAKED.points.items.find((p) => p.label === "cup")!.point, TRUTH.cup)).toBe(true);
    expect(iou(BAKED.boxes.items.find((b) => b.label === "bowl")!.box_2d, TRUTH.bowl)).toBeGreaterThan(0.9);
    expect(checkTrajectory(BAKED.trajectory.points)).toBeNull();
    // frame 3: the banana is already off the table, yet the reason says it is about to be picked up
    expect(FRAMES[2].banana[0]).toBeLessThan(TRUTH.banana[0]);
    expect(claimRaw("frame3")).toMatch(/preparing to pick it up/);
    for (const c of CLAIMS) expect(claimRaw(c.id).length).toBeGreaterThan(5);
  });
  it("carries the banana in the controller and puts it down in the bowl", () => {
    const end = simulate(compile(BAKED.trajectory.points));
    expect(end.carrying).toBe(false);
    expect(inside(end.banana, TRUTH.bowl, 30)).toBe(true);
    const mid = simulate(compile(BAKED.trajectory.points).slice(0, 4));
    expect(mid.carrying).toBe(true);
  });
  it("draws a real-looking banana: stem, nub, shading and speckles, with nothing external", () => {
    const b = bananaSvg(0, 0);
    expect(b).toMatch(/ers-stem/);
    expect(b).toMatch(/url\(#ers-ban\)/);
    expect((b.match(/<ellipse/g) ?? []).length).toBeGreaterThanOrEqual(8);
    const doc = sceneDocument();
    expect(doc).toMatch(/<linearGradient id="ers-ban"/);
    expect(doc).not.toMatch(/<script|href=|<image/);
  });
});
