import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../edge-kit";
import type { LabProps } from "../../types";
import {
  type CaseId, type KeepPct, type LearnShow, type PumpPlay,
  CATCH, DRY_RUNS, HOME12_SAMPLE, LINE_DEFAULT, LINE_MAX, LINE_MIN, LINE_STEP,
  NORMAL_WEEK, NOUR_SAMPLE, PUMP_AFTER, TRAIN_ERROR, WORN_BEARING,
  flagged, highestNormal, levels, pumpScore, pumpWarns, warningLine,
} from "./model";

const S = {
  en: {
    intro: "An anomaly is a window unlike the normal ones a detector learned. You can catch a fault without a single example of it, but a harmless change can look unusual too.",
    case: "Case", pump: "Rooftop pump", learn: "Learning normal",
    machine: "Machine", trainOn: "Train on: Normal week",
    normalScores: "Normal scores", highest: "Highest normal",
    line: "Warning line", suggested: "Suggested line", useSuggested: "Use the suggested line",
    playDry: "Play: Running dry", playBearing: "Play: Worn bearing", playPipe: "Play: New pipe fitted (harmless)",
    relearn: "Re-learn normal", undo: "Undo",
    score: "Score", warns: "Warns", quiet: "No warning",
    reading: "How badly the model can copy this window from what it knows of normal.",
    train: "Train on normal", trained: "Training error",
    from: "Threshold from", home9: "Home 9",
    keep: "Keep", keep95: "95%", keep99: "99%",
    showDry: "Dry runs", showBearing: "Worn bearing", showHealthy: "Healthy motors",
    error: "Error", flag: "Flagged", ok: "Below the line",
    catch: "Caught", of: (a: string, b: string) => `${a} of ${b}`,
    home12: "Home 12 (healthy)", nour: "Nour’s motor (healthy)",
    note: "A flag means “unlike training”, not “broken”. Check a flag before you call it a fault.",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "A normal week", l1d: "Read the normal scores, drag the Warning line just above the highest, and play Running dry, Worn bearing and New pipe fitted.",
    l2: "Re-learn normal", l2d: "Press Re-learn normal with a day of the new pipe, and play all three again: both faults should warn, and the new pipe should not.",
    l3: "Learning normal", l3d: "Press Train on normal (error 0.53), set Threshold from to Home 9 and Keep to 95% (line 0.92), show Dry runs, Worn bearing and Healthy motors, then switch Keep to 99%.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Machine: Rooftop pump, Train on: Normal week. The highest normal score is 0.25. Drag the Warning line just above it, then press Play: Running dry (0.58) and Play: Worn bearing (0.74). Play: New pipe fitted (0.45) warns too.",
    h2: "Press Re-learn normal. The new pipe falls to 0.20, the highest normal is 0.27 and the suggested line is 0.37. Play all three: the faults still warn, the new pipe does not.",
    h3: "Case: Learning normal. Press Train on normal and watch the error fall to 0.53. Set Threshold from to Home 9 and Keep to 95% (the line sits at 0.92). Show Dry runs, Worn bearing and Healthy motors, then switch Keep to 99%.",
    win: "A flag means “unlike training”, not “broken”.",
    winBody: "The new pipe warned until the model re-learned that day as normal. On Home 9, the 95th percentile is 0.92: every fault is caught, but two healthy windows from home 12 and all of Nour’s motor are flagged too. At 99% (1.36), home 12 is clear and the faults are still caught.",
    try1: "Choose Machine: Rooftop pump and Train on: Normal week. Read the normal scores and drag the Warning line just above the highest one. Press Play: Running dry and Play: Worn bearing: both cross it. Press Play: New pipe fitted (harmless): it warns too.",
    try2: "Press Re-learn normal with a day of the new pipe, and play all three again. Watch the score bars against the line: both faults should warn, and the normal week and the new pipe should not.",
    try3: "Open Learning normal, press Train on normal and watch the error fall to 0.53, set Threshold from to Home 9 and Keep to 95% (the line sits at 0.92), then show Dry runs, Worn bearing and Healthy motors, and switch Keep to 99%.",
    takeaway: "Learn only normal, and set the warning line from normal windows the model never trained on. A flag is “unlike training”: check a new motor or a new pipe before you call it a fault.",
  },
  ar: {
    intro: "الحالة الشاذّة نافذة تختلف عن النوافذ الطبيعية التي تعلّمها الكاشف. يمكنك رصد عطل بلا مثال واحد عليه، لكن تغييرًا غير ضار قد يبدو غير مألوف هو أيضًا.",
    case: "الحالة", pump: "مضخة السطح", learn: "تعلّم العادي",
    machine: "الآلة", trainOn: "درّب على: أسبوع طبيعي",
    normalScores: "الدرجات الطبيعية", highest: "أعلى درجة طبيعية",
    line: "حد الإنذار", suggested: "الحد المقترح", useSuggested: "استخدم الحد المقترح",
    playDry: "شغّل: التشغيل على الجاف", playBearing: "شغّل: محمل متآكل", playPipe: "شغّل: تركيب ماسورة جديدة (غير ضار)",
    relearn: "أعِد تعلّم الطبيعي", undo: "تراجع",
    score: "الدرجة", warns: "ينذر", quiet: "لا إنذار",
    reading: "مدى سوء نسخ النموذج لهذه النافذة مما يعرفه عن الطبيعي.",
    train: "درّب على العادي", trained: "خطأ التدريب",
    from: "الحد من", home9: "البيت 9",
    keep: "احتفظ بـ", keep95: "95٪", keep99: "99٪",
    showDry: "التشغيل دون ماء", showBearing: "المحمل المتآكل", showHealthy: "الموتورات السليمة",
    error: "الخطأ", flag: "معلَّم", ok: "تحت الحد",
    catch: "المصاب", of: (a: string, b: string) => `${a} من ${b}`,
    home12: "البيت 12 (سليم)", nour: "موتور نور (سليم)",
    note: "العلامة تعني «مختلف عن التدريب» لا «معطوب». راجع العلامة قبل أن تسميها عطلًا.",
    levels: "المستويات", progress: (a: string, b: string) => `${a} من ${b} أُنجز`,
    l1: "أسبوع طبيعي", l1d: "اقرأ الدرجات الطبيعية، واسحب حد الإنذار إلى ما فوق أعلاها بقليل، وشغّل التشغيل على الجاف والمحمل المتآكل والماسورة الجديدة.",
    l2: "أعِد تعلّم الطبيعي", l2d: "اضغط أعِد تعلّم الطبيعي بيوم فيه الماسورة الجديدة، وشغّل الثلاثة من جديد: يجب أن ينذر العطلان، وألا تنذر الماسورة الجديدة.",
    l3: "تعلّم العادي", l3d: "اضغط درّب على العادي (الخطأ 0.53)، واضبط الحد من على البيت 9 واحتفظ بـ 95٪ (الخط 0.92)، واعرض التشغيل دون ماء والمحمل المتآكل والموتورات السليمة، ثم بدّل إلى 99٪.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "الآلة: مضخة السطح، درّب على: أسبوع طبيعي. أعلى درجة طبيعية 0.25. اسحب حد الإنذار إلى ما فوقها بقليل، ثم اضغط شغّل: التشغيل على الجاف (0.58) وشغّل: محمل متآكل (0.74). شغّل: تركيب ماسورة جديدة (0.45) ينذر هو أيضًا.",
    h2: "اضغط أعِد تعلّم الطبيعي. تنخفض الماسورة الجديدة إلى 0.20، وأعلى طبيعي 0.27 والحد المقترح 0.37. شغّل الثلاثة: العطلان ما زالا ينذران، والماسورة الجديدة لا.",
    h3: "الحالة: تعلّم العادي. اضغط درّب على العادي وراقب الخطأ ينخفض إلى 0.53. اضبط الحد من على البيت 9 واحتفظ بـ 95٪ (يقف الخط عند 0.92). اعرض التشغيل دون ماء والمحمل المتآكل والموتورات السليمة، ثم بدّل احتفظ بـ إلى 99٪.",
    win: "العلامة تعني «مختلف عن التدريب» لا «معطوب».",
    winBody: "أنذرت الماسورة الجديدة إلى أن أعاد النموذج تعلّم ذلك اليوم كطبيعي. وعلى البيت 9، المئين 95 هو 0.92: يُصاب كل عطل، لكن نافذتين سليمتين من البيت 12 وكل موتور نور تُعلَّم أيضًا. وعند 99٪ (1.36) يصفو البيت 12 وما زالت الأعطال تُصاب.",
    try1: "اختر «الآلة: مضخة السطح» و«درّب على: أسبوع طبيعي». اقرأ الدرجات الطبيعية، واسحب «حد الإنذار» إلى ما فوق أعلاها بقليل. اضغط «شغّل: التشغيل على الجاف» و«شغّل: محمل متآكل»: كلاهما يتجاوزه. اضغط «شغّل: تركيب ماسورة جديدة (غير ضار)»: ينذر هو أيضًا.",
    try2: "اضغط «أعِد تعلّم الطبيعي» بيوم فيه الماسورة الجديدة، وشغّل الثلاثة من جديد. راقب أشرطة الدرجات أمام الحد: يجب أن ينذر العطلان، وألا ينذر الأسبوع الطبيعي ولا الماسورة الجديدة.",
    try3: "افتح «تعلّم العادي»، واضغط «درّب على العادي» وراقب الخطأ ينخفض إلى 0.53، واضبط «الحد من» على «البيت 9» و«احتفظ بـ» على 95٪ (يقف الخط عند 0.92)، ثم اعرض «التشغيل دون ماء» و«المحمل المتآكل» و«الموتورات السليمة»، وبدّل «احتفظ بـ» إلى 99٪.",
    takeaway: "تعلّم الطبيعي فقط، واضبط حد الإنذار من نوافذ طبيعية لم يتدرّب عليها النموذج. والعلامة تعني «مختلف عن التدريب»: راجع موتورًا جديدًا أو ماسورة جديدة قبل أن تسميها عطلًا.",
  },
};

