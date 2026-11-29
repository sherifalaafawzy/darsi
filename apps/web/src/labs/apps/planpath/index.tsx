import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented, Stats } from "../../kit/controls";
import { Hint, LevelList, Summary, Win, reducedMotion } from "../../kit/Challenge";
import { useS } from "../../kit/strings";
import type { LabProps } from "../../types";
import { DETOUR_MIN, HALL, MAPS, MAZE, blocked, detour, plan, same, saves, type Algo, type Cell, type Grid } from "./model";
import { S } from "./strings";

const f = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
type Tool = "wall" | "start" | "goal";
type Mission = "bfs" | "astar" | "saver" | "margin" | "maze" | "blocked" | "detour";
const MISSIONS: Mission[] = ["bfs", "astar", "saver", "margin", "maze", "blocked", "detour"];
/** The map each level starts on (picking a level opens it). */
const LEVEL_MAP: Record<Mission, number> = { bfs: 0, astar: 0, saver: HALL, margin: 0, maze: MAZE, blocked: 1, detour: 0 };
const CELL = 30;
const STEP_MS = 40;
const k = (c: Cell) => `${c.x},${c.y}`;

/** The robot at the start square: a rounded body with eyes and an antenna. */
const Bot = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`} className="lb-pp-bot">
  <line x1={0} y1={-11} x2={0} y2={-15} className="lb-pp-bot-ant" /><circle cx={0} cy={-15.5} r={2} className="lb-pp-bot-tip" />
  <rect x={-10} y={-10} width={20} height={17} rx={5} className="lb-pp-bot-body" />
  <circle cx={-4} cy={-2.5} r={2.3} className="lb-pp-bot-eye" /><circle cx={4} cy={-2.5} r={2.3} className="lb-pp-bot-eye" />
  <rect x={-8} y={7} width={5} height={4} rx={1.5} className="lb-pp-bot-wheel" /><rect x={3} y={7} width={5} height={4} rx={1.5} className="lb-pp-bot-wheel" />
</g>;
/** The goal: a charging pad with a lightning bolt. */
const Goal = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`} className="lb-pp-goal">
  <circle r={11} className="lb-pp-goal-pad" /><circle r={7.5} className="lb-pp-goal-ring" />
  <path d="M1.5 -7 L-4 1 H0 L-1.5 7 L4 -1 H0 Z" className="lb-pp-goal-bolt" />
</g>;

