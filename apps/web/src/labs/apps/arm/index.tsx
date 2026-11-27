import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Slider } from "../../kit/controls";
import { useS } from "../../kit/strings";
import type { LabProps } from "../../types";
import { L1, L2, R_MAX, R_MIN, TARGETS, forward, inverse, reach, reached, type Pose, type Pt } from "./model";
import { S } from "./strings";

/** Fills "{name}" slots in a string. */
const f = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
type Mission = "reach" | "ik" | "far" | "near";
const MISSIONS: Mission[] = ["reach", "ik", "far", "near"];
// The drawing: centimetres, y up (the SVG's y is flipped), the shoulder at (0, 0) on the table's edge.
const VIEW = { x: -22, y: -22, w: 44, h: 28 };
const sy = (y: number) => -y;

export default function Arm({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { num, lang } = useI18n();
  const n1 = (v: number) => num(Math.round(v * 10) / 10, { maximumFractionDigits: 1 });
  const [pose, setPose] = useState<Pose>({ shoulder: 60, elbow: -40 });
  const [ti, setTi] = useState(0); // the reach mission's target
  const [chosen, setChosen] = useState<Pt | null>(null);
  const [tried, setTried] = useState<Set<boolean>>(new Set()); // elbow up / down answers used
  const [showWs, setShowWs] = useState(false);
  const [px, setPx] = useState("10"), [py, setPy] = useState("10");
  const [done, setDone] = useState<Set<Mission>>(new Set());
  const tick = (m: Mission) => setDone((d) => (d.has(m) ? d : new Set(d).add(m)));
  const fk = forward(pose);
  const answers = useMemo(() => (chosen ? inverse(chosen) : []), [chosen]);
  const where = chosen ? reach(chosen) : null;

  useEffect(() => {
    if (ti < TARGETS.length && reached(pose, TARGETS[ti])) {
      const next = ti + 1;
      setTi(next);
      if (next >= TARGETS.length) tick("reach");
    }
  }, [pose, ti]);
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
  const reset = () => { setPose({ shoulder: 60, elbow: -40 }); setTi(0); setChosen(null); setTried(new Set()); setShowWs(false); setDone(new Set()); };
  const target = TARGETS[Math.min(ti, TARGETS.length - 1)];

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <div className="lb-rob-wrap">
        <div className="lb-rob-stage">
          <svg className="lb-rob-svg" viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} role="img" aria-label={s.view} onClick={choose}>
            <rect x={VIEW.x} y={0} width={VIEW.w} height={6} className="lb-rob-table" />
            {showWs && <>
              <circle cx={0} cy={0} r={R_MAX} className="lb-rob-ws" />
              <circle cx={0} cy={0} r={R_MIN} className="lb-rob-ws-hole" />
            </>}
            {ti < TARGETS.length && <circle cx={target.x} cy={sy(target.y)} r={0.9} className="lb-rob-target" />}
            {chosen && <path d={`M${chosen.x - 0.8} ${sy(chosen.y) - 0.8} l1.6 1.6 m0 -1.6 l-1.6 1.6`} className={`lb-rob-chosen ${where === "ok" ? "is-ok" : "is-bad"}`} />}
            <line x1={0} y1={0} x2={fk.elbow.x} y2={sy(fk.elbow.y)} className="lb-rob-link" />
            <line x1={fk.elbow.x} y1={sy(fk.elbow.y)} x2={fk.hand.x} y2={sy(fk.hand.y)} className="lb-rob-link is-fore" />
            <circle cx={0} cy={0} r={1.1} className="lb-rob-joint" />
            <circle cx={fk.elbow.x} cy={sy(fk.elbow.y)} r={0.8} className="lb-rob-joint" />
            <circle cx={fk.hand.x} cy={sy(fk.hand.y)} r={0.7} className="lb-rob-hand" />
          </svg>
          <p className="lb-note">{f(s.hand, { x: n1(fk.hand.x), y: n1(fk.hand.y) })}<br />{f(s.links, { a: num(L1), b: num(L2) })}</p>
        </div>
        <div className="lb-rob-side">
          <Slider label={s.shoulder} value={pose.shoulder} min={-180} max={180} onChange={(v) => setPose((p) => ({ ...p, shoulder: v }))} format={(v) => f(s.deg, { n: num(v) })} />
          <Slider label={s.elbow} value={pose.elbow} min={-170} max={170} onChange={(v) => setPose((p) => ({ ...p, elbow: v }))} format={(v) => f(s.deg, { n: num(v) })} />
          <p className="lb-rob-status" role="status">
            {ti < TARGETS.length ? f(s.target, { n: num(ti + 1), total: num(TARGETS.length), x: num(target.x), y: num(target.y) }) : s.allReached}
          </p>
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
              {answers.map((a) => (
                <div key={String(a.elbowUp)} className="lb-row">
                  <span>{a.elbowUp ? s.up : s.down}: {f(s.answerLine, { s: n1(a.pose.shoulder), e: n1(a.pose.elbow) })}</span>
                  <Button size="sm" variant="secondary" onClick={() => { setPose({ shoulder: Math.round(a.pose.shoulder), elbow: Math.round(a.pose.elbow) }); setTried((t) => new Set(t).add(a.elbowUp)); }}>{s.apply}</Button>
                </div>
              ))}
            </div>
          )}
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