export default function AnomalyLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf0 = useMemo(() => numberFormat(lang, 0), [lang]);
  const nf2 = useMemo(() => numberFormat(lang, 2), [lang]);

  const [caseId, setCaseId] = useState<CaseId>("pump");
  const [line, setLine] = useState(LINE_DEFAULT);
  const [relearned, setRelearned] = useState(false);
  const [play, setPlay] = useState<PumpPlay>("none");
  const [trained, setTrained] = useState(false);
  const [keep, setKeep] = useState<KeepPct>(95);
  const [show, setShow] = useState<LearnShow>("none");

  const high = relearned ? PUMP_AFTER.highestNormal : highestNormal(NORMAL_WEEK);
  const suggested = relearned ? PUMP_AFTER.suggested : undefined;
  const justAbove = line > high && line <= high + 0.1;
  const current = play === "none" ? null : pumpScore(play, relearned);
  const warns = play === "none" ? false : pumpWarns(play, relearned, line);
  const learnLine = warningLine(keep);

  const ever = useEver({
    readWeek: caseId === "pump",
    setAboveHighest: caseId === "pump" && !relearned && justAbove,
    playedDry: caseId === "pump" && !relearned && play === "dry" && warns,
    playedBearing: caseId === "pump" && !relearned && play === "bearing" && warns,
    playedPipe: caseId === "pump" && !relearned && play === "pipe" && warns,
    relearned,
    dryAfter: caseId === "pump" && relearned && play === "dry" && warns,
    bearingAfter: caseId === "pump" && relearned && play === "bearing" && warns,
    pipeQuiet: caseId === "pump" && relearned && play === "pipe" && !warns,
    trained,
    line95: trained && keep === 95 && learnLine === 0.92,
    showedDry: trained && show === "dry",
    showedBearing: trained && show === "bearing",
    showedHealthy: trained && show === "healthy",
    line99: trained && keep === 99 && learnLine === 1.36,
  });
  const lv = levels({
    readWeek: ever.has("readWeek"), setAboveHighest: ever.has("setAboveHighest"),
    playedDry: ever.has("playedDry"), playedBearing: ever.has("playedBearing"), playedPipe: ever.has("playedPipe"),
    relearned: ever.has("relearned"), dryAfter: ever.has("dryAfter"), bearingAfter: ever.has("bearingAfter"), pipeQuiet: ever.has("pipeQuiet"),
    trained: ever.has("trained"), line95: ever.has("line95"), showedDry: ever.has("showedDry"),
    showedBearing: ever.has("showedBearing"), showedHealthy: ever.has("showedHealthy"), line99: ever.has("line99"),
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
    setCaseId("pump"); setLine(LINE_DEFAULT); setRelearned(false); setPlay("none");
    setTrained(false); setKeep(95); setShow("none");
  };

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.case} value={caseId} options={[["pump", s.pump], ["learn", s.learn]]} onChange={setCaseId} />

      {caseId === "pump" && <>
        <p className="lb-note">{s.machine}: {s.pump}. {s.trainOn}.</p>
        <div className="lb-panel">
          <strong>{s.normalScores}</strong>
          <p><bdi>{NORMAL_WEEK.map((n) => nf2.format(n)).join(", ")}</bdi></p>
          <p>{s.highest}: <bdi>{nf2.format(high)}</bdi>{suggested !== undefined && <>; {s.suggested}: <bdi>{nf2.format(suggested)}</bdi></>}</p>
        </div>
        <label className="lb-row" style={{ display: "grid", gap: 4 }}>
          <span>{s.line}: <bdi>{nf2.format(line)}</bdi></span>
          <input type="range" min={LINE_MIN} max={LINE_MAX} step={LINE_STEP} value={line} aria-label={s.line} onChange={(e) => setLine(Number(e.target.value))} />
        </label>
        {suggested !== undefined && <div className="lb-row"><Button size="sm" variant="ghost" onClick={() => setLine(suggested)}>{s.useSuggested}</Button></div>}
        <div className="lb-row" style={{ flexWrap: "wrap", gap: 6 }}>
          <Button size="sm" variant={play === "dry" ? "primary" : "ghost"} onClick={() => setPlay("dry")}>{s.playDry}</Button>
          <Button size="sm" variant={play === "bearing" ? "primary" : "ghost"} onClick={() => setPlay("bearing")}>{s.playBearing}</Button>
          <Button size="sm" variant={play === "pipe" ? "primary" : "ghost"} onClick={() => setPlay("pipe")}>{s.playPipe}</Button>
          <Button size="sm" onClick={() => { setRelearned((x) => !x); setPlay("none"); }}>{relearned ? s.undo : s.relearn}</Button>
        </div>
        {current !== null && (
          <div className="lb-panel" aria-live="polite">
            <p>{s.score}: <bdi>{nf2.format(current)}</bdi> — {warns ? s.warns : s.quiet}</p>
            <div className="ek-split" aria-hidden>
              <span className="is-a" style={{ inlineSize: `${Math.min(100, Math.round(current * 100))}%` }} />
              <span className="is-b" style={{ inlineSize: `${Math.max(0, 100 - Math.round(current * 100))}%` }} />
            </div>
            <p className="lb-note">{s.line} <bdi>{nf2.format(line)}</bdi>. {s.reading}</p>
          </div>
        )}
      </>}

      {caseId === "learn" && <>
        <div className="lb-row"><Button size="sm" onClick={() => setTrained(true)}>{s.train}</Button></div>
        {trained && (
          <>
            <div className="lb-panel"><p>{s.trained}: <bdi>{nf2.format(TRAIN_ERROR)}</bdi></p></div>
            <Segmented label={s.from} value="home9" options={[["home9", s.home9]]} onChange={() => undefined} />
            <Segmented label={s.keep} value={String(keep)} options={[["95", s.keep95], ["99", s.keep99]]} onChange={(v) => setKeep(Number(v) as KeepPct)} />
            <div className="lb-panel">
              <p>{s.line}: <bdi>{nf2.format(learnLine)}</bdi></p>
              <p className="lb-note">{s.reading}</p>
            </div>
            <Segmented label={s.error} value={show} options={[["dry", s.showDry], ["bearing", s.showBearing], ["healthy", s.showHealthy]]} onChange={setShow} />
            {show === "dry" && (
              <table className="ek-table"><tbody>
                {DRY_RUNS.map((n, i) => (
                  <tr key={i}><th>{s.showDry} {nf0.format(i + 1)}</th><td className="is-num"><bdi>{nf2.format(n)}</bdi> — {flagged(n, learnLine) ? s.flag : s.ok}</td></tr>
                ))}
                <tr className="is-on"><th>{s.catch}</th><td className="is-num"><bdi>{s.of(nf0.format(CATCH.dry[0]), nf0.format(CATCH.dry[1]))}</bdi></td></tr>
              </tbody></table>
            )}
            {show === "bearing" && (
              <table className="ek-table"><tbody>
                {WORN_BEARING.map((n, i) => (
                  <tr key={i}><th>{s.showBearing} {nf0.format(i + 1)}</th><td className="is-num"><bdi>{nf2.format(n)}</bdi> — {flagged(n, learnLine) ? s.flag : s.ok}</td></tr>
                ))}
                <tr className="is-on"><th>{s.catch}</th><td className="is-num"><bdi>{s.of(nf0.format(CATCH.bearing[0]), nf0.format(CATCH.bearing[1]))}</bdi></td></tr>
              </tbody></table>
            )}
            {show === "healthy" && (
              <table className="ek-table"><tbody>
                <tr><th>{s.home12}</th><td className="is-num"><bdi>{nf2.format(HOME12_SAMPLE)}</bdi> — {flagged(HOME12_SAMPLE, learnLine) ? s.flag : s.ok} (<bdi>{s.of(nf0.format(keep === 95 ? CATCH.home12_95[0] : CATCH.home12_99[0]), nf0.format(20))}</bdi>)</td></tr>
                <tr><th>{s.nour}</th><td className="is-num"><bdi>{nf2.format(NOUR_SAMPLE)}</bdi> — {flagged(NOUR_SAMPLE, learnLine) ? s.flag : s.ok} (<bdi>{s.of(nf0.format(CATCH.nour[0]), nf0.format(CATCH.nour[1]))}</bdi>)</td></tr>
              </tbody></table>
            )}
            <p className="lb-note">{s.note}</p>
          </>
        )}
      </>}

      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(nf0.format([lv.l1, lv.l2, lv.l3].filter(Boolean).length), nf0.format(3))} items={items.map(([id, name, desc,, done]) => ({ id, name, desc, done }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
