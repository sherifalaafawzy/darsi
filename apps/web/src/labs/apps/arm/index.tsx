import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Slider } from "../../kit/controls";
import { Hint, LevelList, Summary, Win, reducedMotion } from "../../kit/Challenge";
import { BANANA_DEFS, bananaSvg } from "../../kit/banana";
import { useS } from "../../kit/strings";
import type { LabProps } from "../../types";
import {
  BANANA_START, BOWL, BOWL_DROP, DROP_TOL, L1, L2, OBSTACLE, OBSTACLE_TARGET, R_MAX, R_MIN, REACH_TOL, TARGETS, clash, dist, forward, inverse, norm, reach,
  reached, release, tryGrip, type Pose, type Pt,
} from "./model";
import { S } from "./strings";

/** Fills "{name}" slots in a string. */
const f = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
type Mission = "reach" | "ik" | "far" | "near" | "obstacle" | "pick";
const MISSIONS: Mission[] = ["reach", "ik", "far", "near", "obstacle", "pick"];
// The drawing: centimetres, y up (the SVG's y is flipped), the shoulder at (0, 0) on the table's top.
const VIEW = { x: -22, y: -22, w: 44, h: 28 };
const sy = (y: number) => -y;
const P = (p: Pt) => `${p.x} ${sy(p.y)}`;
const START: Pose = { shoulder: 60, elbow: -40 };
const TWEEN_MS = 600;
const BANANA_SCALE = 0.017; // the shared banana is ~210 units long: about 3.5 cm here

/** A link drawn as a shaded bar: dark outline, coloured body and a thin highlight along one side. */
function Link({ a, b, w, cls, bad }: { a: Pt; b: Pt; w: number; cls: string; bad: boolean }) {
  const len = Math.max(1e-6, dist(a, b)), nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len, o = w * 0.22;
  return <g className={`lb-arm-link ${cls}${bad ? " is-bad" : ""}`}>
    <line x1={a.x} y1={sy(a.y)} x2={b.x} y2={sy(b.y)} className="lb-arm-out" strokeWidth={w + 0.3} />
    <line x1={a.x} y1={sy(a.y)} x2={b.x} y2={sy(b.y)} className="lb-arm-body" strokeWidth={w} />
    <line x1={a.x + nx * o} y1={sy(a.y + ny * o)} x2={b.x + nx * o} y2={sy(b.y + ny * o)} className="lb-arm-shine" strokeWidth={w * 0.18} />
  </g>;
}
/** A joint: a bearing with a ring and a bright cap. */
const Joint = ({ p, r }: { p: Pt; r: number }) => <g className="lb-arm-joint">
  <circle cx={p.x} cy={sy(p.y)} r={r} className="lb-arm-joint-ring" />
  <circle cx={p.x} cy={sy(p.y)} r={r * 0.55} className="lb-arm-joint-cap" />
  <circle cx={p.x - r * 0.2} cy={sy(p.y) - r * 0.2} r={r * 0.18} className="lb-arm-joint-glint" />
</g>;
/** The two-finger gripper at the hand, turned along the forearm; the fingers close when it holds something. */
function Gripper({ hand, angle, closed }: { hand: Pt; angle: number; closed: boolean }) {
  const g = closed ? 0.55 : 1.0;
  return <g transform={`translate(${hand.x} ${sy(hand.y)}) rotate(${-angle})`} className="lb-arm-grip">
    <rect x={-1.3} y={-1.25} width={0.7} height={2.5} rx={0.2} className="lb-arm-palm" />
    <rect x={-0.7} y={-g - 0.22} width={1.7} height={0.44} rx={0.2} className="lb-arm-finger" />
    <rect x={-0.7} y={g - 0.22} width={1.7} height={0.44} rx={0.2} className="lb-arm-finger" />
  </g>;
}
/** A target: rings that pulse until reached, then a green check. */
const Target = ({ p, hit }: { p: Pt; hit?: boolean }) => <g className={`lb-arm-target${hit ? " is-hit" : ""}`}>
  <circle cx={p.x} cy={sy(p.y)} r={1.4} className="lb-arm-target-pulse" />
  <circle cx={p.x} cy={sy(p.y)} r={0.95} className="lb-arm-target-outer" />
  <circle cx={p.x} cy={sy(p.y)} r={0.45} className="lb-arm-target-inner" />
</g>;

