import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Icon } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { Hint, Summary, Win, reducedMotion } from "../../kit/Challenge";
import { useS } from "../../kit/strings";
import type { LabProps } from "../../types";
import {
  BAKED, BOX_IOU_OK, BOX_ORDER, CLAIMS, DEVICE, FRAMES, OBJECTS, PROGRESS, QUESTIONS, TASKS, TRUTH, bananaSvg, boxOf, claimRaw, cmdText, compile,
  gripperSvg, hit, iou, pathLength, refuse, sceneSvg, simulate, trajectoryIssue,
  type Box, type ClaimId, type Cmd, type ObjId, type Progress, type Refusal, type TrajIssue, type YX,
} from "./model";
import { S } from "./strings";

const f = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
type Mode = "point" | "box" | "path" | "ask" | "progress" | "audit" | "controller";
const MODES: Mode[] = ["point", "box", "path", "ask", "progress", "audit", "controller"];
type Drill = "clean" | "interlock" | "bounds" | "estop";
const DRILLS: Drill[] = ["clean", "interlock", "bounds", "estop"];
const RUN_MS = 450;
const HOME: YX = [140, 140];

/** The picture: the drawn scene plus overlays, in ER's 0–1000 coordinates (x across, y down). */
function Scene({ frame, label, onTap, onDrag, noBanana, children }: {
  frame?: number; label: string; onTap?: (p: YX) => void; onDrag?: (a: YX, b: YX, end: boolean) => void; noBanana?: boolean; children?: React.ReactNode;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const start = useRef<YX | null>(null);
  const at = (e: React.PointerEvent): YX => {
    const r = ref.current!.getBoundingClientRect();
    const c = (v: number) => Math.max(0, Math.min(1000, Math.round(v * 1000)));
    return [c((e.clientY - r.top) / r.height), c((e.clientX - r.left) / r.width)];
  };
  const markup = useMemo(() => sceneSvg(frame === undefined ? undefined : FRAMES[frame], { noBanana }), [frame, noBanana]);
  return (
    <svg ref={ref} className={`lb-er-scene${onTap || onDrag ? " is-live" : ""}`} viewBox="0 0 1000 1000" role="img" aria-label={label}
      onPointerDown={(e) => { if (onDrag) { start.current = at(e); (e.target as Element).setPointerCapture?.(e.pointerId); } }}
      onPointerMove={(e) => { if (onDrag && start.current) onDrag(start.current, at(e), false); }}
      onPointerUp={(e) => { if (onDrag && start.current) { onDrag(start.current, at(e), true); start.current = null; } else onTap?.(at(e)); }}>
      <g dangerouslySetInnerHTML={{ __html: markup }} />
      {children}
    </svg>
  );
}
const BoxRect = ({ b, cls }: { b: Box; cls: string }) => <rect x={b[1]} y={b[0]} width={b[3] - b[1]} height={b[2] - b[0]} rx={6} className={cls} />;
const Dot = ({ p, cls }: { p: YX; cls: string }) => <circle cx={p[1]} cy={p[0]} r={16} className={cls} />;
const Line = ({ pts, cls }: { pts: YX[]; cls: string }) => <polyline points={pts.map(([y, x]) => `${x},${y}`).join(" ")} className={cls} />;
const Code = ({ text }: { text: string }) => <pre className="lb-er-json" dir="ltr" translate="no">{text}</pre>;
/** A ripple where the learner tapped: green on the right object, red elsewhere. */
const Ripple = ({ p, ok }: { p: YX; ok: boolean }) => <circle key={`${p[0]},${p[1]}`} cx={p[1]} cy={p[0]} r={20} className={`lb-er-ripple ${ok ? "is-ok" : "is-bad"}`} />;
/** A marker that rides along a checked path (skipped under reduced motion). */
function Rider({ pts }: { pts: YX[] }) {
  if (pts.length < 2 || reducedMotion()) return null;
  const d = `M${pts.map(([y, x]) => `${x} ${y}`).join(" L")}`;
  return <circle r={14} className="lb-er-rider"><animateMotion dur={`${Math.max(1.2, pathLength(pts) / 500)}s`} repeatCount="indefinite" path={d} /></circle>;
}

export default function ErScene({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang, num } = useI18n();
  const side = lang === "ar" ? "rtl" : "ltr";
  const name = (o: ObjId) => s[`obj_${o}`];
  const [mode, setMode] = useState<Mode>("point");
  const [done, setDone] = useState<Set<Mode>>(new Set());
  const [hints, setHints] = useState(0);
  const hinted = () => setHints((h) => h + 1);
  const tick = (m: Mode) => setDone((d) => (d.has(m) ? d : new Set(d).add(m)));
  useEffect(() => { if (done.size >= 3) onDone?.(); }, [done.size >= 3]); // eslint-disable-line react-hooks/exhaustive-deps

  // Point
  const [pi, setPi] = useState(0);
  const [pointed, setPointed] = useState<ObjId[]>([]);
  const [miss, setMiss] = useState<ObjId | "none" | null>(null);
  const [tap, setTap] = useState<{ p: YX; ok: boolean } | null>(null);
  const want = OBJECTS[pi % OBJECTS.length];
  const tapPoint = (p: YX) => {
    if (pointed.length >= OBJECTS.length) return;
    const h = hit(p);
    setTap({ p, ok: h === want });
    if (h === want) {
      const next = pointed.includes(want) ? pointed : [...pointed, want];
      setPointed(next); setMiss(null); setPi(pi + 1);
      if (next.length >= OBJECTS.length) tick("point");
    } else setMiss(h ?? "none");
  };
  // Box: one object at a time, from the big bowl to the thin banana.
  const [bi, setBi] = useState(0);
  const [drag, setDrag] = useState<Box | null>(null);
  const [boxed, setBoxed] = useState<Partial<Record<ObjId, { box: Box; iou: number }>>>({});
  const [boxTry, setBoxTry] = useState<number | null>(null);
  const boxTarget = BOX_ORDER[Math.min(bi, BOX_ORDER.length - 1)];
  const boxAll = BOX_ORDER.every((o) => boxed[o]);
  // Path: three tasks, basic to advanced.
  const [ti, setTi] = useState(0);
  const [paths, setPaths] = useState<YX[][]>(TASKS.map(() => []));
  const [issues, setIssues] = useState<({ issue: TrajIssue; touched?: ObjId } | "unchecked")[]>(TASKS.map(() => "unchecked"));
  const path = paths[ti], issue = issues[ti];
  const setPath = (fn: (p: YX[]) => YX[]) => { setPaths((ps) => ps.map((p, i) => (i === ti ? fn(p) : p))); setIssues((xs) => xs.map((x, i) => (i === ti ? "unchecked" : x))); };
  const solved = (i: number) => { const x = issues[i]; return x !== "unchecked" && x.issue === null; };
  // Ask
  const [answers, setAnswers] = useState<Partial<Record<string, ObjId>>>({});
  // Progress
  const [fi, setFi] = useState(0);
  const [labels, setLabels] = useState<Partial<Record<number, Progress>>>({});
  // Check the model
  const [flagged, setFlagged] = useState<ClaimId[]>([]);
  // Controller
  const plan = solved(0) ? paths[0] : BAKED.trajectory.points;
  const [extra, setExtra] = useState(false);
  const cmds = useMemo<Cmd[]>(() => [...compile(plan), ...(extra ? [{ op: "write", what: "move", to: [150, 500] } as Cmd] : [])], [plan, extra]);
  const [person, setPerson] = useState(false);
  const [estop, setEstop] = useState(false);
  const [log, setLog] = useState<{ text: string; refused: Refusal }[]>([]);
  const [ci, setCi] = useState(0);
  const [running, setRunning] = useState(false);
  const [drills, setDrills] = useState<Set<Drill>>(new Set());
  const drill = (d: Drill) => setDrills((x) => (x.has(d) ? x : new Set(x).add(d)));
  const sim = useMemo(() => simulate(cmds.slice(0, ci)), [cmds, ci]);
  useEffect(() => {
    if (!running) return;
    if (ci >= cmds.length) { setRunning(false); if (log.length && log.every((l) => !l.refused) && !extra) drill("clean"); return; }
    const id = setTimeout(() => {
      const c = cmds[ci], why = refuse(c, { person, estop });
      setLog((l) => [...l, { text: cmdText(c), refused: why }]);
      if (why) { setRunning(false); if (why === "interlock" || why === "bounds") drill(why); return; }
      setCi(ci + 1);
    }, reducedMotion() ? 0 : RUN_MS);
    return () => clearTimeout(id);
  }, [running, ci, cmds, person, estop]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (DRILLS.every((d) => drills.has(d))) tick("controller"); }, [drills]); // eslint-disable-line react-hooks/exhaustive-deps
  const runPlan = () => { setLog([]); setCi(0); setRunning(true); };

  const reset = () => {
    setMode("point"); setDone(new Set()); setHints(0); setPi(0); setPointed([]); setMiss(null); setTap(null);
    setBi(0); setDrag(null); setBoxed({}); setBoxTry(null);
    setTi(0); setPaths(TASKS.map(() => [])); setIssues(TASKS.map(() => "unchecked"));
    setAnswers({}); setFi(0); setLabels({}); setFlagged([]);
    setExtra(false); setPerson(false); setEstop(false); setLog([]); setCi(0); setRunning(false); setDrills(new Set());
  };
  const modeLabel = (m: Mode) => `${done.has(m) ? "✓ " : ""}${s[`mode_${m}`]}`;
  const pts = BAKED.points.items, bx = BAKED.boxes.items;
  const task = TASKS[ti];
  const pathIssueText = (x: { issue: TrajIssue; touched?: ObjId }) => ti === 0
    ? s[`path_${x.issue as "short" | "start" | "end" | "collide"}`]
    : x.issue === "start" ? f(s.path_startObj, { obj: name(task.pick) }) : x.issue === "end" ? f(s.path_endObj, { obj: name(task.place) })
    : x.issue === "collide" ? f(s.path_collideObj, { obj: name(x.touched!) }) : s.path_short;
  const allDone = MODES.every((m) => done.has(m));

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <section className="lb-er-note" role="note" aria-label={s.disclaimerHead}>
        <Icon name="warning" size={18} /><div><strong>{s.disclaimerHead}</strong> <span>{s.disclaimer}</span></div>
      </section>
      <div className="lb-lv-head"><span className="lb-note">{f(s.progressOf, { n: num(done.size), total: num(MODES.length) })}</span></div>
      <div className="lb-lv-bar" aria-hidden><span style={{ inlineSize: `${(100 * done.size) / MODES.length}%` }} /></div>
      <Segmented label={s.missions} value={mode} options={MODES.map((m) => [m, modeLabel(m)] as const)} onChange={setMode} />
      {allDone && <Summary title={s.summaryHead} body={s.summaryBody} stats={[f(s.summaryHints, { n: num(hints) })]} />}
      <div className="lb-rob-wrap">
        <div className="lb-rob-stage">
          {mode === "point" && (
            <Scene label={s.sceneLabel} onTap={tapPoint}>
              {pts.filter((p) => pointed.includes(p.label as ObjId)).map((p) => <Dot key={p.label} p={p.point} cls="lb-er-model" />)}
              {tap && <Ripple p={tap.p} ok={tap.ok} />}
            </Scene>
          )}
          {mode === "box" && (
            <Scene label={s.sceneLabel} onDrag={boxAll ? undefined : (a, b, end) => {
              const q = boxOf(a, b); setDrag(q);
              if (end) {
                const v = iou(q, TRUTH[boxTarget]); setBoxTry(v);
                if (v >= BOX_IOU_OK) { const next = { ...boxed, [boxTarget]: { box: q, iou: v } }; setBoxed(next); setDrag(null); if (BOX_ORDER.every((o) => next[o])) tick("box"); }
              }
            }}>
              {BOX_ORDER.filter((o) => boxed[o]).map((o) => <BoxRect key={`m-${o}`} b={boxed[o]!.box} cls="lb-er-done" />)}
              {BOX_ORDER.filter((o) => boxed[o]).map((o) => <BoxRect key={`b-${o}`} b={bx.find((x) => x.label === o)!.box_2d} cls="lb-er-model" />)}
              {drag && <BoxRect b={drag} cls="lb-er-mine" />}
            </Scene>
          )}
          {mode === "path" && (
            <Scene label={s.sceneLabel} onTap={(p) => setPath((x) => [...x, p])}>
              {issue !== "unchecked" && issue.issue === "collide" && issue.touched && <BoxRect b={TRUTH[issue.touched]} cls="lb-er-danger" />}
              {path.length > 0 && <Line pts={path} cls={`lb-er-mine-line${solved(ti) ? " is-ok" : ""}`} />}
              {path.map((p, i) => <Dot key={i} p={p} cls={i === 0 ? "lb-er-mine is-first" : "lb-er-mine"} />)}
              {ti === 0 && solved(0) && <Line pts={BAKED.trajectory.points} cls="lb-er-model-line" />}
              {solved(ti) && <Rider pts={path} />}
            </Scene>
          )}
          {mode === "ask" && <Scene label={s.sceneLabel} />}
          {mode === "progress" && <Scene label={f(s.frameLabel, { n: String(fi + 1) })} frame={fi} />}
          {mode === "audit" && <Scene label={s.sceneLabel}>
            <Dot p={pts.find((p) => p.label === "cup")!.point} cls="lb-er-model" />
            <BoxRect b={bx.find((x) => x.label === "bowl")!.box_2d} cls="lb-er-model" />
            <Line pts={BAKED.trajectory.points} cls="lb-er-model-line" />
          </Scene>}
          {mode === "controller" && (
            <Scene label={s.sceneLabel} noBanana>
              <Line pts={plan} cls="lb-er-model-line" />
              <g className="lb-er-move" style={{ transform: `translate(${sim.banana[1]}px, ${sim.banana[0]}px)` }} dangerouslySetInnerHTML={{ __html: bananaSvg(0, 0) }} />
              <g className="lb-er-move" style={{ transform: `translate(${(ci ? sim.arm : HOME)[1]}px, ${(ci ? sim.arm : HOME)[0]}px)` }} dangerouslySetInnerHTML={{ __html: gripperSvg(sim.closed) }} />
              {estop && <rect x={0} y={0} width={1000} height={1000} className="lb-er-stopped" />}
            </Scene>
          )}
          <p className="lb-note">{s.coords}</p>
        </div>

        <div className="lb-rob-side" dir={side}>
          {mode === "point" && <>
            <p className="lb-rob-status" role="status">{pointed.length >= OBJECTS.length ? s.pointDone : f(s.pointAsk, { obj: name(want) })}</p>
            <ol className="lb-er-chips">{OBJECTS.map((o) => <li key={o} className={pointed.includes(o) ? "is-on" : o === want && pointed.length < OBJECTS.length ? "is-now" : ""}>{name(o)}</li>)}</ol>
            {miss && <p className="lb-rob-bad">{miss === "none" ? s.pointMissNone : f(s.pointMiss, { obj: name(miss) })}</p>}
            {done.has("point") && <Win title={s.win}>{s.pointExplain}</Win>}
            {pointed.length > 0 && <><p className="lb-note">{s.modelSays}</p><Code text={JSON.stringify(pts.filter((p) => pointed.includes(p.label as ObjId)).map((p) => ({ point: p.point, label: p.label })))} /></>}
            {!done.has("point") && <p className="lb-note">{s.pointExplain}</p>}
            <Hint show={s.hint} hide={s.hideHint} text={s.hint_point} onOpen={hinted} />
          </>}
          {mode === "box" && <>
            <p className="lb-rob-status" role="status">{boxAll ? s.boxAllDone : <>{f(s.boxStep, { n: num(bi + 1), total: num(BOX_ORDER.length) })}: {f(s.boxAsk, { obj: name(boxTarget) })}</>}</p>
            <ol className="lb-er-chips">{BOX_ORDER.map((o, i) => <li key={o} className={boxed[o] ? "is-on" : i === bi ? "is-now" : ""}>{name(o)}{boxed[o] ? ` ${num(Math.round(boxed[o]!.iou * 100))}%` : ""}</li>)}</ol>
            {boxTry !== null && !boxed[boxTarget] && <p className="lb-rob-bad">{f(s.boxBad, { iou: String(Math.round(boxTry * 100)) })}</p>}
            {boxed[boxTarget] && !boxAll && <>
              <p className="lb-rob-good">{f(s.boxGood, { iou: String(Math.round(boxed[boxTarget]!.iou * 100)) })}</p>
              <Button size="sm" icon="next" onClick={() => { setBi(bi + 1); setBoxTry(null); }}>{s.boxNext}</Button>
            </>}
            {boxAll && <Win title={s.win}>{s.boxExplain}</Win>}
            {drag && <Code text={JSON.stringify({ box_2d: drag, label: boxTarget })} />}
            {boxed[boxTarget] && <><p className="lb-note">{s.modelSays}</p><Code text={JSON.stringify(bx.find((x) => x.label === boxTarget))} /></>}
            {!boxAll && <p className="lb-note">{s.boxExplain}</p>}
            <Hint show={s.hint} hide={s.hideHint} text={s.hint_box} onOpen={hinted} />
          </>}
          {mode === "path" && <>
            <Segmented label={s.taskLabel} value={ti} options={TASKS.map((_, i) => [i, `${solved(i) ? "✓ " : ""}${num(i + 1)}`] as const)} onChange={setTi} />
            <p className="lb-rob-status" role="status">{[s.pathAsk, s.pathAsk2, s.pathAsk3][ti]}</p>
            <div className="lb-row">
              <Button size="sm" onClick={() => {
                const r = trajectoryIssue(path, task); const next = issues.map((x, i) => (i === ti ? r : x)); setIssues(next);
                if (next.every((x) => x !== "unchecked" && x.issue === null)) tick("path");
              }} disabled={!path.length}>{s.check}</Button>
              <Button size="sm" variant="secondary" icon="undo" onClick={() => setPath((x) => x.slice(0, -1))} disabled={!path.length}>{s.undo}</Button>
              <Button size="sm" variant="ghost" onClick={() => setPath(() => [])} disabled={!path.length}>{s.clear}</Button>
            </div>
            {issue !== "unchecked" && (issue.issue === null
              ? <p className="lb-rob-good">{[s.pathGood, s.pathGood2, s.pathGood3][ti]} {f(s.pathLen, { n: num(Math.round(pathLength(path))) })}</p>
              : <p className="lb-rob-bad">{pathIssueText(issue)}</p>)}
            {done.has("path") && <Win title={s.win}>{s.pathAllDone}</Win>}
            {solved(ti) && ti < TASKS.length - 1 && !solved(ti + 1) && <Button size="sm" icon="next" onClick={() => setTi(ti + 1)}>{s.nextTask}</Button>}
            {path.length > 0 && <Code text={JSON.stringify({ trajectory: path })} />}
            {ti === 0 && solved(0) && <><p className="lb-note">{s.modelSays} {f(s.pathLen, { n: num(Math.round(pathLength(BAKED.trajectory.points))) })}</p><Code text={BAKED.trajectory.raw} /></>}
            <Hint show={s.hint} hide={s.hideHint} text={s.hint_path} onOpen={hinted} />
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
            {done.has("ask") && <Win title={s.win}>{s.askDone}</Win>}
            <Hint show={s.hint} hide={s.hideHint} text={s.hint_ask} onOpen={hinted} />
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
            {labels[fi] === FRAMES[fi].truth && fi < FRAMES.length - 1 && <Button size="sm" icon="next" onClick={() => setFi(fi + 1)}>{s.nextFrame}</Button>}
            {done.has("progress") && <Win title={s.win}>{s.progressDone}</Win>}
            <Hint show={s.hint} hide={s.hideHint} text={s.hint_progress} onOpen={hinted} />
          </>}
          {mode === "audit" && <>
            <p className="lb-rob-status" role="status">{s.auditAsk}</p>
            <ol className="lb-er-claims">
              {CLAIMS.map((c) => {
                const on = flagged.includes(c.id);
                return (
                  <li key={c.id} className={`lb-er-claim${on ? (c.flawed ? " is-found" : " is-fine") : ""}`}>
                    <strong>{s[`claim_${c.id}`]}</strong>
                    <q dir="ltr" translate="no">{claimRaw(c.id)}</q>
                    {on ? <p className={c.flawed ? "lb-rob-good" : "lb-note"}>{s[`why_${c.id}`]}</p>
                      : !done.has("audit") && <Button size="sm" variant="secondary" icon="warning" onClick={() => { setFlagged((x) => [...x, c.id]); if (c.flawed) tick("audit"); }}>{s.flag}</Button>}
                  </li>
                );
              })}
            </ol>
            {done.has("audit") && <Win title={s.win}>{s.auditDone}</Win>}
            <Hint show={s.hint} hide={s.hideHint} text={s.hint_audit} onOpen={hinted} />
          </>}
          {mode === "controller" && <>
            <p className="lb-er-sim"><strong>{s.simHead}</strong> {s.simBody}</p>
            <p className="lb-note">{s.device}</p>
            <Code text={JSON.stringify(DEVICE, null, 1)} />
            <p className="lb-note">{solved(0) ? s.planMine : s.planModel}</p>
            <label className="lb-row"><input type="checkbox" checked={person} onChange={(e) => setPerson(e.target.checked)} /> <span>{s.person}</span></label>
            <label className="lb-row"><input type="checkbox" checked={extra} onChange={(e) => setExtra(e.target.checked)} /> <span>{s.extra}</span></label>
            <div className="lb-row">
              <Button size="sm" icon="play" disabled={running} onClick={runPlan}>{s.send}</Button>
              <Button size="sm" variant="secondary" icon="warning" onClick={() => { setEstop(true); setRunning(false); drill("estop"); setLog((l) => [...l, { text: "estop", refused: "estop" }]); }}>{s.estop}</Button>
              {estop && <Button size="sm" variant="ghost" onClick={() => setEstop(false)}>{s.release}</Button>}
            </div>
            {sim.carrying && <p className="lb-note">{s.carrying}</p>}
            <ol className="lb-er-log" dir="ltr">
              {log.map((l, i) => <li key={i} className={l.refused ? "lb-er-logline is-bad" : "lb-er-logline is-ok"}>{l.text === "estop" ? "E-STOP" : l.text} {l.refused ? `✗ ${l.refused}` : "✓"}</li>)}
            </ol>
            {log.some((l) => l.refused) && <p className="lb-rob-bad">{s[`refused_${log.find((l) => l.refused)!.refused!}`]}</p>}
            {!running && log.length > 0 && ci >= cmds.length && <p className="lb-rob-good">{s.planDone}</p>}
            <div className="lb-er-drills">
              <strong>{s.drills}</strong>
              <ul>{DRILLS.map((d) => <li key={d} className={drills.has(d) ? "is-on" : ""}><span aria-hidden>{drills.has(d) ? "✔" : "○"}</span> {s[`drill_${d}`]}</li>)}</ul>
            </div>
            {done.has("controller") && <Win title={s.win}>{s.controllerDone}</Win>}
            <Hint show={s.hint} hide={s.hideHint} text={s.hint_controller} onOpen={hinted} />
          </>}
        </div>
      </div>
    </LabShell>
  );
}
