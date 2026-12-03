import { useEffect, useMemo, useState } from "react";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS } from "../../kit/strings";
import { Figure, Hint, Levels, numberFormat, useEver, Win } from "../../ai-kit";
import type { LabProps } from "../../types";
import {
  QUIZ_COV, QUIZ_MEAN, QUIZ_POINTS, TILT_COV, TILT_DEG, TILT_MEAN, TILT_POINTS,
  kept, levels, power, project, spread, within3, type Vec,
} from "./model";

const S = {
  en: {
    intro: "A cloud of marks has a direction where it spreads most. PCA keeps that line, and tells you how much of the picture remains.",
    preset: "Preset", quizzes: "Two quizzes", tilted: "Tilted cloud",
    dial: "Direction", spread: "Spread along this line",
    find: "Find the main direction", proj: "Project",
    mean: "Mean", cov: "Covariance", eigen: "Eigenvector", lambda: "Eigenvalue", kept: "Kept",
    within: "Within 3°",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Read the quizzes", l1d: "Press Two quizzes, find the mean (12, 12) and the covariance rows (5, 4) and (4, 5), and turn the dial (5 at 0°, 9 at 45°, 1 at −45°).",
    l2: "Find and project", l2d: "Press Find the main direction (eigenvector (0.71, 0.71), eigenvalue 9, Kept: 90%), then Project.",
    l3: "Stay within 3°", l3d: "On Tilted cloud, set the dial within 3° of the main direction before you press the button.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Six marks have mean (12, 12) and covariance rows (5, 4) and (4, 5). Spread along this line is 5 at 0°, 9 at 45° and 1 at −45°.",
    h2: "Find the main direction by power iteration: (0.71, 0.71), eigenvalue 9, Kept: 90%. Project drops each dot onto that line.",
    h3: "On Tilted cloud the main direction is no longer 45°. Set the dial within 3° of it, then press Find the main direction, until the lab says Within 3°.",
    win: "You have kept the direction that spreads most.",
    winBody: "The two-quiz cloud keeps 90% along (0.71, 0.71), with eigenvalue 9. Projecting drops the dots onto that line. On a tilted cloud you have to find the angle first.",
    try1: "Press the preset Two quizzes and find the cross at the mean (12, 12) and the covariance rows (5, 4) and (4, 5). Turn the direction dial and watch Spread along this line: 5 at 0°, 9 at 45°, 1 at −45°.",
    try2: "Press Find the main direction (eigenvector (0.71, 0.71), eigenvalue 9, Kept: 90%), then Project to drop the dots onto the line.",
    try3: "On the preset Tilted cloud, set the dial within 3° of the main direction before you press the button, until the lab says Within 3°.",
    takeaway: "PCA keeps the direction where the data spreads most. The eigenvalue is that spread, and the share it keeps is the eigenvalue over the total.",
  },
  ar: {
    intro: "لسحابة العلامات اتجاه تنتشر فيه أكثر. وتحليل المكوّنات الرئيسية يحفظ ذلك الخط، ويخبرك بكم تبقى من الصورة.",
    preset: "الإعداد الجاهز", quizzes: "اختباران", tilted: "سحابة مائلة",
    dial: "الاتجاه", spread: "الانتشار على هذا الخط",
    find: "جد الاتجاه الرئيسي", proj: "أسقط",
    mean: "المتوسط", cov: "التغاير", eigen: "المتجه الذاتي", lambda: "القيمة الذاتية", kept: "المحفوظ",
    within: "ضمن 3°",
    levels: "المستويات", progress: (a: string, b: string) => `${a} من ${b} أُنجز`,
    l1: "اقرأ الاختبارين", l1d: "اضغط اختباران، وجد المتوسط (12, 12) وصفوف التغاير (5, 4) و(4, 5)، وحرّك القرص (5 عند 0° و9 عند 45° و1 عند −45°).",
    l2: "جد وأسقط", l2d: "اضغط جد الاتجاه الرئيسي (المتجه الذاتي (0.71, 0.71) والقيمة الذاتية 9، المحفوظ: 90%)، ثم أسقط.",
    l3: "ابق ضمن 3°", l3d: "في سحابة مائلة، اضبط القرص ضمن 3° من الاتجاه الرئيسي قبل أن تضغط الزر.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "لسِت علامات متوسط (12, 12) وصفّا تغاير (5, 4) و(4, 5). والانتشار على هذا الخط 5 عند 0° و9 عند 45° و1 عند −45°.",
    h2: "جد الاتجاه الرئيسي بالتكرار الأسي: (0.71, 0.71)، القيمة الذاتية 9، المحفوظ: 90%. والإسقاط يُسقط كل نقطة على ذلك الخط.",
    h3: "في السحابة المائلة لم يعد الاتجاه الرئيسي 45°. اضبط القرص ضمن 3° منه، ثم اضغط جد الاتجاه الرئيسي، حتى يقول المختبر ضمن 3°.",
    win: "لقد حفظت الاتجاه الأكثر انتشارًا.",
    winBody: "سحابة الاختبارين تحفظ 90% على (0.71, 0.71)، بالقيمة الذاتية 9. والإسقاط يُسقط النقاط على ذلك الخط. وفي سحابة مائلة عليك أن تجد الزاوية أولًا.",
    try1: "اضغط الإعداد اختباران وجد التقاطع عند المتوسط (12, 12) وصفوف التغاير (5, 4) و(4, 5). وحرّك قرص الاتجاه وشاهد الانتشار على هذا الخط: 5 عند 0° و9 عند 45° و1 عند −45°.",
    try2: "اضغط جد الاتجاه الرئيسي (المتجه الذاتي (0.71, 0.71) والقيمة الذاتية 9، المحفوظ: 90%)، ثم أسقط لإسقاط النقاط على الخط.",
    try3: "في الإعداد سحابة مائلة، اضبط القرص ضمن 3° من الاتجاه الرئيسي قبل أن تضغط الزر، حتى يقول المختبر ضمن 3°.",
    takeaway: "تحليل المكوّنات الرئيسية يحفظ الاتجاه الذي تنتشر فيه البيانات أكثر. والقيمة الذاتية هي ذلك الانتشار، والحصة المحفوظة هي القيمة الذاتية على المجموع.",
  },
};

