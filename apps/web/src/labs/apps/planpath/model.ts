/**
 * Path planning on an occupancy grid: each square is free or blocked, the robot moves one square at a time (up, down,
 * left, right). Breadth-first search explores in rings; A* adds the distance still to go, so it explores less. A safety
 * margin keeps the path one square away from obstacles. Pure, so the tests check it without the screen.
 */
export interface Cell { x: number; y: number }
export interface Grid { w: number; h: number; walls: Cell[]; start: Cell; goal: Cell }
export type Algo = "bfs" | "astar";
export interface Plan { explored: Cell[]; path: Cell[] | null; turns: number }

const key = (c: Cell) => `${c.x},${c.y}`;
export const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;
const DIRS: Cell[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }];
export const manhattan = (a: Cell, b: Cell) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

/** The squares the robot may not enter: the walls, and with a margin every square touching a wall (start and goal excepted). */
export function blocked(g: Grid, margin: boolean): Set<string> {
  const out = new Set(g.walls.map(key));
  if (margin) for (const w of g.walls) for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
    const c = { x: w.x + dx, y: w.y + dy };
    if (c.x >= 0 && c.y >= 0 && c.x < g.w && c.y < g.h && !same(c, g.start) && !same(c, g.goal)) out.add(key(c));
  }
  return out;
}

/** How many times a path changes direction. */
export function turns(path: Cell[]): number {
  let n = 0;
  for (let i = 2; i < path.length; i++) {
    const a = { x: path[i - 1].x - path[i - 2].x, y: path[i - 1].y - path[i - 2].y };
    const b = { x: path[i].x - path[i - 1].x, y: path[i].y - path[i - 1].y };
    if (a.x !== b.x || a.y !== b.y) n++;
  }
  return n;
}

/** Plan from start to goal: every square explored (in order) and the path (null when there is none). */
export function plan(g: Grid, algo: Algo, margin = false): Plan {
  const bad = blocked(g, margin);
  const came = new Map<string, Cell | null>([[key(g.start), null]]);
  const cost = new Map<string, number>([[key(g.start), 0]]);
  const explored: Cell[] = [];
  // A* breaks ties by the distance still to go (closer first); BFS by the order squares were found.
  const better = (a: { f: number; h: number; o: number }, b: { f: number; h: number; o: number }) => a.f !== b.f ? a.f < b.f : algo === "astar" && a.h !== b.h ? a.h < b.h : a.o < b.o;
  // A tiny priority queue: fine for school-sized grids. Ties are broken the same way every time, so runs repeat.
  let order = 0;
  const open: { c: Cell; f: number; h: number; o: number }[] = [{ c: g.start, f: 0, h: 0, o: order++ }];
  while (open.length) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (better(open[i], open[bi])) bi = i;
    const { c } = open.splice(bi, 1)[0];
    if (explored.some((e) => same(e, c))) continue;
    explored.push(c);
    if (same(c, g.goal)) break;
    for (const d of DIRS) {
      const n = { x: c.x + d.x, y: c.y + d.y };
      if (n.x < 0 || n.y < 0 || n.x >= g.w || n.y >= g.h || bad.has(key(n))) continue;
      const nc = cost.get(key(c))! + 1;
      if (cost.has(key(n)) && cost.get(key(n))! <= nc) continue;
      cost.set(key(n), nc); came.set(key(n), c);
      const h = manhattan(n, g.goal);
      open.push({ c: n, f: algo === "astar" ? nc + h : nc, h, o: order++ });
    }
  }
  if (!came.has(key(g.goal))) return { explored, path: null, turns: 0 };
  const path: Cell[] = [];
  for (let c: Cell | null = g.goal; c; c = came.get(key(c)) ?? null) path.unshift(c);
  return { explored, path, turns: turns(path) };
}

const walls = (rows: string[]): Cell[] => rows.flatMap((r, y) => [...r].flatMap((ch, x) => (ch === "#" ? [{ x, y }] : [])));
/** Five maps: a classroom, a warehouse with shelves, a maze-like corridor, an open hall and a maze. */
export const MAPS: Grid[] = [
  { w: 12, h: 8, start: { x: 0, y: 7 }, goal: { x: 11, y: 0 }, walls: walls([
    "............",
    "..##....##..",
    "..##....##..",
    "............",
    "..##....##..",
    "..##....##..",
    "............",
    "............"]) },
  { w: 12, h: 8, start: { x: 0, y: 0 }, goal: { x: 11, y: 7 }, walls: walls([
    "............",
    ".#########..",
    "............",
    "..#########.",
    "............",
    ".#########..",
    "............",
    "............"]) },
  { w: 12, h: 8, start: { x: 0, y: 4 }, goal: { x: 11, y: 4 }, walls: walls([
    "...#........",
    "...#...#....",
    "...#...#..#.",
    "...#...#..#.",
    ".......#..#.",
    "...#...#..#.",
    "...#......#.",
    "...#........"]) },
  { w: 14, h: 9, start: { x: 0, y: 4 }, goal: { x: 13, y: 4 }, walls: walls([
    "..............",
    "..............",
    "......#.......",
    "......#.......",
    "......#.......",
    "..............",
    "..............",
    "..............",
    ".............."]) },
  { w: 13, h: 9, start: { x: 0, y: 0 }, goal: { x: 12, y: 8 }, walls: walls([
    ".#.....#.....",
    ".#.###.#.###.",
    ".#.#...#...#.",
    ".#.#.#####.#.",
    "...#.....#.#.",
    "####.###.#.#.",
    "...#...#...#.",
    ".#.###.#####.",
    ".#.....#....."]) },
];

/* ---------- challenges ---------- */
/** "Half the work": the open hall, where A* explores at most half the squares breadth-first search does. */
export const HALL = 3;
export const MAZE = 4;
export function saves(g: Grid): { bfs: number; astar: number; half: boolean } {
  const b = plan(g, "bfs").explored.length, a = plan(g, "astar").explored.length;
  return { bfs: b, astar: a, half: a * 2 <= b };
}
/** "The long way round": walls added to the classroom so the shortest path is at least this many moves (it is 18). */
export const DETOUR_MIN = 24;
export const detour = (p: Plan) => !!p.path && p.path.length - 1 >= DETOUR_MIN;