export default function PlanPath({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { num, lang } = useI18n();
  const [mi, setMi] = useState(0);
  const [grid, setGrid] = useState<Grid>(MAPS[0]);
  const [edited, setEdited] = useState(false);
  const [algo, setAlgo] = useState<Algo>("bfs");
  const [margin, setMargin] = useState(false);
  const [tool, setTool] = useState<Tool>("wall");
  const [shown, setShown] = useState(0); // explored squares drawn so far
  const [running, setRunning] = useState(false);
  const [ran, setRan] = useState(false);
  const [ranOn, setRanOn] = useState<Set<string>>(new Set()); // "<map>:<algo>" planned with a path, on an unedited map
  const [level, setLevel] = useState<Mission>("bfs");
  const [hints, setHints] = useState(0);
  const [done, setDone] = useState<Set<Mission>>(new Set());
  const tick = (m: Mission) => setDone((d) => (d.has(m) ? d : new Set(d).add(m)));
  const result = useMemo(() => plan(grid, algo, margin), [grid, algo, margin]);
  const both = useMemo(() => saves(grid), [grid]);
  const buffer = useMemo(() => (margin ? blocked(grid, true) : new Set<string>()), [grid, margin]);
  const wallSet = useMemo(() => new Set(grid.walls.map(k)), [grid]);
  const order = useMemo(() => new Map(result.explored.map((c, i) => [k(c), i])), [result]);
  const isWall = (c: Cell) => wallSet.has(k(c));

  const edit = (g: Grid, fresh = false) => { setGrid(g); setShown(0); setRunning(false); setRan(false); setEdited(!fresh); };
  useEffect(() => { setShown(0); setRunning(false); setRan(false); }, [algo, margin]);
  useEffect(() => {
    if (!running) return;
    if (shown >= result.explored.length || reducedMotion()) {
      setShown(result.explored.length); setRunning(false); setRan(true);
      if (result.path) {
        if (algo === "bfs") tick("bfs");
        if (algo === "astar") tick("astar");
        if (margin) tick("margin");
        if (!edited && mi === MAZE) tick("maze");
        if (mi === 0 && detour(result)) tick("detour");
        if (!edited && !margin) {
          const next = new Set(ranOn).add(`${mi}:${algo}`); setRanOn(next);
          if (next.has(`${HALL}:bfs`) && next.has(`${HALL}:astar`) && saves(MAPS[HALL]).half) tick("saver");
        }
      } else tick("blocked");
      return;
    }
    const id = setTimeout(() => setShown((n) => n + Math.max(1, Math.ceil(result.explored.length / 50))), STEP_MS);
    return () => clearTimeout(id);
  }, [running, shown, result, algo, margin]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (done.size >= 3) onDone?.(); }, [done.size >= 3]); // eslint-disable-line react-hooks/exhaustive-deps

  const tap = (c: Cell) => {
    if (running) return;
    if (tool === "wall") {
      if (same(c, grid.start) || same(c, grid.goal)) return;
      edit({ ...grid, walls: isWall(c) ? grid.walls.filter((w) => !same(w, c)) : [...grid.walls, c] });
    } else if (!isWall(c)) edit({ ...grid, [tool]: c });
  };
  const onPath = ran && result.path ? result.path : null;
  const pathSet = new Set(onPath ? onPath.map(k) : []);
  const openMap = (i: number) => { setMi(i); edit(MAPS[i], true); };
  const pickLevel = (id: string) => {
    const m = id as Mission; setLevel(m); openMap(LEVEL_MAP[m]);
    if (m === "astar" || m === "saver") setAlgo("astar");
    if (m === "bfs") setAlgo("bfs");
    if (m === "margin" || m === "blocked") setMargin(true);
    else setMargin(false);
    setTool("wall");
  };
  const reset = () => { setMi(0); edit(MAPS[0], true); setAlgo("bfs"); setMargin(false); setTool("wall"); setDone(new Set()); setRanOn(new Set()); setLevel("bfs"); setHints(0); };
  const centre = (c: Cell) => ({ x: c.x * CELL + CELL / 2, y: c.y * CELL + CELL / 2 });
  const d = onPath ? `M${onPath.map((c) => `${centre(c).x} ${centre(c).y}`).join(" L")}` : "";
  const st = centre(grid.start), gl = centre(grid.goal);
  const allDone = MISSIONS.every((m) => done.has(m));
  const winText: Record<Mission, string> = {
    bfs: s.bfsDone, astar: s.astarDone, saver: f(s.saverDone, { b: num(saves(MAPS[HALL]).bfs), a: num(saves(MAPS[HALL]).astar) }),
    margin: s.marginDone, maze: s.mazeDone, blocked: s.blockedDone, detour: s.detourDone,
  };

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.map} value={mi} options={MAPS.map((_, i) => [i, [s.map1, s.map2, s.map3, s.map4, s.map5][i]] as const)} onChange={openMap} />
      {allDone && <Summary title={s.summaryHead} body={s.summaryBody} stats={[f(s.summaryHints, { n: num(hints) })]} />}
      <div className="lb-rob-wrap">
        <div className="lb-rob-stage">
          <svg className="lb-rob-grid lb-pp-grid" viewBox={`0 0 ${grid.w * CELL} ${grid.h * CELL}`} role="grid" aria-label={s.gridLabel}>
            <defs>
              <pattern id="pp-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" className="lb-pp-hatch-bg" /><line x1="0" y1="0" x2="0" y2="6" className="lb-pp-hatch" /></pattern>
              <linearGradient id="pp-floor" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#eef1f5" /></linearGradient>
              <linearGradient id="pp-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7b8794" /><stop offset="1" stopColor="#4b5563" /></linearGradient>
            </defs>
            {Array.from({ length: grid.h }, (_, y) => Array.from({ length: grid.w }, (_, x) => {
              const c = { x, y }, key = k(c);
              const seenAt = order.get(key);
              const seen = seenAt !== undefined && seenAt < shown;
              const cls = isWall(c) ? "is-wall" : pathSet.has(key) ? "is-path" : buffer.has(key) ? "is-buffer" : seen ? "is-seen" : "";
              const heat = seen && !isWall(c) && !pathSet.has(key) && !buffer.has(key) ? 0.25 + 0.6 * (1 - seenAt! / Math.max(1, result.explored.length)) : undefined;
              return <rect key={key} x={x * CELL} y={y * CELL} width={CELL} height={CELL} className={`lb-rob-cell lb-pp-cell ${cls}`} onClick={() => tap(c)}
                style={heat !== undefined ? { fillOpacity: heat } : undefined} role="gridcell" aria-label={f(s.cellLabel, { x: num(x + 1), y: num(y + 1) })} />;
            }))}
            {grid.walls.map((w) => <g key={`w${k(w)}`} className="lb-pp-wall" pointerEvents="none">
              <rect x={w.x * CELL + 2} y={w.y * CELL + 4} width={CELL - 2} height={CELL - 2} rx={3} className="lb-pp-wall-shadow" />
              <rect x={w.x * CELL + 1} y={w.y * CELL + 1} width={CELL - 2} height={CELL - 2} rx={3} fill="url(#pp-wall)" />
              <rect x={w.x * CELL + 1} y={w.y * CELL + 1} width={CELL - 2} height={7} rx={3} className="lb-pp-wall-top" />
            </g>)}
            {onPath && <path d={d} className="lb-pp-path" pathLength={1} />}
            <Goal x={gl.x} y={gl.y} />
            <g pointerEvents="none">
              {onPath && !reducedMotion()
                ? <g className="lb-pp-rider"><Bot x={0} y={0} /><animateMotion dur={`${Math.max(1.5, onPath.length * 0.18)}s`} fill="freeze" path={d} /></g>
                : <Bot x={st.x} y={st.y} />}
            </g>
            <text x={st.x + CELL / 2 - 3} y={st.y + CELL / 2 - 3} className="lb-pp-tag">S</text>
            <text x={gl.x + CELL / 2 - 3} y={gl.y + CELL / 2 - 3} className="lb-pp-tag">G</text>
          </svg>
          <p className="lb-note">{s.legend}</p>
        </div>
        <div className="lb-rob-side">
          <p className="lb-rob-status">{s[`m_${level}_d`]}</p>
          <Segmented label={s.tool} value={tool} options={[["wall", s.toolWall], ["start", s.toolStart], ["goal", s.toolGoal]] as const} onChange={setTool} />
          <Segmented label={s.algo} value={algo} options={[["bfs", s.bfs], ["astar", s.astar]] as const} onChange={setAlgo} />
          <label className="lb-row"><input type="checkbox" checked={margin} onChange={(e) => setMargin(e.target.checked)} /> <span>{s.margin}</span></label>
          <div className="lb-row">
            <Button size="sm" icon="play" disabled={running} onClick={() => { setShown(0); setRan(false); setRunning(true); }}>{s.run}</Button>
          </div>
          <Stats items={[
            { label: s.explored, value: num(Math.min(shown, result.explored.length)) },
            { label: s.length, value: ran && result.path ? num(result.path.length - 1) : "–" },
            { label: s.turns, value: ran && result.path ? num(result.turns) : "–" },
          ]} />
          {ran && <p className="lb-rob-status" role="status">{result.path ? (algo === "astar" ? s.foundAstar : s.foundBfs) : s.noPath}</p>}
          {ran && !margin && <div className="lb-pp-compare" aria-label={s.compareHead}>
            <span className="lb-note">{s.compareHead}</span>
            {(["bfs", "astar"] as const).map((a) => <div key={a} className="lb-pp-bar"><span>{a === "bfs" ? s.bfs : s.astar}</span>
              <span className="lb-pp-bar-track"><span className={`lb-pp-bar-fill is-${a}`} style={{ inlineSize: `${(100 * both[a]) / Math.max(1, both.bfs, both.astar)}%` }} /></span><b>{num(both[a])}</b></div>)}
          </div>}
          {level === "detour" && mi === 0 && ran && result.path && !done.has("detour") && <p className="lb-rob-bad">{f(s.detourShort, { n: num(result.path.length - 1), min: num(DETOUR_MIN) })}</p>}
          {done.has(level) && <Win title={s.win}>{winText[level]}</Win>}
          <Hint key={level} show={s.hint} hide={s.hideHint} text={s[`hint_${level}`]} onOpen={() => setHints((h) => h + 1)} />
          <LevelList dir={lang === "ar" ? "rtl" : "ltr"} heading={s.missions} progress={f(s.progressOf, { n: num(done.size), total: num(MISSIONS.length) })} current={level} onPick={pickLevel}
            items={MISSIONS.map((m) => ({ id: m, name: s[`m_${m}`], desc: s[`m_${m}_d`], done: done.has(m) }))} />
        </div>
      </div>
    </LabShell>
  );
}