export default function PcaLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf0 = useMemo(() => numberFormat(lang, 0), [lang]);
  const nf2 = useMemo(() => numberFormat(lang, 2), [lang]);
  const [preset, setPreset] = useState<"quizzes" | "tilted">("quizzes");
  const [deg, setDeg] = useState(0);
  const [found, setFound] = useState(false);
  const [projected, setProjected] = useState(false);
  const [asked, setAsked] = useState(false);
  const points = preset === "quizzes" ? QUIZ_POINTS : TILT_POINTS;
  const m = preset === "quizzes" ? QUIZ_MEAN : TILT_MEAN;
  const C = preset === "quizzes" ? QUIZ_COV : TILT_COV;
  const sp = spread(C, deg);
  const main = power(C);
  const close = preset === "tilted" && asked && within3(deg, TILT_DEG);
  const dots = projected ? project(points, m, main.vec) : points;

  const ever = useEver({
    readQuizzes: preset === "quizzes",
    turnedDial: preset === "quizzes" && (deg === 45 || deg === -45),
    foundMain: found && preset === "quizzes",
    projected: projected && preset === "quizzes",
    within3: close,
  });
  const lv = levels({
    readQuizzes: ever.has("readQuizzes"), turnedDial: ever.has("turnedDial"),
    foundMain: ever.has("foundMain"), projected: ever.has("projected"), within3: ever.has("within3"),
  });
  const allDone = lv.l1 && lv.l2 && lv.l3;
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const items = [
    ["l1", s.l1, s.l1d, s.h1, lv.l1],
    ["l2", s.l2, s.l2d, s.h2, lv.l2],
    ["l3", s.l3, s.l3d, s.h3, lv.l3],
  ] as const;
  const now = items.find((x) => !x[4]);
  const reset = () => { setPreset("quizzes"); setDeg(0); setFound(false); setProjected(false); setAsked(false); };
  const onPreset = (v: string) => {
    setPreset(v as "quizzes" | "tilted"); setFound(false); setProjected(false); setAsked(false); setDeg(v === "tilted" ? 0 : 0);
  };

  const box: [number, number, number, number] = preset === "quizzes" ? [6, 7, 17, 18] : [6, 5, 15, 12];
  const sx = (p: Vec) => 16 + ((p[0] - box[0]) / (box[2] - box[0])) * 260;
  const sy = (p: Vec) => 150 - ((p[1] - box[1]) / (box[3] - box[1])) * 130;

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.preset} value={preset} options={[["quizzes", s.quizzes], ["tilted", s.tilted]]} onChange={onPreset} />
      <label className="lb-row">{s.dial}: <bdi>{nf0.format(deg)}°</bdi>
        <input type="range" min={-90} max={90} step={1} value={deg} aria-label={s.dial} onChange={(e) => setDeg(Number(e.target.value))} />
      </label>
      <div className="lb-row" style={{ display: "flex", gap: 8 }}>
        <button type="button" onClick={() => { setFound(true); setAsked(true); }}>{s.find}</button>
        <button type="button" onClick={() => setProjected(true)}>{s.proj}</button>
      </div>
      <Figure label={s.quizzes} viewBox="0 0 300 170">
          <line x1={sx(m)} y1={sy(m)} x2={sx([m[0] + 4 * Math.cos(deg * Math.PI / 180), m[1] + 4 * Math.sin(deg * Math.PI / 180)])} y2={sy([m[0] + 4 * Math.cos(deg * Math.PI / 180), m[1] + 4 * Math.sin(deg * Math.PI / 180)])} stroke="#06c" />
          <line x1={sx([m[0] - 1, m[1]])} y1={sy(m)} x2={sx([m[0] + 1, m[1]])} y2={sy(m)} stroke="#444" />
          <line x1={sx(m)} y1={sy([m[0], m[1] - 1])} x2={sx(m)} y2={sy([m[0], m[1] + 1])} stroke="#444" />
          {dots.map((p, i) => <circle key={i} cx={sx(p)} cy={sy(p)} r="4" fill="#c60" />)}
          <circle cx={sx(m)} cy={sy(m)} r="5" fill="none" stroke="#111" />
      </Figure>
      <table className="ak-table"><tbody>
        <tr><th>{s.mean}</th><td className="is-num">(<bdi>{m.map((x) => nf0.format(x)).join(", ")}</bdi>)</td></tr>
        <tr><th>{s.cov}</th><td className="is-num">(<bdi>{C[0].join(", ")}</bdi>), (<bdi>{C[1].join(", ")}</bdi>)</td></tr>
        <tr><th>{s.spread}</th><td className="is-num"><bdi>{nf0.format(Math.round(sp))}</bdi></td></tr>
        {found && <>
          <tr><th>{s.eigen}</th><td className="is-num">(<bdi>{main.printed.map((x) => nf2.format(x)).join(", ")}</bdi>)</td></tr>
          <tr><th>{s.lambda}</th><td className="is-num"><bdi>{nf0.format(Math.round(main.lambda))}</bdi></td></tr>
          <tr><th>{s.kept}</th><td className="is-num"><bdi>{nf0.format(Math.round(kept(main.lambda, C) * 100))}%</bdi></td></tr>
        </>}
      </tbody></table>
      {close && <p className="ak-badge">{s.within}</p>}
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(numberFormat(lang, 0).format([lv.l1, lv.l2, lv.l3].filter(Boolean).length), numberFormat(lang, 0).format(3))} items={items.map(([id, name, desc,, done]) => ({ id, name, desc, done }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
