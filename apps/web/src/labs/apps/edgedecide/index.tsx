import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../edge-kit";
import type { LabProps } from "../../types";
import {
  type Bytes, type CaseId, type InARow, type RunEvery,
  HELP_EVENTS, QUIZ_CLIPS, batteryDays, fitAccuracy, fitFits, fitSizeKb, helpWeek, levels, quizTallies,
} from "./model";

const S = {
  en: {
    intro: "A small device decides with a rule on the model’s confidence: a threshold, windows in a row, and a person for the doubtful cases. Every setting decides who pays for the mistakes.",
    case: "Case", help: "Help band", quiz: "Quiz buzzer",
    threshold: "Threshold", inARow: "In a row", r1: "1", r2: "2", r3: "3",
    caught: "Caught", misses: "Misses", falseAlarms: "False alarms", of4: (n: string) => `${n} of 4`,
    week: "A week of events. Filled dots are help signals; open squares are other events. A red tick is a false alarm; an open circle is a miss.",
    fit: "Fit it on the band", bytes: "Bytes per number", b4: "4", b1: "1",
    run: "Run the model", tenth: "Every 0.1 s", second: "Every second", jolt: "Only after a jolt",
    size: "Size", fits: "Fits", noFit: "Does not fit", accuracy: "Test accuracy", battery: "Battery lasts",
    days: (n: string) => `${n} days`, kb: (n: string) => `${n} KB`, note: "The lab’s figures, not a datasheet.",
    grey: "Grey zone", greyOn: "On", greyOff: "Off", lower: "Lower edge",
    retrain: "Retrain with soft knocks and drops", undo: "Undo retraining",
    teamA: "Team A (claps)", teamB: "Team B (knocks)", noises: "Other noises",
    counted: "Counted", missedBuzz: "Missed buzzes", falseBuzz: "False buzzes", referee: "Referee checks",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Help band", l1d: "At 0.5 and one window, read False alarms and Misses. Try 0.8, then two windows in a row, and find a threshold that catches all four with no false alarms.",
    l2: "Fit it on the band", l2d: "Switch from 4 bytes per number to 1 byte, and read whether it fits and how long the battery lasts.",
    l3: "Quiz buzzer", l3d: "Try 0.5 and 0.8, turn on a grey zone from 0.5 to 0.8, then retrain with soft knocks and drops and find a single threshold with no mistakes.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Case: Help band. Threshold 0.5, In a row 1. Then 0.8. Then In a row 2, and move the threshold until Caught is 4 of 4 and False alarms is 0 (0.60).",
    h2: "Open Fit it on the band. Bytes per number 4 (80 KB, does not fit), then 1 (20 KB, fits). Try every second, every 0.1 s, and only after a jolt.",
    h3: "Case: Quiz buzzer. Threshold 0.5, then 0.8. Turn Grey zone on from 0.5 to 0.8. Press Retrain with soft knocks and drops, and set the threshold to 0.65.",
    win: "You have set the rule, and seen who pays for each mistake.",
    winBody: "A higher threshold is not always safer: it missed a gentle shake. Two windows in a row can catch all four helps with no false alarms. Better training can remove the need for a grey zone.",
    try1: "Choose Help band. Set Threshold to 0.5 and In a row to 1, and read the week’s False alarms and Misses. Move Threshold to 0.8. Then set In a row to 2 and find the threshold that catches all four with no false alarms.",
    try2: "Open Fit it on the band and switch from 4 bytes per number to 1 byte per number. Watch size against the 64 KB line, and try running the model every second, every 0.1 s, or only after a jolt.",
    try3: "Choose Quiz buzzer. Set Threshold to 0.5 and read False buzzes for each team; set it to 0.8 and read Missed buzzes. Turn on Grey zone from 0.5 to 0.8 and read Referee checks. Then press Retrain with soft knocks and drops and find a single threshold with no mistakes for either team.",
    takeaway: "The threshold is a decision about who pays for mistakes, not only a technical setting. Two windows in a row can cut false alarms. A grey zone costs time, not fairness; better data can cost neither.",
  },
  ar: {
    intro: "جهاز صغير يقرر بقاعدة على ثقة النموذج: حدّ، ونوافذ متتالية، وشخص للحالات المشكوك فيها. كل ضبط يقرر من يدفع ثمن الأخطاء.",
    case: "الحالة", help: "سوار المساعدة", quiz: "زمّار الاختبار",
    threshold: "الحدّ", inARow: "نوافذ متتالية", r1: "1", r2: "2", r3: "3",
    caught: "ما أُمسك", misses: "الحالات الفائتة", falseAlarms: "الإنذارات الكاذبة", of4: (n: string) => `${n} من 4`,
    week: "أسبوع من الأحداث. النقاط المملوءة إشارات مساعدة؛ والمربعات المفتوحة أحداث أخرى. العلامة الحمراء إنذار كاذب؛ والدائرة المفتوحة حالة فائتة.",
    fit: "ضعه على السوار", bytes: "بايت لكل رقم", b4: "4", b1: "1",
    run: "شغّل النموذج", tenth: "كل 0.1 ث", second: "كل ثانية", jolt: "بعد هزّة فقط",
    size: "الحجم", fits: "يتسع", noFit: "لا يتسع", accuracy: "دقة الاختبار", battery: "البطارية تدوم",
    days: (n: string) => `${n} أيام`, kb: (n: string) => `${n} KB`, note: "أرقام المختبر، لا بطاقة بيانات.",
    grey: "المنطقة الرمادية", greyOn: "تشغيل", greyOff: "إيقاف", lower: "الحافة الدنيا",
    retrain: "أعد التدريب بطرقات خفيفة وسقطات", undo: "تراجع عن إعادة التدريب",
    teamA: "الفريق أ (تصفيق)", teamB: "الفريق ب (طرق)", noises: "ضوضاء أخرى",
    counted: "ما حُسب", missedBuzz: "زمّات فائتة", falseBuzz: "زمّات كاذبة", referee: "مراجعات الحَكَم",
    levels: "المستويات", progress: (a: string, b: string) => `${a} من ${b} أُنجز`,
    l1: "سوار المساعدة", l1d: "عند 0.5 ونافذة واحدة، اقرأ الإنذارات الكاذبة والحالات الفائتة. جرّب 0.8، ثم نافذتين متتاليتين، وابحث عن حدّ يمسك الأربع بلا إنذار كاذب.",
    l2: "ضعه على السوار", l2d: "انتقل من 4 بايت لكل رقم إلى 1، واقرأ هل يتسع وكم تدوم البطارية.",
    l3: "زمّار الاختبار", l3d: "جرّب 0.5 و0.8، وشغّل منطقة رمادية من 0.5 إلى 0.8، ثم أعد التدريب وابحث عن حدّ واحد بلا أخطاء.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "الحالة: سوار المساعدة. الحدّ 0.5، نوافذ متتالية 1. ثم 0.8. ثم نوافذ متتالية 2، وحرّك الحدّ حتى يصبح ما أُمسك 4 من 4 والإنذارات الكاذبة 0 (0.60).",
    h2: "افتح «ضعه على السوار». 4 بايت لكل رقم (80 KB، لا يتسع)، ثم 1 (20 KB، يتسع). جرّب كل ثانية، وكل 0.1 ث، وبعد هزّة فقط.",
    h3: "الحالة: زمّار الاختبار. الحدّ 0.5 ثم 0.8. شغّل المنطقة الرمادية من 0.5 إلى 0.8. اضغط أعد التدريب بطرقات خفيفة وسقطات، وضع الحدّ على 0.65.",
    win: "لقد ضبطت القاعدة، ورأيت من يدفع ثمن كل خطأ.",
    winBody: "رفع الحدّ ليس دائمًا أكثر أمانًا: فقد فاتته هزّة لطيفة. ونافذتان متتاليتان تمسكان الإشارات الأربع بلا إنذار كاذب. وتدريب أفضل قد يغني عن المنطقة الرمادية.",
    try1: "اختر سوار المساعدة. اضبط الحدّ على 0.5 والنوافذ المتتالية على 1، واقرأ إنذارات الأسبوع الكاذبة والحالات الفائتة. انقل الحدّ إلى 0.8. ثم اضبط النوافذ المتتالية على 2 وابحث عن الحدّ الذي يمسك الأربع بلا إنذار كاذب.",
    try2: "افتح «ضعه على السوار» وانتقل من 4 بايت لكل رقم إلى 1 بايت لكل رقم. راقب الحجم مقابل خط 64 KB، وجرّب تشغيل النموذج كل ثانية أو كل 0.1 ث أو بعد هزّة فقط.",
    try3: "اختر زمّار الاختبار. اضبط الحدّ على 0.5 واقرأ الزمّات الكاذبة لكل فريق؛ ثم 0.8 واقرأ الزمّات الفائتة. شغّل المنطقة الرمادية من 0.5 إلى 0.8 واقرأ مراجعات الحَكَم. ثم اضغط أعد التدريب بطرقات خفيفة وسقطات وابحث عن حدّ واحد بلا أخطاء لأي من الفريقين.",
    takeaway: "الحدّ قرار عمّن يدفع ثمن الأخطاء، لا ضبطًا تقنيًا فقط. ونافذتان متتاليتان قد تقلّلان الإنذارات الكاذبة. والمنطقة الرمادية تكلف وقتًا لا عدلًا؛ وبيانات أفضل قد لا تكلف أيًّا منهما.",
  },
};