export default function Arm({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { num, lang } = useI18n();
  const n1 = (v: number) => num(Math.round(v * 10) / 10, { maximumFractionDigits: 1 });
  const [pose, setPose] = useState<Pose>(START);
  const [level, setLevel] = useState<Mission>("reach");
  const [ti, setTi] = useState(0); // the reach mission's target
  const [chosen, setChosen] = useState<Pt | null>(null);
  const [tried, setTried] = useState<Set<boolean>>(new Set()); // elbow up / down answers used
  const [showWs, setShowWs] = useState(false);
  const [px, setPx] = useState("10"), [py, setPy] = useState("10");
  const [done, setDone] = useState<Set<Mission>>(new Set());
  const [hints, setHints] = useState(0);
  const [trail, setTrail] = useState<Pt[]>([]);
  // Pick and place
  const [banana, setBanana] = useState<Pt>(BANANA_START);
  const [held, setHeld] = useState(false);
  const [pickMsg, setPickMsg] = useState<"nothing" | "clash" | "dropped" | null>(null);
  const tick = (m: Mission) => setDone((d) => (d.has(m) ? d : new Set(d).add(m)));
  const boxes = level === "obstacle" ? [OBSTACLE] : [];
  const fk = forward(pose);
  const hit = clash(pose, boxes);
  const answers = useMemo(() => (chosen ? inverse(chosen) : []), [chosen]);
  const where = chosen ? reach(chosen) : null;
  const angle = pose.shoulder + pose.elbow;
  const palm = { x: fk.hand.x - Math.cos((angle * Math.PI) / 180) * 1.0, y: fk.hand.y - Math.sin((angle * Math.PI) / 180) * 1.0 };

  // Smoothly turn the joints to a new pose (straight there under reduced motion).
  const anim = useRef<number | null>(null);
  const animateTo = (to: Pose) => {
    if (anim.current !== null) cancelAnimationFrame(anim.current);
    if (reducedMotion() || typeof requestAnimationFrame !== "function") { setPose(to); return; }
    const from = pose, t0 = performance.now(), ds = norm(to.shoulder - from.shoulder), de = to.elbow - from.elbow;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / TWEEN_MS), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      setPose({ shoulder: Math.round(norm(from.shoulder + ds * e) * 10) / 10, elbow: Math.round((from.elbow + de * e) * 10) / 10 });
      anim.current = k < 1 ? requestAnimationFrame(step) : null;
      if (k >= 1) setPose(to);
    };
    anim.current = requestAnimationFrame(step);
  };
  useEffect(() => () => { if (anim.current !== null) cancelAnimationFrame(anim.current); }, []);
  const slide = (p: Partial<Pose>) => { if (anim.current !== null) { cancelAnimationFrame(anim.current); anim.current = null; } setPose((q) => ({ ...q, ...p })); };

  useEffect(() => { setTrail((t) => [...t.slice(-30), fk.hand]); }, [pose]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (ti < TARGETS.length && reached(pose, TARGETS[ti])) {
      const next = ti + 1;
      setTi(next);
      if (next >= TARGETS.length) tick("reach");
    }
    if (level === "obstacle" && !hit && dist(fk.hand, OBSTACLE_TARGET) <= REACH_TOL) tick("obstacle");
    if (held) setBanana({ x: fk.hand.x, y: fk.hand.y });
  }, [pose, ti, level]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (tried.size >= 2) tick("ik"); }, [tried]);
  useEffect(() => { if (done.size >= 3) onDone?.(); }, [done.size >= 3]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = e.currentTarget, r = svg.getBoundingClientRect();
    const x = VIEW.x + ((e.clientX - r.left) / r.width) * VIEW.w;
    const y = -(VIEW.y + ((e.clientY - r.top) / r.height) * VIEW.h);
    const p = { x: Math.round(x * 2) / 2, y: Math.round(y * 2) / 2 };
    pickPoint(p);
  };
  const pickPoint = (p: Pt) => {
    setChosen(p); setTried(new Set());
    const w = reach(p);
    if (w === "far") tick("far");
    if (w === "near") tick("near");
  };
  const grip = () => {
    if (held) {
      const r = release(pose);
      setHeld(false); setBanana(r.banana);
      if (r.inBowl) { setPickMsg(null); tick("pick"); } else setPickMsg("dropped");
      return;
    }
    const g = tryGrip(pose, banana);
    if (g === "picked") { setHeld(true); setPickMsg(null); setBanana({ x: fk.hand.x, y: fk.hand.y }); } else setPickMsg(g);
  };
  const reset = () => {
    setPose(START); setLevel("reach"); setTi(0); setChosen(null); setTried(new Set()); setShowWs(false); setDone(new Set()); setHints(0); setTrail([]);
    setBanana(BANANA_START); setHeld(false); setPickMsg(null);
  };
  const target = TARGETS[Math.min(ti, TARGETS.length - 1)];
  const inBowl = done.has("pick") && !held;
  const allDone = MISSIONS.every((m) => done.has(m));
  const pickLevel = (id: string) => { setLevel(id as Mission); setPickMsg(null); };
  const side = lang === "ar" ? "rtl" : "ltr";
  const levelText: Record<Mission, string> = {
    reach: ti < TARGETS.length ? f(s.target, { n: num(ti + 1), total: num(TARGETS.length), x: num(target.x), y: num(target.y) }) : s.allReached,
    ik: s.m_ik_d, far: s.m_far_d, near: s.m_near_d,
    obstacle: s.obstacleAsk,
    pick: held ? s.pickCarry : s.pickAsk,
  };

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      {allDone && <Summary title={s.summaryHead} body={s.summaryBody} stats={[f(s.summaryHints, { n: num(hints) })]} />}
      <div className="lb-rob-wrap">
        <div className="lb-rob-stage">
          <svg className="lb-rob-svg lb-arm-svg" viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} role="img" aria-label={s.view} onClick={choose}>
            <defs>
              <linearGradient id="arm-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6f8fb" /><stop offset="1" stopColor="#e3e9f0" /></linearGradient>
              <linearGradient id="arm-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d9ae80" /><stop offset="0.25" stopColor="#c79563" /><stop offset="1" stopColor="#9c6d43" /></linearGradient>
              <radialGradient id="arm-motor" cx="0.35" cy="0.35" r="0.7"><stop offset="0" stopColor="#c3ccd6" /><stop offset="1" stopColor="#4a535d" /></radialGradient>
              <linearGradient id="arm-crate" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c58b4f" /><stop offset="1" stopColor="#8a5a2c" /></linearGradient>
              <linearGradient id="arm-bowl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1d4f91" /><stop offset="0.35" stopColor="#4a8ad8" /><stop offset="1" stopColor="#1a467f" /></linearGradient>
              <pattern id="arm-grid" width="2" height="2" patternUnits="userSpaceOnUse"><path d="M2 0H0V2" fill="none" className="lb-arm-gridline" /></pattern>
              <g dangerouslySetInnerHTML={{ __html: BANANA_DEFS }} />
            </defs>
            <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={-VIEW.y} fill="url(#arm-sky)" />
            <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={-VIEW.y} fill="url(#arm-grid)" />
            {showWs && <>
              <circle cx={0} cy={0} r={R_MAX} className="lb-rob-ws" />
              <circle cx={0} cy={0} r={R_MIN} className="lb-rob-ws-hole" />
            </>}
            <rect x={VIEW.x} y={0} width={VIEW.w} height={6} fill="url(#arm-wood)" />
            <rect x={VIEW.x} y={0} width={VIEW.w} height={0.35} className="lb-arm-tabletop" />
            {trail.length > 1 && <polyline points={trail.map(P).join(" ")} className="lb-arm-trail" />}
            {level === "reach" && TARGETS.map((t, i) => <Target key={i} p={t} hit={i < ti} />)}
            {level === "obstacle" && <>
              <Target p={OBSTACLE_TARGET} hit={done.has("obstacle")} />
              <rect x={OBSTACLE.x0} y={sy(OBSTACLE.y1)} width={OBSTACLE.x1 - OBSTACLE.x0} height={OBSTACLE.y1 - OBSTACLE.y0} rx={0.25} fill="url(#arm-crate)" className={`lb-arm-crate${hit === "box" ? " is-bad" : ""}`} />
              <path d={`M${OBSTACLE.x0 + 0.4} ${sy(OBSTACLE.y1 - 0.4)} L${OBSTACLE.x1 - 0.4} ${sy(OBSTACLE.y0 + 0.4)} M${OBSTACLE.x1 - 0.4} ${sy(OBSTACLE.y1 - 0.4)} L${OBSTACLE.x0 + 0.4} ${sy(OBSTACLE.y0 + 0.4)}`} className="lb-arm-crate-x" />
            </>}
            {level === "pick" && <>
              <path d={`M${BOWL.x - 2.6} ${sy(2.4)} Q${BOWL.x - 2.4} ${sy(-0.1)} ${BOWL.x} ${sy(0)} Q${BOWL.x + 2.4} ${sy(-0.1)} ${BOWL.x + 2.6} ${sy(2.4)} Z`} fill="url(#arm-bowl)" className="lb-arm-bowl" />
              <ellipse cx={BOWL.x} cy={sy(2.4)} rx={2.6} ry={0.45} className="lb-arm-bowl-rim" />
              {!held && !inBowl && <circle cx={BOWL_DROP.x} cy={sy(BOWL_DROP.y)} r={DROP_TOL} className="lb-arm-drop" />}
              <g transform={`translate(${banana.x} ${sy(banana.y)}) scale(${BANANA_SCALE})`} dangerouslySetInnerHTML={{ __html: bananaSvg(0, 0) }} />
            </>}
            {chosen && <path d={`M${chosen.x - 0.8} ${sy(chosen.y) - 0.8} l1.6 1.6 m0 -1.6 l-1.6 1.6`} className={`lb-rob-chosen ${where === "ok" ? "is-ok" : "is-bad"}`} />}
            <path d="M-3 0.05 L-2.2 -1.2 H2.2 L3 0.05 Z" className="lb-arm-base" />
            <Link a={{ x: 0, y: 0 }} b={fk.elbow} w={1.5} cls="is-upper" bad={!!hit} />
            <Link a={fk.elbow} b={palm} w={1.15} cls="is-fore" bad={!!hit} />
            <Gripper hand={fk.hand} angle={angle} closed={held} />
            <circle cx={0} cy={0} r={1.6} fill="url(#arm-motor)" className="lb-arm-motor" />
            <Joint p={{ x: 0, y: 0 }} r={0.9} />
            <Joint p={fk.elbow} r={0.75} />
          </svg>
          <p className="lb-note">{f(s.hand, { x: n1(fk.hand.x), y: n1(fk.hand.y) })}<br />{f(s.links, { a: num(L1), b: num(L2) })}</p>
          {hit && <p className="lb-rob-bad" role="alert">{s.collide}</p>}
        </div>
        <div className="lb-rob-side">
          <Slider label={s.shoulder} value={Math.round(pose.shoulder)} min={-180} max={180} onChange={(v) => slide({ shoulder: v })} format={(v) => f(s.deg, { n: num(v) })} />
          <Slider label={s.elbow} value={Math.round(pose.elbow)} min={-170} max={170} onChange={(v) => slide({ elbow: v })} format={(v) => f(s.deg, { n: num(v) })} />
          <p className="lb-rob-status" role="status">{levelText[level]}</p>
          {level === "pick" && <>
            <Button size="sm" icon={held ? "next" : "target"} onClick={grip}>{held ? s.release : s.grip}</Button>
            {pickMsg && <p className="lb-rob-bad">{pickMsg === "nothing" ? s.nothing : pickMsg === "clash" ? s.collide : s.dropTable}</p>}
          </>}
          {done.has(level) && <Win title={s.win}>{{ reach: s.reachDone, ik: s.ikDone, far: s.farDone, near: s.nearDone, obstacle: s.obstacleDone, pick: s.pickDone }[level]}</Win>}
          <Hint key={level} show={s.hint} hide={s.hideHint} text={s[`hint_${level}`]} onOpen={() => setHints((h) => h + 1)} />
          <label className="lb-row"><input type="checkbox" checked={showWs} onChange={(e) => setShowWs(e.target.checked)} /> <span>{s.showWs}</span></label>
          <p className="lb-note">{s.tapHint}</p>
          <form className="lb-row" onSubmit={(e) => { e.preventDefault(); const x = Number(px), y = Number(py); if (Number.isFinite(x) && Number.isFinite(y)) pickPoint({ x, y }); }}>
            <label className="lb-rob-num">x <input type="number" step="0.5" value={px} onChange={(e) => setPx(e.target.value)} dir="ltr" /></label>
            <label className="lb-rob-num">y <input type="number" step="0.5" value={py} onChange={(e) => setPy(e.target.value)} dir="ltr" /></label>
            <Button size="sm" variant="secondary" type="submit">{s.choose}</Button>
          </form>
          {chosen && (
            <div className="lb-rob-ik" aria-live="polite">
              <strong>{f(s.chosen, { x: n1(chosen.x), y: n1(chosen.y) })}</strong>
              {where === "far" && <p className="lb-rob-bad">{f(s.far, { r: num(R_MAX) })}</p>}
              {where === "near" && <p className="lb-rob-bad">{f(s.near, { r: num(R_MIN) })}</p>}
              {answers.map((a) => {
                const bad = clash(a.pose, boxes);
                return (
                  <div key={String(a.elbowUp)} className="lb-row">
                    <span>{a.elbowUp ? s.up : s.down}: {f(s.answerLine, { s: n1(a.pose.shoulder), e: n1(a.pose.elbow) })}{bad ? ` (${s.wouldHit})` : ""}</span>
                    <Button size="sm" variant="secondary" onClick={() => { animateTo({ shoulder: Math.round(a.pose.shoulder), elbow: Math.round(a.pose.elbow) }); setTried((t) => new Set(t).add(a.elbowUp)); }}>{s.apply}</Button>
                  </div>
                );
              })}
            </div>
          )}
          <LevelList dir={side} heading={s.missions} progress={f(s.progressOf, { n: num(done.size), total: num(MISSIONS.length) })} current={level} onPick={pickLevel}
            items={MISSIONS.map((m) => ({ id: m, name: s[`m_${m}`], desc: s[`m_${m}_d`], done: done.has(m) }))} />
        </div>
      </div>
    </LabShell>
  );
}
