import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS } from "../../kit/strings";
import { Figure, Hint, Levels, numberFormat, useEver, Win } from "../../edge-kit";
import type { LabProps } from "../../types";
import {
  type CaseId, type ClipId, type Keep, type SignalId, type SoundStep, type TrainState,
  CLIPS, DEFAULT_FRAME_MS, DEFAULT_HOP_MS, FRAME_MS_OPTIONS, HOP_MS_OPTIONS, INITIAL_TRAIN, LINE, TIMER_CLIPS,
  aboveLine, clipScore, detectionTimes, fieldCounts, fieldOverall, groupPct, levels, picture, spectrogramShape, streamResult,
} from "./model";

const CLIP_LABEL: Record<ClipId, "timerMum" | "timerDad" | "timerSister" | "timerGrandpa" | "tamer" | "other" | "kettle" | "tv" | "street"> = {
  timerMum: "timerMum", timerDad: "timerDad", timerSister: "timerSister", timerGrandpa: "timerGrandpa",
  tamer: "tamer", other: "other", kettle: "kettle", tv: "tv", street: "street",
};

const S = {
  en: {
    intro: "A spectrogram is a small picture of sound. Teach a kitchen phone the word “timer”, fix the near-miss “Tamer”, then see how a stream of scores becomes a detection.",
    case: "Case", timer: "Kitchen timer", sound: "From sound to a spectrogram",
    clip: "Clip", timerMum: "timer (Mum)", timerDad: "timer (Dad)", timerSister: "timer (sister)", timerGrandpa: "timer (grandfather)",
    tamer: "Tamer", other: "Other words", kettle: "Kettle", tv: "TV", street: "Street",
    test: "Test", addTamer: "Add 40 “Tamer” clips to Other words", trainAgain: "Train again", addNoise: "Add kitchen noise",
    undo: "Undo", score: "Score", line: "Line", above: "above the line", below: "below the line",
    fires: "fires", silent: "stays silent",
    field: "Field test", hideField: "Hide the field test", runField: "Run the field test",
    addChildren: "Add 30 recordings from children (with consent)", addOlder: "Add 30 from older adults (with consent)",
    adults: "Adults", children: "Children", older: "Older adults", overall: "Overall", of: (a: string, b: string) => `${a} of ${b}`,
    pct: (n: string) => `${n}%`,
    step: "Step", picture: "Picture", stream: "Stream",
    signal: "Signal", motorNormal: "Water motor (normal)", motorDry: "Water motor (dry)",
    frame: "Frame", hop: "Hop", ms: (n: string) => `${n} ms`,
    keep: "Keep", bands: "40 bands", mfccs: "10 MFCCs",
    shape: "Shape", shapeLine: (f: string, b: string, n: string) => `${f} × ${b} = ${n}`,
    draw: "Show the picture",
    threshold: "Threshold", smooth: "Smooth over", quiet: "Quiet after a detection",
    quietUnit: (n: string) => `${n} s`,
    taught: "Model taught that “Ya Mohamed” is not the word",
    detections: "Detections", trueDet: "Keywords caught", fa: "False accepts", fr: "False rejects", perHour: "False accepts an hour",
    dots: "Detections in one minute of lab sound (red dots).",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Kitchen timer", l1d: "Test Tamer (0.81, above the 0.75 line). Add 40 Tamer clips to Other words, train again, and test both words. Add kitchen noise and test timer once more.",
    l2: "Field test", l2d: "Run the field test (35 of 48, 73%). Add 30 recordings from children and 30 from older adults, train again, and run it again.",
    l3: "From sound to a spectrogram", l3d: "Change Frame and Hop and read the shape line, keep 10 MFCCs, compare the dry motor, then on Stream try Threshold 0.5, Quiet 1 s, Smooth 5, Threshold 0.8, and teach “Ya Mohamed”.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Case: Kitchen timer. Tap timer (Mum), then Tamer, and press Test: Tamer scores 0.81. Press Add 40 “Tamer” clips to Other words, then Train again, and test both words. Then Add kitchen noise and test timer again.",
    h2: "Open Field test, press Run the field test and read each group. Add 30 recordings from children (with consent) and 30 from older adults (with consent), Train again, and run the field test again.",
    h3: "Case: From sound to a spectrogram. Pick Water motor (normal), change Frame and Hop, and read the shape line, then Keep: 10 MFCCs and compare Water motor (dry). Open Stream at Threshold 0.5, Smooth over 1 and Quiet 0 (161 detections), then Quiet 1 s, Smooth 5, Threshold 0.8, and turn on the “Ya Mohamed” switch.",
    win: "A near-miss and a hidden group both need better data.",
    winBody: "Tamer scored 0.81 until 40 clips went into Other words; timer stayed above the line, even with the kettle on. The overall 73% hid a group at 56%. A quiet time, smoothing and a fair “other words” class turn 161 detections into a clean yes or no.",
    try1: "Choose the case Kitchen timer. Tap the clip timer (Mum), then Tamer, and compare the two spectrograms. Press Test: Tamer scores 0.81, above the 0.75 line. Press Add 40 “Tamer” clips to Other words, then Train again, and test both words. Then press Add kitchen noise and test timer once more.",
    try2: "Choose the case Kitchen timer and open Field test. Press Run the field test and read each group’s result. Press Add 30 recordings from children (with consent) and Add 30 from older adults (with consent), then Train again, and run the field test again.",
    try3: "Open From sound to a spectrogram. Pick Water motor (normal), change Frame and Hop, and read the shape line, then Keep: 10 MFCCs and compare Water motor (dry). Open Step Stream, at Threshold 0.5, Smooth over 1 and Quiet 0 (161 detections). Set Quiet after a detection to 1 s, then Smooth over to 5; then try Threshold 0.8, and turn on Model taught that “Ya Mohamed” is not the word.",
    takeaway: "A spectrogram is a small picture of one second of sound. A keyword spotter needs the word, other words (including near-misses) and the room’s noise, and a field test by group, not only an overall score.",
  },
  ar: {
    intro: "المخطط الطيفي صورة صغيرة للصوت. علّم هاتف المطبخ كلمة «تايمر»، وأصلح الكلمة الشبيهة «تامر»، ثم انظر كيف يصبح بثّ الدرجات رصدًا.",
    case: "الحالة", timer: "مؤقّت المطبخ", sound: "من الصوت إلى المخطط الطيفي",
    clip: "المقطع", timerMum: "تايمر (الأم)", timerDad: "تايمر (الأب)", timerSister: "تايمر (الأخت)", timerGrandpa: "تايمر (الجد)",
    tamer: "تامر", other: "الكلمات الأخرى", kettle: "الغلاية", tv: "التلفزيون", street: "الشارع",
    test: "اختبر", addTamer: "أضف 40 مقطعًا لتامر إلى الكلمات الأخرى", trainAgain: "درّب من جديد", addNoise: "أضف ضوضاء المطبخ",
    undo: "تراجع", score: "الدرجة", line: "الحد", above: "فوق الحد", below: "تحت الحد",
    fires: "يشغّل", silent: "يلزم الصمت",
    field: "الاختبار الميداني", hideField: "أخفِ الاختبار الميداني", runField: "شغّل الاختبار الميداني",
    addChildren: "أضف 30 تسجيلًا من أطفال (بموافقة)", addOlder: "أضف 30 من كبار السن (بموافقة)",
    adults: "البالغون", children: "الأطفال", older: "كبار السن", overall: "الإجمالي", of: (a: string, b: string) => `${a} من ${b}`,
    pct: (n: string) => `${n}٪`,
    step: "الخطوة", picture: "الصورة", stream: "البث",
    signal: "الإشارة", motorNormal: "موتور المياه (عادي)", motorDry: "موتور المياه (جاف)",
    frame: "الإطار", hop: "الإزاحة", ms: (n: string) => `${n} ملث`,
    keep: "احتفظ بـ", bands: "40 نطاقًا", mfccs: "10 MFCCs",
    shape: "الشكل", shapeLine: (f: string, b: string, n: string) => `${f} × ${b} = ${n}`,
    draw: "أظهر الصورة",
    threshold: "الحد", smooth: "التنعيم على", quiet: "الهدوء بعد الرصد",
    quietUnit: (n: string) => `${n} ث`,
    taught: "نموذج تعلّم أن «يا محمد» ليست الكلمة",
    detections: "الرصدات", trueDet: "الكلمات المصابة", fa: "القبول الكاذب", fr: "الرفض الكاذب", perHour: "قبول كاذب في الساعة",
    dots: "الرصدات في دقيقة من صوت المختبر (نقاط حمراء).",
    levels: "المستويات", progress: (a: string, b: string) => `${a} من ${b} أُنجز`,
    l1: "مؤقّت المطبخ", l1d: "اختبر تامر (0.81، فوق الحد 0.75). أضف 40 مقطعًا لتامر إلى الكلمات الأخرى، ودرّب من جديد، واختبر الكلمتين. أضف ضوضاء المطبخ واختبر تايمر مرة أخرى.",
    l2: "الاختبار الميداني", l2d: "شغّل الاختبار الميداني (35 من 48، 73٪). أضف 30 تسجيلًا من أطفال و30 من كبار السن، ودرّب من جديد، وشغّله مرة أخرى.",
    l3: "من الصوت إلى المخطط الطيفي", l3d: "غيّر الإطار والإزاحة واقرأ سطر الشكل، واحتفظ بـ 10 MFCCs، وقارن الموتور الجاف، ثم في البث جرّب الحد 0.5 والهدوء 1 ث والتنعيم 5 والحد 0.8 وتعليم «يا محمد».",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "الحالة: مؤقّت المطبخ. انقر تايمر (الأم) ثم تامر، واضغط اختبر: تحصل تامر على 0.81. اضغط أضف 40 مقطعًا لتامر إلى الكلمات الأخرى، ثم درّب من جديد، واختبر الكلمتين. ثم أضف ضوضاء المطبخ واختبر تايمر مرة أخرى.",
    h2: "افتح الاختبار الميداني، واضغط شغّل الاختبار الميداني واقرأ كل مجموعة. أضف 30 تسجيلًا من أطفال (بموافقة) و30 من كبار السن (بموافقة)، ودرّب من جديد، وشغّل الاختبار الميداني مرة أخرى.",
    h3: "الحالة: من الصوت إلى المخطط الطيفي. اختر موتور المياه (عادي)، وغيّر الإطار والإزاحة، واقرأ سطر الشكل، ثم احتفظ بـ: 10 MFCCs وقارن موتور المياه (جاف). افتح البث على الحد 0.5 والتنعيم على 1 والهدوء 0 (161 رصدًا)، ثم الهدوء 1 ث، والتنعيم 5، والحد 0.8، وشغّل مفتاح «يا محمد».",
    win: "الكلمة الشبيهة والمجموعة المخفية كلتاهما تحتاجان بيانات أفضل.",
    winBody: "حصلت تامر على 0.81 إلى أن دخلت 40 مقطعًا إلى الكلمات الأخرى؛ وبقيت تايمر فوق الحد حتى والغلّاية تعمل. والنتيجة الإجمالية 73٪ أخفت مجموعة عند 56٪. والهدوء والتنعيم وفئة منصفة للكلمات الأخرى تحوّل 161 رصدًا إلى نعم أو لا نظيفة.",
    try1: "اختر الحالة «مؤقّت المطبخ». انقر المقطع «تايمر (الأم)» ثم «تامر»، وقارن بين المخططين الطيفيين. اضغط «اختبر»: تحصل «تامر» على 0.81، فوق الحد 0.75. اضغط «أضف 40 مقطعًا لتامر إلى الكلمات الأخرى»، ثم «درّب من جديد»، واختبر الكلمتين. ثم اضغط «أضف ضوضاء المطبخ» واختبر «تايمر» مرة أخرى.",
    try2: "اختر الحالة «مؤقّت المطبخ» وافتح «الاختبار الميداني». اضغط «شغّل الاختبار الميداني» واقرأ نتيجة كل مجموعة. اضغط «أضف 30 تسجيلًا من أطفال (بموافقة)» و«أضف 30 من كبار السن (بموافقة)»، ثم «درّب من جديد»، وشغّل الاختبار الميداني مرة أخرى.",
    try3: "افتح «من الصوت إلى المخطط الطيفي». اختر «موتور المياه (عادي)»، وغيّر «الإطار» و«الإزاحة»، واقرأ سطر الشكل، ثم «احتفظ بـ: 10 MFCCs» وقارن «موتور المياه (جاف)». افتح خطوة «البث»، على «الحد» 0.5 و«التنعيم على» 1 و«الهدوء» 0 (161 رصدًا). اضبط «الهدوء بعد الرصد» على ثانية واحدة، ثم «التنعيم على» على 5؛ ثم جرّب «الحد» 0.8، وشغّل «نموذج تعلّم أن «يا محمد» ليست الكلمة».",
    takeaway: "المخطط الطيفي صورة صغيرة لثانية من الصوت. ورصد الكلمة المفتاحية يحتاج الكلمة والكلمات الأخرى (ومنها الشبيهة) وضوضاء المكان، واختبارًا ميدانيًا حسب المجموعة لا درجة إجمالية فقط.",
  },
};