function step5(n: number): number {
  return Math.round(n * 20) / 20;
}

export default function EdgeDecide({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf0 = useMemo(() => numberFormat(lang, 0), [lang]);
  const nf1 = useMemo(() => numberFormat(lang, 1), [lang]);
  const nf2 = useMemo(() => numberFormat(lang, 2), [lang]);

  const [caseId, setCaseId] = useState<CaseId>("help");
  const [threshold, setThreshold] = useState(0.5);
  const [inARow, setInARow] = useState<InARow>(1);
  const [bytes, setBytes] = useState<Bytes>(4);
  const [run, setRun] = useState<RunEvery>("second");
  const [grey, setGrey] = useState(false);
  const [lower, setLower] = useState(0.5);
  const [retrained, setRetrained] = useState(false);

  const thr = step5(threshold);
  const low = Math.min(step5(lower), thr);
  const week = helpWeek(thr, inARow);
  const quiz = quizTallies(thr, grey ? { lower: low, upper: thr } : null, retrained);
  const size = fitSizeKb(bytes);
  const fits = fitFits(bytes);
  const days = batteryDays(run);

  const ever = useEver({
    help05: caseId === "help" && thr === 0.5 && inARow === 1 && week.falseAlarms === 9,
    help08: caseId === "help" && thr === 0.8 && inARow === 1 && week.caught === 3,
    helpClean: caseId === "help" && inARow === 2 && week.caught === 4 && week.falseAlarms === 0,
    fit4: bytes === 4 && !fits,
    fit1: bytes === 1 && fits,
    quiz05: caseId === "quiz" && !grey && !retrained && thr === 0.5 && quiz.bFalse === 3,
    quiz08: caseId === "quiz" && !grey && !retrained && thr === 0.8 && quiz.bMissed === 5,
    quizGrey: caseId === "quiz" && grey && !retrained && low === 0.5 && thr === 0.8 && quiz.referee === 8,
    quizRetrain: caseId === "quiz" && retrained && !grey && thr === 0.65 && quiz.aCounted === 8 && quiz.bCounted === 8 && quiz.aFalse === 0 && quiz.bFalse === 0,
  });
  const lv = levels({
    help05: ever.has("help05"), help08: ever.has("help08"), helpClean: ever.has("helpClean"),
    fit4: ever.has("fit4"), fit1: ever.has("fit1"),
    quiz05: ever.has("quiz05"), quiz08: ever.has("quiz08"), quizGrey: ever.has("quizGrey"), quizRetrain: ever.has("quizRetrain"),
  });
  const allDone = lv.l1 && lv.l2 && lv.l3;
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const items = [
    ["l1", s.l1, s.l1d, s.h1, lv.l1],
    ["l2", s.l2, s.l2d, s.h2, lv.l2],
    ["l3", s.l3, s.l3d, s.h3, lv.l3],
  ] as const;
  const now = items.find((x) => !x[4]);

  const reset = () => {
    setCaseId("help"); setThreshold(0.5); setInARow(1); setBytes(4); setRun("second"); setGrey(false); setLower(0.5); setRetrained(false);
  };

  const onCase = (v: CaseId) => {
    setCaseId(v);
    if (v === "quiz") { setThreshold(0.5); setGrey(false); setLower(0.5); }
  };

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.case} value={caseId} options={[["help", s.help], ["quiz", s.quiz]]} onChange={onCase} />
      <label className="lb-row" style={{ display: "grid", gap: 4 }}>
        <span>{s.threshold}: <bdi>{nf2.format(thr)}</bdi></span>
        <input type="range" min={0.3} max={0.95} step={0.05} value={thr} aria-label={s.threshold} onChange={(e) => setThreshold(step5(Number(e.target.value)))} />
      </label>
      {caseId === "help" && <Segmented label={s.inARow} value={String(inARow)} options={[["1", s.r1], ["2", s.r2], ["3", s.r3]]} onChange={(v) => setInARow(Number(v) as InARow)} />}

      {caseId === "help" && (
        <div className="lb-panel" aria-live="polite">
          <p>{s.week}</p>
          <table className="ek-table"><thead><tr><th></th><th className="is-num">1</th><th className="is-num">2</th><th className="is-num">3</th><th className="is-num">4</th><th className="is-num">5</th><th className="is-num">6</th><th className="is-num">7</th></tr></thead>
            <tbody><tr>
              <th></th>
              {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                <td key={d}>
                  {HELP_EVENTS.filter((e) => e.day === d).map((e) => {
                    const on = week.fired[e.id];
                    const miss = e.kind === "help" && !on;
                    const fa = e.kind === "other" && on;
                    const mark = e.kind === "help" ? "●" : "□";
                    return <div key={e.id} title={e.label}>{mark}{fa ? " ✕" : ""}{miss ? " ○" : ""}</div>;
                  })}
                </td>
              ))}
            </tr></tbody>
          </table>
          <table className="ek-table"><tbody>
            <tr><th>{s.caught}</th><td className="is-num"><bdi>{s.of4(nf0.format(week.caught))}</bdi></td></tr>
            <tr><th>{s.misses}</th><td className="is-num"><bdi>{nf0.format(week.misses)}</bdi></td></tr>
            <tr><th>{s.falseAlarms}</th><td className="is-num"><bdi>{nf0.format(week.falseAlarms)}</bdi></td></tr>
          </tbody></table>
        </div>
      )}

      {caseId === "help" && (
        <div className="lb-panel">
          <strong>{s.fit}</strong>
          <Segmented label={s.bytes} value={String(bytes)} options={[["4", s.b4], ["1", s.b1]]} onChange={(v) => setBytes(v === "1" ? 1 : 4)} />
          <Segmented label={s.run} value={run} options={[["tenth", s.tenth], ["second", s.second], ["jolt", s.jolt]]} onChange={setRun} />
          <table className="ek-table"><tbody>
            <tr><th>{s.size}</th><td className="is-num"><bdi>{s.kb(nf0.format(size))}</bdi> — {fits ? s.fits : s.noFit}</td></tr>
            <tr><th>{s.accuracy}</th><td className="is-num"><bdi>{nf0.format(fitAccuracy(bytes))}%</bdi></td></tr>
            <tr><th>{s.battery}</th><td className="is-num"><bdi>{s.days(nf1.format(days))}</bdi></td></tr>
          </tbody></table>
          <p className="lb-note">{s.note}</p>
        </div>
      )}

      {caseId === "quiz" && <>
        <Segmented label={s.grey} value={grey ? "on" : "off"} options={[["off", s.greyOff], ["on", s.greyOn]]} onChange={(v) => { setGrey(v === "on"); if (v === "on") { setThreshold(0.8); setLower(0.5); } }} />
        {grey && (
          <label className="lb-row" style={{ display: "grid", gap: 4 }}>
            <span>{s.lower}: <bdi>{nf2.format(low)}</bdi></span>
            <input type="range" min={0.3} max={thr} step={0.05} value={low} aria-label={s.lower} onChange={(e) => setLower(step5(Number(e.target.value)))} />
          </label>
        )}
        <div className="lb-row">
          <Button size="sm" onClick={() => setRetrained((x) => !x)}>{retrained ? s.undo : s.retrain}</Button>
        </div>
        <div className="lb-panel" aria-live="polite">
          <p><strong>{s.teamA}</strong> {[...QUIZ_CLIPS.filter((c) => c.kind === "clap")].map((c) => <bdi key={c.id}> {nf2.format(retrained ? c.retrained : c.score)}</bdi>)}</p>
          <p><strong>{s.teamB}</strong> {[...QUIZ_CLIPS.filter((c) => c.kind === "knock")].map((c) => <bdi key={c.id}> {nf2.format(retrained ? c.retrained : c.score)}</bdi>)}</p>
          <p><strong>{s.noises}</strong> {[...QUIZ_CLIPS.filter((c) => c.kind === "noiseA" || c.kind === "noiseB")].map((c) => <bdi key={c.id}> {nf2.format(retrained ? c.retrained : c.score)}</bdi>)}</p>
          <table className="ek-table"><thead><tr><th></th><th>{s.teamA}</th><th>{s.teamB}</th></tr></thead>
            <tbody>
              <tr><th>{s.counted}</th><td className="is-num"><bdi>{nf0.format(quiz.aCounted)}</bdi></td><td className="is-num"><bdi>{nf0.format(quiz.bCounted)}</bdi></td></tr>
              <tr><th>{s.missedBuzz}</th><td className="is-num"><bdi>{nf0.format(quiz.aMissed)}</bdi></td><td className="is-num"><bdi>{nf0.format(quiz.bMissed)}</bdi></td></tr>
              <tr><th>{s.falseBuzz}</th><td className="is-num"><bdi>{nf0.format(quiz.aFalse)}</bdi></td><td className="is-num"><bdi>{nf0.format(quiz.bFalse)}</bdi></td></tr>
            </tbody>
          </table>
          {grey && <p>{s.referee}: <bdi>{nf0.format(quiz.referee)}</bdi></p>}
        </div>
      </>}

      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(nf0.format([lv.l1, lv.l2, lv.l3].filter(Boolean).length), nf0.format(3))} items={items.map(([id, name, desc,, done]) => ({ id, name, desc, done }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
