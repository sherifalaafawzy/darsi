import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented, Stats } from "../../kit/controls";
import { useS } from "../../kit/strings";
import type { LabProps } from "../../types";
import { MAPS, blocked, plan, same, type Algo, type Cell, type Grid } from "./model";
import { S } from "./strings";

const f = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
type Tool = "wall" | "start" | "goal";
type Mission = "bfs" | "astar" | "margin" | "blocked";
const MISSIONS: Mission[] = ["bfs", "astar", "margin", "blocked"];
const CELL = 30;
const STEP_MS = 40;

export default function PlanPath({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { num, lang } = useI18n();
  const [mi, setMi] = useState(0);
  const [grid, setGrid] = useState<Grid>(MAPS[0]);
  const [algo, setAlgo] = useState<Algo>("bfs");
  const [margin, setMargin] = useState(false);
  const [tool, setTool] = useState<Tool>("wall");
  const [shown, setShown] = useState(0); // explored squares drawn so far
  const [running, setRunning] = useState(false);
  const [ran, setRan] = useState(false);
  const [done, setDone] = useState<Set<Mission>>(new Set());
  const tick = (m: Mission) => setDone((d) => (d.has(m) ? d : new Set(d).add(m)));
  const result = useMemo(() => plan(grid, algo, margin), [grid, algo, margin]);
  const buffer = useMemo(() => (margin ? blocked(grid, true) : new Set<string>()), [grid, margin]);
  const isWall = (c: Cell) => grid.walls.some((w) => same(w, c));

  const edit = (g: Grid) => { setGrid(g); setShown(0); setRunning(false); setRan(false); };
  useEffect(() => { setShown(0); setRunning(false); setRan(false); }, [algo, margin]);
  useEffect(() => {
    if (!running) return;
    if (shown >= result.explored.length || (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      setShown(result.explored.length); setRunning(false); setRan(true);
      if (result.path) {
        if (algo === "bfs") tick("bfs");
        if (algo === "astar") tick("astar");
        if (margin) tick("margin");
      } else tick("blocked");
      return;
    }
    const id = setTimeout(() => setShown((n) => n + 1), STEP_MS);
    return () => clearTimeout(id);
  }, [running, shown, result, algo, margin]);
  useEffect(() => { if (done.size >= 3) onDone?.(); }, [done.size >= 3]); // eslint-disable-line react-hooks/exhaustive-deps

  const tap = (c: Cell) => {
    if (running) return;
    if (tool === "wall") {
      if (same(c, grid.start) || same(c, grid.goal)) return;
      edit({ ...grid, walls: isWall(c) ? grid.walls.filter((w) => !same(w, c)) : [...grid.walls, c] });
    } else if (!isWall(c)) edit({ ...grid, [tool]: c });
  };
  const seen = new Set(result.explored.slice(0, shown).map((c) => `${c.x},${c.y}`));
  const onPath = new Set(ran && result.path ? result.path.map((c) => `${c.x},${c.y}`) : []);
  const reset = () => { setMi(0); edit(MAPS[0]); setAlgo("bfs"); setMargin(false); setTool("wall"); setDone(new Set()); };

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.map} value={mi} options={MAPS.map((_, i) => [i, [s.map1, s.map2, s.map3][i]] as const)} onChange={(i) => { setMi(i); edit(MAPS[i]); }} />
      <div className="lb-rob-wrap">
        <div className="lb-rob-stage">
          <svg className="lb-rob-grid" viewBox={`0 0 ${grid.w * CELL} ${grid.h * CELL}`} role="grid" aria-label={s.gridLabel}>
            {Array.from({ length: grid.h }, (_, y) => Array.from({ length: grid.w }, (_, x) => {
              const c = { x, y }, k = `${x},${y}`;
              const cls = isWall(c) ? "is-wall" : onPath.has(k) ? "is-path" : buffer.has(k) ? "is-buffer" : seen.has(k) ? "is-seen" : "";
              return <rect key={k} x={x * CELL} y={y * CELL} width={CELL} height={CELL} className={`lb-rob-cell ${cls}`} onClick={() => tap(c)}
                role="gridcell" aria-label={f(s.cellLabel, { x: num(x + 1), y: num(y + 1) })} />;
            }))}
            <text x={grid.start.x * CELL + CELL / 2} y={grid.start.y * CELL + CELL / 2 + 6} className="lb-rob-mark">S</text>
            <text x={grid.goal.x * CELL + CELL / 2} y={grid.goal.y * CELL + CELL / 2 + 6} className="lb-rob-mark">G</text>
          </svg>
          <p className="lb-note">{s.legend}</p>
        </div>
        <div className="lb-rob-side">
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
          <div className="lb-rob-missions" dir={lang === "ar" ? "rtl" : "ltr"}>
            <strong>{s.missions}</strong>
            <ol className="lb-rob-mlist">
              {MISSIONS.map((m) => (
                <li key={m} className={done.has(m) ? "lb-rob-m is-done" : "lb-rob-m"}>
                  <span className="lb-rob-mcheck" aria-hidden>{done.has(m) ? "✔" : "○"}</span>
                  <div className="lb-rob-mtext"><span className="lb-rob-mname">{s[`m_${m}`]}</span><span className="lb-note">{s[`m_${m}_d`]}</span></div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </LabShell>
  );
}
