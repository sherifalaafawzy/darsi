import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Icon } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS } from "../../kit/strings";
import type { LabProps } from "../../types";
import {
  BAKED, BOX_IOU_OK, DEVICE, FRAMES, OBJECTS, PROGRESS, QUESTIONS, TRUTH, boxOf, checkTrajectory, cmdText, compile, hit, iou, refuse, sceneSvg,
  type Box, type Cmd, type ObjId, type Progress, type Refusal, type YX,
} from "./model";
import { S } from "./strings";

const f = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
type Mode = "point" | "box" | "path" | "ask" | "progress" | "controller";
const MODES: Mode[] = ["point", "box", "path", "ask", "progress", "controller"];
const BOX_TARGET: ObjId = "bowl";
const RUN_MS = 450;

/** The picture: the drawn scene plus overlays, in ER's 0–1000 coordinates (x across, y down). */
function Scene({ frame, label, onTap, onDrag, children }: {
  frame?: number; label: string; onTap?: (p: YX) => void; onDrag?: (a: YX, b: YX, end: boolean) => void; children?: React.ReactNode;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const start = useRef<YX | null>(null);
  const at = (e: React.PointerEvent): YX => {
    const r = ref.current!.getBoundingClientRect();
    return [Math.round(((e.clientY - r.top) / r.height) * 1000), Math.round(((e.clientX - r.left) / r.width) * 1000)];
  };
  const markup = useMemo(() => sceneSvg(frame === undefined ? undefined : FRAMES[frame]), [frame]);
  return (
    <svg ref={ref} className="lb-er-scene" viewBox="0 0 1000 1000" role="img" aria-label={label}
      onPointerDown={(e) => { if (onDrag) { start.current = at(e); (e.target as Element).setPointerCapture?.(e.pointerId); } }}
      onPointerMove={(e) => { if (onDrag && start.current) onDrag(start.current, at(e), false); }}
      onPointerUp={(e) => { if (onDrag && start.current) { onDrag(start.current, at(e), true); start.current = null; } else onTap?.(at(e)); }}>
      <g dangerouslySetInnerHTML={{ __html: markup }} />
      {children}
    </svg>
  );
}
const BoxRect = ({ b, cls }: { b: Box; cls: string }) => <rect x={b[1]} y={b[0]} width={b[3] - b[1]} height={b[2] - b[0]} className={cls} />;
const Dot = ({ p, cls }: { p: YX; cls: string }) => <circle cx={p[1]} cy={p[0]} r={16} className={cls} />;
const Line = ({ pts, cls }: { pts: YX[]; cls: string }) => <polyline points={pts.map(([y, x]) => `${x},${y}`).join(" ")} className={cls} />;
const Code = ({ text }: { text: string }) => <pre className="lb-er-json" dir="ltr" translate="no">{text}</pre>;

export default function ErScene({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const name = (o: ObjId) => s[`obj_${o}`];
  const [mode, setMode] = useState<Mode>("point");
  const [done, setDone] = useState<Set<Mode>>(new Set());
  const tick = (m: Mode) => setDone((d) => (d.has(m) ? d : new Set(d).add(m)));
  useEffect(() => { if (done.size >= 3) onDone?.(); }, [done.size >= 3]); // eslint-disable-line react-hooks/exhaustive-deps

  // Point
  const [pi, setPi] = useState(0);
  const [pointed, setPointed] = useState<ObjId[]>([]);
  const [miss, setMiss] = useState<ObjId | "none" | null>(null);
  const want = OBJECTS[pi % OBJECTS.length];
  const tapPoint = (p: YX) => {
    const h = hit(p);
    if (h === want) {
      const next = pointed.includes(want) ? pointed : [...pointed, want];
      setPointed(next); setMiss(null); setPi(pi + 1);
      if (next.length >= OBJECTS.length) tick("point");
    } else setMiss(h ?? "none");
  };
  // Box
  const [drag, setDrag] = useState<Box | null>(null);
  const [boxDone, setBoxDone] = useState<number | null>(null);
  // Path
  const [path, setPath] = useState<YX[]>([]);
  const [pathIssue, setPathIssue] = useState<ReturnType<typeof checkTrajectory> | "unchecked">("unchecked");
  // Ask
  const [answers, setAnswers] = useState<Partial<Record<string, ObjId>>>({});
  // Progress
  const [fi, setFi] = useState(0);
  const [labels, setLabels] = useState<Partial<Record<number, Progress>>>({});
  // Controller
  const plan = pathIssue === null ? path : BAKED.trajectory.points;
  const [extra, setExtra] = useState(false);
  const cmds = useMemo<Cmd[]>(() => [...compile(plan), ...(extra ? [{ op: "write", what: "move", to: [150, 500] } as Cmd] : [])], [plan, extra]);
  const [person, setPerson] = useState(false);
  const [estop, setEstop] = useState(false);
  const [log, setLog] = useState<{ text: string; refused: Refusal }[]>([]);
  const [ci, setCi] = useState(0);
  const [running, setRunning] = useState(false);
  const [arm, setArm] = useState<YX>([140, 140]);
  useEffect(() => {
    if (!running) return;
    if (ci >= cmds.length) { setRunning(false); if (log.length && log.every((l) => !l.refused) && !extra) tick("controller"); return; }
    const id = setTimeout(() => {
      const c = cmds[ci], why = refuse(c, { person, estop });
      setLog((l) => [...l, { text: cmdText(c), refused: why }]);
      if (why) { setRunning(false); return; }
      if (c.op === "write" && c.what === "move") setArm(c.to);
      setCi(ci + 1);
    }, (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches) ? 0 : RUN_MS);
    return () => clearTimeout(id);
  }, [running, ci, cmds, person, estop]); // eslint-disable-line react-hooks/exhaustive-deps
  const runPlan = () => { setLog([]); setCi(0); setArm([140, 140]); setRunning(true); };

  const reset = () => {
    setMode("point"); setDone(new Set()); setPi(0); setPointed([]); setMiss(null); setDrag(null); setBoxDone(null); setPath([]); setPathIssue("unchecked");
    setAnswers({}); setFi(0); setLabels({}); setExtra(false); setPerson(false); setEstop(false); setLog([]); setCi(0); setRunning(false); setArm([140, 140]);
  };
  const modeLabel = (m: Mode) => `${done.has(m) ? "✓ " : ""}${s[`mode_${m}`]}`;
  const pts = BAKED.points.items, bx = BAKED.boxes.items;

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <section className="lb-er-note" role="note" aria-label={s.disclaimerHead}>
        <Icon name="warning" size={18} /><div><strong>{s.disclaimerHead}</strong> <span>{s.disclaimer}</span></div>
      </section>
      <Segmented label={s.missions} value={mode} options={MODES.map((m) => [m, modeLabel(m)] as const)} onChange={setMode} />
      <div className="lb-rob-wrap">
        <div className="lb-rob-stage">
          {mode === "point" && (
            <Scene label={s.sceneLabel} onTap={tapPoint}>
              {pts.filter((p) => pointed.includes(p.label as ObjId)).map((p) => <Dot key={p.label} p={p.point} cls="lb-er-model" />)}
            </Scene>
          )}
          {mode === "box" && (
            <Scene label={s.sceneLabel} onDrag={(a, b, end) => { const q = boxOf(a, b); setDrag(q); if (end) { const v = iou(q, TRUTH[BOX_TARGET]); setBoxDone(v); if (v >= BOX_IOU_OK) tick("box"); } }}>
              {drag && <BoxRect b={drag} cls="lb-er-mine" />}
              {boxDone !== null && boxDone >= BOX_IOU_OK && bx.map((b) => <BoxRect key={b.label} b={b.box_2d} cls="lb-er-model" />)}
            </Scene>
          )}
          {mode === "path" && (
            <Scene label={s.sceneLabel} onTap={(p) => { setPath((x) => [...x, p]); setPathIssue("unchecked"); }}>
              {path.length > 0 && <Line pts={path} cls="lb-er-mine-line" />}
              {path.map((p, i) => <Dot key={i} p={p} cls="lb-er-mine" />)}
              {pathIssue === null && <Line pts={BAKED.trajectory.points} cls="lb-er-model-line" />}
            </Scene>
          )}
          {mode === "ask" && <Scene label={s.sceneLabel} />}
          {mode === "progress" && <Scene label={f(s.frameLabel, { n: String(fi + 1) })} frame={fi} />}
          {mode === "controller" && (
            <Scene label={s.sceneLabel}>
              <Line pts={plan} cls="lb-er-model-line" />
              <circle cx={arm[1]} cy={arm[0]} r={24} className="lb-er-arm" />
            </Scene>
          )}
          <p className="lb-note">{s.coords}</p>
        </div>

        <div className="lb-rob-side" dir={lang === "ar" ? "rtl" : "ltr"}>
          {mode === "point" && <>
            <p className="lb-rob-status" role="status">{pointed.length >= OBJECTS.length ? s.pointDone : f(s.pointAsk, { obj: name(want) })}</p>
            {miss && <p className="lb-rob-bad">{miss === "none" ? s.pointMissNone : f(s.pointMiss, { obj: name(miss) })}</p>}
            {pointed.length > 0 && <><p className="lb-note">{s.modelSays}</p><Code text={JSON.stringify(pts.filter((p) => pointed.includes(p.label as ObjId)).map((p) => ({ point: p.point, label: p.label })))} /></>}
            <p className="lb-note">{s.pointExplain}</p>
          </>}
          {mode === "box" && <>
            <p className="lb-rob-status" role="status">{f(s.boxAsk, { obj: name(BOX_TARGET) })}</p>
            {boxDone !== null && <p className={boxDone >= BOX_IOU_OK ? "lb-rob-good" : "lb-rob-bad"}>{f(boxDone >= BOX_IOU_OK ? s.boxGood : s.boxBad, { iou: String(Math.round(boxDone * 100)) })}</p>}
            {drag && <Code text={JSON.stringify({ box_2d: drag, label: BOX_TARGET })} />}
            {boxDone !== null && boxDone >= BOX_IOU_OK && <><p className="lb-note">{s.modelSays}</p><Code text={BAKED.boxes.raw} /></>}
            <p className="lb-note">{s.boxExplain}</p>
          </>}
          {mode === "path" && <>
            <p className="lb-rob-status" role="status">{s.pathAsk}</p>
            <div className="lb-row">
              <Button size="sm" onClick={() => { const r = checkTrajectory(path); setPathIssue(r); if (r === null) tick("path"); }} disabled={!path.length}>{s.check}</Button>
              <Button size="sm" variant="secondary" icon="undo" onClick={() => { setPath((x) => x.slice(0, -1)); setPathIssue("unchecked"); }} disabled={!path.length}>{s.undo}</Button>
              <Button size="sm" variant="ghost" onClick={() => { setPath([]); setPathIssue("unchecked"); }} disabled={!path.length}>{s.clear}</Button>
            </div>
            {pathIssue !== "unchecked" && <p className={pathIssue === null ? "lb-rob-good" : "lb-rob-bad"}>{pathIssue === null ? s.pathGood : s[`path_${pathIssue}`]}</p>}
            {path.length > 0 && <Code text={JSON.stringify({ trajectory: path })} />}
            {pathIssue === null && <><p className="lb-note">{s.modelSays}</p><Code text={BAKED.trajectory.raw} /></>}
          </>}
          {mode === "ask" && <>
            {QUESTIONS.map((q) => {
              const a = answers[q.id];
              return (
                <div key={q.id} className="lb-er-q">
                  <strong>{s[`q_${q.id}`]}</strong>
                  <div className="lb-row">{OBJECTS.map((o) => (
                    <Button key={o} size="sm" variant={a === o ? "primary" : "secondary"} onClick={() => {
                      const next = { ...answers, [q.id]: o }; setAnswers(next);
                      if (QUESTIONS.every((x) => next[x.id] === x.answer)) tick("ask");
                    }}>{name(o)}</Button>
                  ))}</div>
                  {a && <p className={a === q.answer ? "lb-rob-good" : "lb-rob-bad"}>{a === q.answer ? s.right : s.notQuite} {s.modelSays} <q dir="ltr">{BAKED.qa[q.id].raw}</q></p>}
                </div>
              );
            })}
          </>}
          {mode === "progress" && <>
            <Segmented label={s.frame} value={fi} options={FRAMES.map((_, i) => [i, `${labels[i] === FRAMES[i].truth ? "✓ " : ""}${i + 1}`] as const)} onChange={setFi} />
            <p className="lb-rob-status">{s.progressAsk}</p>
            <div className="lb-row">{PROGRESS.map((p) => (
              <Button key={p} size="sm" variant={labels[fi] === p ? "primary" : "secondary"} onClick={() => {
                const next = { ...labels, [fi]: p }; setLabels(next);
                if (FRAMES.every((fr, i) => next[i] === fr.truth)) tick("progress");
              }}>{s[`p_${p}`]}</Button>
            ))}</div>
            {labels[fi] && <p className={labels[fi] === FRAMES[fi].truth ? "lb-rob-good" : "lb-rob-bad"}>{labels[fi] === FRAMES[fi].truth ? s.right : s.notQuite} {s.modelSays} <q dir="ltr">{BAKED.progress[fi].raw}</q></p>}
          </>}
          {mode === "controller" && <>
            <p className="lb-er-sim"><strong>{s.simHead}</strong> {s.simBody}</p>
            <p className="lb-note">{s.device}</p>
            <Code text={JSON.stringify(DEVICE, null, 1)} />
            <p className="lb-note">{pathIssue === null ? s.planMine : s.planModel}</p>
            <label className="lb-row"><input type="checkbox" checked={person} onChange={(e) => setPerson(e.target.checked)} /> <span>{s.person}</span></label>
            <label className="lb-row"><input type="checkbox" checked={extra} onChange={(e) => setExtra(e.target.checked)} /> <span>{s.extra}</span></label>
            <div className="lb-row">
              <Button size="sm" icon="play" disabled={running} onClick={runPlan}>{s.send}</Button>
              <Button size="sm" variant="secondary" icon="warning" onClick={() => { setEstop(true); setRunning(false); setLog((l) => [...l, { text: "estop", refused: "estop" }]); }}>{s.estop}</Button>
              {estop && <Button size="sm" variant="ghost" onClick={() => setEstop(false)}>{s.release}</Button>}
            </div>
            <ol className="lb-er-log" dir="ltr">
              {log.map((l, i) => <li key={i} className={l.refused ? "lb-er-logline is-bad" : "lb-er-logline is-ok"}>{l.text === "estop" ? "E-STOP" : l.text} {l.refused ? `✗ ${l.refused}` : "✓"}</li>)}
            </ol>
            {log.some((l) => l.refused) && <p className="lb-rob-bad">{s[`refused_${log.find((l) => l.refused)!.refused!}`]}</p>}
            {!running && log.length > 0 && ci >= cmds.length && <p className="lb-rob-good">{s.planDone}</p>}
          </>}
        </div>
      </div>
    </LabShell>
  );
}