function SpectrogramFigure({ grid, label }: { grid: number[][]; label: string }) {
  const frames = grid.length, bands = grid[0]?.length ?? 0;
  return (
    <Figure label={label} viewBox={`0 0 ${frames} ${bands}`}>
      {grid.map((row, t) => row.map((v, b) => {
        const g = Math.round(255 * (1 - v));
        return <rect key={`${t}-${b}`} x={t} y={bands - 1 - b} width={1} height={1} fill={`rgb(${g},${g},${g})`} />;
      }))}
    </Figure>
  );
}

export default function SpectrogramLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf0 = useMemo(() => numberFormat(lang, 0), [lang]);
  const nf1 = useMemo(() => numberFormat(lang, 1), [lang]);
  const nf2 = useMemo(() => numberFormat(lang, 2), [lang]);

  const [caseId, setCaseId] = useState<CaseId>("timer");
  const [clip, setClip] = useState<ClipId>("timerMum");
  const [train, setTrain] = useState<TrainState>(INITIAL_TRAIN);
  const [tested, setTested] = useState(false);
  const [fieldOpen, setFieldOpen] = useState(false);
  const [addedChildren, setAddedChildren] = useState(false);
  const [addedOlder, setAddedOlder] = useState(false);
  const [fieldTrained, setFieldTrained] = useState(false);
  const [fieldRuns, setFieldRuns] = useState(0);
  const [lastFieldBalanced, setLastFieldBalanced] = useState<boolean | null>(null);

  const [soundStep, setSoundStep] = useState<SoundStep>("picture");
  const [signal, setSignal] = useState<SignalId>("motorNormal");
  const [frameMs, setFrameMs] = useState(DEFAULT_FRAME_MS);
  const [hopMs, setHopMs] = useState(DEFAULT_HOP_MS);
  const [keep, setKeep] = useState<Keep>("bands");
  const [drawn, setDrawn] = useState(false);
  const [threshold, setThreshold] = useState(0.5);
  const [smooth, setSmooth] = useState(1);
  const [quietS, setQuietS] = useState(0);
  const [taught, setTaught] = useState(false);

  const score = clipScore(clip, train);
  const high = aboveLine(clip, train);
  const shape = spectrogramShape(frameMs, hopMs, keep);
  const stream = streamResult(threshold, smooth, quietS, taught);
  const field = lastFieldBalanced === null ? null : fieldCounts(lastFieldBalanced);
  const overall = field ? fieldOverall(field) : null;
  const balancedNow = addedChildren && addedOlder && fieldTrained;

  const ever = useEver({
    seenTimerClip: caseId === "timer" && TIMER_CLIPS.has(clip),
    seenTamerClip: caseId === "timer" && clip === "tamer",
    testedTamerHigh: caseId === "timer" && tested && clip === "tamer" && score === 0.81,
    addedTamer: train.tamerAdded,
    trainedTamer: train.tamerAdded && train.trained,
    testedTamerLow: caseId === "timer" && tested && clip === "tamer" && score === 0.22,
    testedTimerAfter: caseId === "timer" && tested && TIMER_CLIPS.has(clip) && train.trained && score === 0.92,
    addedNoise: train.kitchenNoise,
    testedTimerNoise: caseId === "timer" && tested && TIMER_CLIPS.has(clip) && train.kitchenNoise && score >= LINE,
    fieldFirst: lastFieldBalanced === false && fieldRuns >= 1,
    addedChildren, addedOlder, fieldTrained,
    fieldAgain: lastFieldBalanced === true && fieldRuns >= 1,
    seenShape: caseId === "sound",
    changedFrameHop: caseId === "sound" && (frameMs !== DEFAULT_FRAME_MS || hopMs !== DEFAULT_HOP_MS),
    seenMfcc: caseId === "sound" && keep === "mfcc",
    seenDry: caseId === "sound" && signal === "motorDry",
    stream161: caseId === "sound" && soundStep === "stream" && stream.detections === 161,
    streamQuiet: caseId === "sound" && soundStep === "stream" && stream.detections === 18,
    streamSmooth: caseId === "sound" && soundStep === "stream" && stream.falseAccepts === 4 && stream.trueDetects === 10,
    stream08: caseId === "sound" && soundStep === "stream" && stream.falseAccepts === 0 && stream.falseRejects === 4,
    streamTaught: caseId === "sound" && soundStep === "stream" && taught && stream.falseAccepts === 0 && stream.falseRejects === 0,
  });
  const lv = levels({
    seenTimerClip: ever.has("seenTimerClip"), seenTamerClip: ever.has("seenTamerClip"), testedTamerHigh: ever.has("testedTamerHigh"),
    addedTamer: ever.has("addedTamer"), trainedTamer: ever.has("trainedTamer"), testedTamerLow: ever.has("testedTamerLow"),
    testedTimerAfter: ever.has("testedTimerAfter"), addedNoise: ever.has("addedNoise"), testedTimerNoise: ever.has("testedTimerNoise"),
    fieldFirst: ever.has("fieldFirst"), addedChildren: ever.has("addedChildren"), addedOlder: ever.has("addedOlder"),
    fieldTrained: ever.has("fieldTrained"), fieldAgain: ever.has("fieldAgain"),
    seenShape: ever.has("seenShape"), changedFrameHop: ever.has("changedFrameHop"), seenMfcc: ever.has("seenMfcc"), seenDry: ever.has("seenDry"),
    stream161: ever.has("stream161"), streamQuiet: ever.has("streamQuiet"), streamSmooth: ever.has("streamSmooth"),
    stream08: ever.has("stream08"), streamTaught: ever.has("streamTaught"),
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
    setCaseId("timer"); setClip("timerMum"); setTrain(INITIAL_TRAIN); setTested(false);
    setFieldOpen(false); setAddedChildren(false); setAddedOlder(false); setFieldTrained(false);
    setFieldRuns(0); setLastFieldBalanced(null);
    setSoundStep("picture"); setSignal("motorNormal"); setFrameMs(DEFAULT_FRAME_MS); setHopMs(DEFAULT_HOP_MS);
    setKeep("bands"); setDrawn(false); setThreshold(0.5); setSmooth(1); setQuietS(0); setTaught(false);
  };

  const clipLabel = s[CLIP_LABEL[clip]];
  const timerGrid = picture(clip, DEFAULT_FRAME_MS, DEFAULT_HOP_MS, "bands");
  const motorGrid = picture(signal, frameMs, hopMs, keep);
  const times = detectionTimes(stream);

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.case} value={caseId} options={[["timer", s.timer], ["sound", s.sound]]} onChange={setCaseId} />

      {caseId === "timer" && <>
        <div className="lb-row" style={{ flexWrap: "wrap", gap: 6 }}>
          {CLIPS.map((id) => (
            <Button key={id} size="sm" variant={clip === id ? "primary" : "ghost"} onClick={() => { setClip(id); setTested(false); }}>{s[CLIP_LABEL[id]]}</Button>
          ))}
        </div>
        <SpectrogramFigure grid={timerGrid} label={clipLabel} />
        <div className="lb-row" style={{ flexWrap: "wrap", gap: 6 }}>
          <Button size="sm" onClick={() => setTested(true)}>{s.test}</Button>
          <Button size="sm" variant="ghost" onClick={() => { setTrain((t) => ({ ...t, tamerAdded: !t.tamerAdded ? true : t.tamerAdded && !t.trained && !t.kitchenNoise ? false : t.tamerAdded })); setTested(false); }}>{train.tamerAdded ? `${s.addTamer} ✓` : s.addTamer}</Button>
          <Button size="sm" variant="ghost" onClick={() => { if (train.tamerAdded) setTrain((t) => ({ ...t, trained: !t.trained })); setTested(false); }}>{s.trainAgain}</Button>
          <Button size="sm" variant="ghost" onClick={() => { setTrain((t) => ({ ...t, kitchenNoise: !t.kitchenNoise })); setTested(false); }}>{train.kitchenNoise ? `${s.addNoise} ✓` : s.addNoise}</Button>
        </div>
        {tested && (
          <div className="lb-panel" aria-live="polite">
            <p>{s.score}: <bdi>{nf2.format(score)}</bdi> — {high ? s.above : s.below} ({high ? s.fires : s.silent})</p>
            <div style={{ position: "relative" }}>
              <div className="ek-split" aria-hidden>
                <span className="is-a" style={{ inlineSize: `${Math.min(100, Math.round(score * 100))}%` }} />
                <span className="is-b" style={{ inlineSize: `${Math.max(0, 100 - Math.round(score * 100))}%` }} />
              </div>
              <p className="lb-note">{s.line} <bdi>{nf2.format(LINE)}</bdi></p>
            </div>
          </div>
        )}
        <div className="lb-row">
          <Button size="sm" variant="ghost" onClick={() => setFieldOpen((x) => !x)}>{fieldOpen ? s.hideField : s.field}</Button>
        </div>
        {fieldOpen && (
          <div className="lb-panel">
            <div className="lb-row" style={{ flexWrap: "wrap", gap: 6 }}>
              <Button size="sm" onClick={() => { setLastFieldBalanced(balancedNow); setFieldRuns((n) => n + 1); }}>{s.runField}</Button>
              <Button size="sm" variant="ghost" onClick={() => setAddedChildren((x) => !x)}>{addedChildren ? `${s.addChildren} ✓` : s.addChildren}</Button>
              <Button size="sm" variant="ghost" onClick={() => setAddedOlder((x) => !x)}>{addedOlder ? `${s.addOlder} ✓` : s.addOlder}</Button>
              <Button size="sm" variant="ghost" onClick={() => setFieldTrained((x) => !x)}>{s.trainAgain}</Button>
            </div>
            {field && overall && (
              <table className="ek-table"><tbody>
                {([[s.adults, field.adults], [s.children, field.children], [s.older, field.older]] as const).map(([label, pair]) => (
                  <tr key={label}><th>{label}</th><td className="is-num"><bdi>{s.of(nf0.format(pair[0]), nf0.format(pair[1]))}</bdi> (<bdi>{s.pct(nf0.format(groupPct(pair)))}</bdi>)</td></tr>
                ))}
                <tr className="is-on"><th>{s.overall}</th><td className="is-num"><bdi>{s.of(nf0.format(overall.right), nf0.format(overall.total))}</bdi> (<bdi>{s.pct(nf0.format(overall.pct))}</bdi>)</td></tr>
              </tbody></table>
            )}
          </div>
        )}
      </>}

      {caseId === "sound" && <>
        <Segmented label={s.step} value={soundStep} options={[["picture", s.picture], ["stream", s.stream]]} onChange={setSoundStep} />
        {soundStep === "picture" && <>
          <Segmented label={s.signal} value={signal} options={[["motorNormal", s.motorNormal], ["motorDry", s.motorDry]]} onChange={setSignal} />
          <Segmented label={s.frame} value={String(frameMs)} options={FRAME_MS_OPTIONS.map((n) => [String(n), s.ms(nf0.format(n))] as [string, string])} onChange={(v) => setFrameMs(Number(v))} />
          <Segmented label={s.hop} value={String(hopMs)} options={HOP_MS_OPTIONS.map((n) => [String(n), s.ms(nf0.format(n))] as [string, string])} onChange={(v) => setHopMs(Number(v))} />
          <Segmented label={s.keep} value={keep} options={[["bands", s.bands], ["mfcc", s.mfccs]]} onChange={setKeep} />
          <div className="lb-panel">
            <p>{s.shape}: <bdi>{s.shapeLine(nf0.format(shape.frames), nf0.format(shape.bands), nf0.format(shape.numbers))}</bdi></p>
          </div>
          <div className="lb-row"><Button size="sm" onClick={() => setDrawn(true)}>{s.draw}</Button></div>
          {drawn && <SpectrogramFigure grid={motorGrid} label={signal === "motorDry" ? s.motorDry : s.motorNormal} />}
        </>}
        {soundStep === "stream" && <>
          <label className="lb-row" style={{ display: "grid", gap: 4 }}>
            <span>{s.threshold}: <bdi>{nf1.format(threshold)}</bdi></span>
            <input type="range" min={0.3} max={0.9} step={0.1} value={threshold} aria-label={s.threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
          </label>
          <label className="lb-row" style={{ display: "grid", gap: 4 }}>
            <span>{s.smooth}: <bdi>{nf0.format(smooth)}</bdi></span>
            <input type="range" min={1} max={9} step={1} value={smooth} aria-label={s.smooth} onChange={(e) => setSmooth(Number(e.target.value))} />
          </label>
          <label className="lb-row" style={{ display: "grid", gap: 4 }}>
            <span>{s.quiet}: <bdi>{s.quietUnit(nf0.format(quietS))}</bdi></span>
            <input type="range" min={0} max={2} step={1} value={quietS} aria-label={s.quiet} onChange={(e) => setQuietS(Number(e.target.value))} />
          </label>
          <label className="lb-row">
            <input type="checkbox" checked={taught} onChange={(e) => setTaught(e.target.checked)} /> {s.taught}
          </label>
          <div className="lb-panel" aria-live="polite">
            <table className="ek-table"><tbody>
              <tr><th>{s.detections}</th><td className="is-num"><bdi>{nf0.format(stream.detections)}</bdi></td></tr>
              <tr><th>{s.trueDet}</th><td className="is-num"><bdi>{s.of(nf0.format(stream.trueDetects), nf0.format(10))}</bdi></td></tr>
              <tr><th>{s.fa}</th><td className="is-num"><bdi>{nf0.format(stream.falseAccepts)}</bdi></td></tr>
              <tr><th>{s.fr}</th><td className="is-num"><bdi>{nf0.format(stream.falseRejects)}</bdi></td></tr>
              <tr><th>{s.perHour}</th><td className="is-num"><bdi>{nf0.format(stream.faPerHour)}</bdi></td></tr>
            </tbody></table>
          </div>
          <Figure label={s.dots} viewBox="0 0 60 8">
            <rect x={0} y={3} width={60} height={2} fill="currentColor" opacity={0.15} />
            {times.map((t, i) => <circle key={i} cx={t} cy={4} r={0.7} fill="#c0392b" />)}
          </Figure>
          <p className="lb-note">{s.dots}</p>
        </>}
      </>}

      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(nf0.format([lv.l1, lv.l2, lv.l3].filter(Boolean).length), nf0.format(3))} items={items.map(([id, name, desc,, done]) => ({ id, name, desc, done }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
