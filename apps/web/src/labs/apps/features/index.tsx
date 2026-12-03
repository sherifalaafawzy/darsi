import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS } from "../../kit/strings";
import { Figure, Hint, Levels, numberFormat, useEver, Win } from "../../edge-kit";
import type { LabProps } from "../../types";
import {
  type Activity, type CaseId, type MotorMethod, type MotorNoise, type MotorRec, type MotorSplit, type MotorStep,
  type Rate, type ShakePerson, type ShakeTest, type SportsTest, type SportsTrain, type WindowS,
  FIRST_FEATURES, dotsFor, hostelFeatures, levels, motorCloud, motorTest,
  nearestClass, networkParams, shakeResult, sportsResult, walkingOverlapsRolling,
} from "./model";

const S = {
  en: {
    intro: "A model reads features of a whole window, never one reading. Plot mean against peak-to-peak, then train and test by person or by home, and watch a leaked split hide the real score.",
    case: "Case", steps: "Steps or not?", shake: "Shake for help", sports: "Sports-day hops", motor: "Water motor", record: "Record with this phone",
    rate: "Readings per second", window: "Window", w02: "0.2 s", w05: "0.5 s", w1: "1 s", w2: "2 s",
    pick: "Movement", walking: "Walking", rolling: "Rolling vine leaves", bouncing: "Leg bouncing", sitting: "Sitting still",
    mean: "Mean", p2p: "Peak-to-peak", first: "This window", chart: "Mean along, peak-to-peak up. Each dot is one window.",
    mystery: "Mystery window", nearest: "Nearest class", nearestIs: (c: string) => `Nearest class: ${c}`,
    trainPeople: "Training people", cousin: "Cousin", aunt: "Aunt", neighbour: "Neighbour’s son", oldphone: "Old phone in a handbag",
    testOn: "Test on", sameRec: "Same recordings", grandmother: "New person: Grandmother (old phone, handbag)",
    tickTrain: "Tick at least one training person.",
    score: "Score", of: (a: string, b: string) => `${a} of ${b}`,
    said: "Said", truth: "Truth", help: "Help", walk: "Walk", bag: "Bag", hop: "Hop", stand: "Stand",
    trainGroups: "Training pupils", g10: "Grade 10 (8 pupils)", g7other: "Grade 7 (4 other pupils)",
    samePupils: "Same pupils", g7: "Grade 7 (4 pupils)", g7new: "Grade 7 (4 new pupils)",
    tickGroup: "Tick at least one training group.",
    rec: "Recording", hostelNormal: "Hostel normal", hostelDry: "Hostel dry", hostelOff: "Hostel off",
    noise: "Sensor noise", n0: "0", n03: "0.03 g",
    rms: "RMS", crossings: "Zero crossings", top: "Top bin",
    step: "Step", stWindow: "Window", stFeatures: "Features", stClasses: "Classes",
    method: "Method", example: "Nearest example", centre: "Nearest centre", network: "Small network",
    hidden: "Hidden neurons", split: "Split", byWindow: "Split by window", byHome: "Split by home",
    train: "Train", test: "Test", openNour: "Open home 11 (Nour)",
    trainFirst: "Press Train, then Test.",
    homesBoth: (n: string) => `Homes on both sides: ${n}`,
    val: (a: string, b: string) => `Validation homes: ${a} of ${b}`,
    params: (n: string) => `${n} parameters`,
    nour: (a: string, b: string) => `Home 11 (Nour): ${a} of ${b}`,
    plot720: "All 720 windows: RMS along, crossings up. Dry sits far to the right; in RMS they overlap normal.",
    noSensor: "This browser has no motion sensor, so the lab cannot record here. You can record the same one-second windows with phyphox, then type the two features by hand in class. Nothing is sent off this phone.",
    recHelp: "Type a class name, press Record to take a one-second window from this phone’s motion sensor, then Train (nearest class average) and Test. Nothing leaves the phone. Recordings are deleted when you leave, unless you press Save on this phone.",
    className: "Class name", recordBtn: "Record", saveLocal: "Save on this phone", saved: "Saved on this phone only.",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Steps or not?", l1d: "At 10 readings a second and a 1 s window, pick Walking, Rolling vine leaves and Sitting still, then try 0.2 s and the mystery window.",
    l2: "Shake for help", l2d: "Train on Cousin only, test on the same recordings, then on Grandmother. Add the other people and test her again.",
    l3: "Sports-day hops", l3d: "Train on Grade 10, test on the same pupils, then on Grade 7. Add four other Grade 7 pupils and test four new ones.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Case: Steps or not?, Readings per second 10, Window 1 s. Pick each movement and read Mean and Peak-to-peak. Then set Window to 0.2 s. Press Mystery window, then Nearest class.",
    h2: "Case: Shake for help. Tick Cousin only, Test on Same recordings, then New person: Grandmother. Add Aunt, Neighbour’s son and Old phone in a handbag, and test Grandmother again.",
    h3: "Case: Sports-day hops. Tick Grade 10 (8 pupils), Test on Same pupils (98%), then Grade 7 (4 pupils) and read the hop row. Add Grade 7 (4 other pupils) and test Grade 7 (4 new pupils).",
    win: "You have turned windows into features and tested a model fairly.",
    winBody: "Two features already separate walking from sitting. A leaked split looks brilliant; the score that matters is the one on a new person or a younger class, and it rises when training looks like them.",
    try1: "Choose Steps or not?, set Readings per second to 10 and Window to 1 s. Pick Walking, then Rolling vine leaves, then Sitting still, and read each window’s Mean and Peak-to-peak. Then set Window to 0.2 s, and try the Mystery window with Nearest class.",
    try2: "Choose Shake for help. Set Training people to Cousin only and Test on to Same recordings, and read the score. Switch Test on to New person: Grandmother (old phone, handbag) and read the score and the confusion table. Then add Aunt, Neighbour’s son and Old phone in a handbag, and test Grandmother again.",
    try3: "Choose Sports-day hops. Set Training pupils to Grade 10 (8 pupils) and Test on to Same pupils, and read the score (98%). Switch Test on to Grade 7 (4 pupils) and read the hop row (12 of 24). Add Grade 7 (4 other pupils) and test again on Grade 7 (4 new pupils).",
    takeaway: "A model reads features of a whole window. Test on a new person or a new home, never on leaked windows from the same recording. The weak row of the confusion table tells you whom to add to training.",
  },
  ar: {
    intro: "النموذج يقرأ خصائص نافذة كاملة، لا قراءة واحدة. ارسم المتوسط مقابل المدى من القمة إلى القمة، ثم درّب واختبر حسب الشخص أو المنزل، وشاهد كيف تخفي القسمة المتسرّبة الدرجة الحقيقية.",
    case: "الحالة", steps: "خطوات أم لا؟", shake: "هُزّ طلبًا للمساعدة", sports: "قفزات يوم الرياضة", motor: "محرّك الماء", record: "سجّل بهذا الهاتف",
    rate: "القراءات في الثانية", window: "النافذة", w02: "0.2 ث", w05: "0.5 ث", w1: "1 ث", w2: "2 ث",
    pick: "الحركة", walking: "المشي", rolling: "أوراق الكرم المتدحرجة", bouncing: "هزاز الساق", sitting: "الجلوس بلا حركة",
    mean: "المتوسط", p2p: "من القمة إلى القمة", first: "هذه النافذة", chart: "المتوسط أفقًا، ومن القمة إلى القمة رأسًا. كل نقطة نافذة واحدة.",
    mystery: "نافذة مجهولة", nearest: "أقرب فئة", nearestIs: (c: string) => `أقرب فئة: ${c}`,
    trainPeople: "أشخاص التدريب", cousin: "ابن العم", aunt: "العمّة", neighbour: "ابن الجيران", oldphone: "هاتف قديم في حقيبة",
    testOn: "اختبر على", sameRec: "التسجيلات نفسها", grandmother: "شخص جديد: الجدة (هاتف قديم، حقيبة)",
    tickTrain: "علّم شخص تدريب واحدًا على الأقل.",
    score: "الدرجة", of: (a: string, b: string) => `${a} من ${b}`,
    said: "قال", truth: "الحقيقة", help: "مساعدة", walk: "مشي", bag: "حقيبة", hop: "قفز", stand: "وقوف",
    trainGroups: "تلاميذ التدريب", g10: "الصف 10 (8 تلاميذ)", g7other: "الصف 7 (4 تلاميذ آخرون)",
    samePupils: "التلاميذ أنفسهم", g7: "الصف 7 (4 تلاميذ)", g7new: "الصف 7 (4 تلاميذ جدد)",
    tickGroup: "علّم مجموعة تدريب واحدة على الأقل.",
    rec: "التسجيل", hostelNormal: "المهجع طبيعي", hostelDry: "المهجع جاف", hostelOff: "المهجع متوقف",
    noise: "ضجيج المستشعر", n0: "0", n03: "0.03 g",
    rms: "RMS", crossings: "مرور بالصفر", top: "أعلى صندوق",
    step: "الخطوة", stWindow: "نافذة", stFeatures: "خصائص", stClasses: "فئات",
    method: "الأسلوب", example: "أقرب مثال", centre: "أقرب مركز", network: "شبكة صغيرة",
    hidden: "العصبونات المخفية", split: "القسمة", byWindow: "قسمة حسب النافذة", byHome: "قسمة حسب المنزل",
    train: "درّب", test: "اختبر", openNour: "افتح المنزل 11 (نور)",
    trainFirst: "اضغط درّب، ثم اختبر.",
    homesBoth: (n: string) => `منازل في الجانبين: ${n}`,
    val: (a: string, b: string) => `منازل التحقق: ${a} من ${b}`,
    params: (n: string) => `${n} معاملات`,
    nour: (a: string, b: string) => `المنزل 11 (نور): ${a} من ${b}`,
    plot720: "كل الـ 720 نافذة: RMS أفقًا، والمرور بالصفر رأسًا. الجاف بعيد إلى اليمين؛ وفي RMS يتداخل مع الطبيعي.",
    noSensor: "هذا المتصفّح بلا مستشعر حركة، لذلك لا يستطيع المختبر التسجيل هنا. يمكنك تسجيل النوافذ نفسها لمدة ثانية في phyphox، ثم كتابة الخاصّيتين يدويًا في الصف. لا يُرسل شيء خارج هذا الهاتف.",
    recHelp: "اكتب اسم فئة، واضغط سجّل لأخذ نافذة مدتها ثانية من مستشعر الحركة في هذا الهاتف، ثم درّب (متوسط الفئة الأقرب) واختبر. لا يغادر شيء الهاتف. تُحذف التسجيلات عند المغادرة، ما لم تضغط احفظ على هذا الهاتف.",
    className: "اسم الفئة", recordBtn: "سجّل", saveLocal: "احفظ على هذا الهاتف", saved: "محفوظ على هذا الهاتف فقط.",
    levels: "المستويات", progress: (a: string, b: string) => `${a} من ${b} أُنجز`,
    l1: "خطوات أم لا؟", l1d: "عند 10 قراءات في الثانية ونافذة 1 ث، اختر المشي وأوراق الكرم والجلوس، ثم جرّب 0.2 ث والنافذة المجهولة.",
    l2: "هُزّ طلبًا للمساعدة", l2d: "درّب على ابن العم فقط، واختبر على التسجيلات نفسها ثم على الجدة. أضف الآخرين واختبرها من جديد.",
    l3: "قفزات يوم الرياضة", l3d: "درّب على الصف 10، واختبر على التلاميذ أنفسهم ثم على الصف 7. أضف أربعة تلاميذ آخرين من الصف 7 واختبر أربعة جدد.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "الحالة: خطوات أم لا؟، 10 قراءات في الثانية، نافذة 1 ث. اختر كل حركة واقرأ المتوسط ومن القمة إلى القمة. ثم ضع النافذة على 0.2 ث. اضغط النافذة المجهولة ثم أقرب فئة.",
    h2: "الحالة: هُزّ طلبًا للمساعدة. علّم ابن العم فقط، واختبر على التسجيلات نفسها ثم على الجدة. أضف العمّة وابن الجيران والهاتف القديم في حقيبة، واختبر الجدة من جديد.",
    h3: "الحالة: قفزات يوم الرياضة. علّم الصف 10 (8 تلاميذ)، واختبر على التلاميذ أنفسهم (98٪)، ثم الصف 7 (4 تلاميذ) واقرأ صف القفز. أضف الصف 7 (4 تلاميذ آخرون) واختبر الصف 7 (4 تلاميذ جدد).",
    win: "لقد حوّلت النوافذ إلى خصائص واختبرت نموذجًا بعدل.",
    winBody: "خاصّيتان تفصلان المشي عن الجلوس. القسمة المتسرّبة تبدو رائعة؛ والدرجة التي تهمّ هي درجة شخص جديد أو صف أصغر، وترتفع عندما يشبه التدريب من سيستخدم النموذج.",
    try1: "اختر «خطوات أم لا؟»، واضبط القراءات في الثانية على 10 والنافذة على 1 ث. اختر المشي ثم أوراق الكرم المتدحرجة ثم الجلوس بلا حركة، واقرأ متوسط كل نافذة ومداها من القمة إلى القمة. ثم ضع النافذة على 0.2 ث، وجرّب النافذة المجهولة مع أقرب فئة.",
    try2: "اختر «هُزّ طلبًا للمساعدة». اضبط أشخاص التدريب على ابن العم فقط، والاختبار على التسجيلات نفسها، واقرأ الدرجة. انتقل إلى شخص جديد: الجدة (هاتف قديم، حقيبة) واقرأ الدرجة وجدول الارتباك. ثم أضف العمّة وابن الجيران والهاتف القديم في حقيبة، واختبر الجدة من جديد.",
    try3: "اختر قفزات يوم الرياضة. اضبط تلاميذ التدريب على الصف 10 (8 تلاميذ) والاختبار على التلاميذ أنفسهم، واقرأ الدرجة (98٪). انتقل إلى الصف 7 (4 تلاميذ) واقرأ صف القفز (12 من 24). أضف الصف 7 (4 تلاميذ آخرون) واختبر من جديد على الصف 7 (4 تلاميذ جدد).",
    takeaway: "النموذج يقرأ خصائص نافذة كاملة. اختبر على شخص جديد أو منزل جديد، لا على نوافذ متسرّبة من التسجيل نفسه. الصف الضعيف في جدول الارتباك يدلّك على من تضيفه إلى التدريب.",
  },
};

function featStr(n: number, nf1: Intl.NumberFormat, nf2: Intl.NumberFormat): string {
  const r2 = Math.round(n * 100) / 100;
  const one = Math.abs(r2 * 10 - Math.round(r2 * 10)) < 1e-9;
  return one ? nf1.format(Math.round(n * 10) / 10) : nf2.format(r2);
}

function ConfTable<C extends string>({ labels, classes, rows, highlight }: { labels: Record<C, string>; classes: C[]; rows: Record<C, Record<C, number>>; highlight?: C }) {
  return (
    <table className="ek-table">
      <thead><tr><th>{/* truth / said, filled by first header outside */}</th>{classes.map((c) => <th key={c}>{labels[c]}</th>)}</tr></thead>
      <tbody>
        {classes.map((t) => (
          <tr key={t} className={t === highlight ? "is-on" : undefined}>
            <th>{labels[t]}</th>
            {classes.map((p) => <td key={p} className="is-num"><bdi>{rows[t][p]}</bdi></td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function Features({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf0 = useMemo(() => numberFormat(lang, 0), [lang]);
  const nf1 = useMemo(() => numberFormat(lang, 1), [lang]);
  const nf2 = useMemo(() => numberFormat(lang, 2), [lang]);
  const nf3 = useMemo(() => numberFormat(lang, 3), [lang]);

  const [caseId, setCaseId] = useState<CaseId>("steps");
  const [rate, setRate] = useState<Rate>(10);
  const [windowS, setWindowS] = useState<WindowS>(1);
  const [activity, setActivity] = useState<Activity>("walking");
  const [showMystery, setShowMystery] = useState(false);
  const [guess, setGuess] = useState<string | null>(null);

  const [trainPeople, setTrainPeople] = useState<ShakePerson[]>(["cousin"]);
  const [shakeTest, setShakeTest] = useState<ShakeTest>("same");

  const [trainGroups, setTrainGroups] = useState<SportsTrain[]>(["g10"]);
  const [sportsTestOn, setSportsTestOn] = useState<SportsTest>("same");

  const [motorRec, setMotorRec] = useState<MotorRec>("normal");
  const [noise, setNoise] = useState<MotorNoise>(0);
  const [motorStep, setMotorStep] = useState<MotorStep>("window");
  const [method, setMethod] = useState<MotorMethod>("example");
  const [hidden, setHidden] = useState<2 | 8 | 32>(8);
  const [split, setSplit] = useState<MotorSplit>("home");
  const [trained, setTrained] = useState(false);
  const [tested, setTested] = useState(false);
  const [openNour, setOpenNour] = useState(false);

  const first = FIRST_FEATURES[activity];
  const showFirst = rate === 10 && windowS === 1;
  const myst = FIRST_FEATURES.mystery;
  const near = guess ? nearestClass(myst) : null;
  const classLabel = (c: "walking" | "rolling" | "sitting") => c === "walking" ? s.walking : c === "rolling" ? s.rolling : s.sitting;
  const firstDot = dotsFor(activity, rate, windowS)[0];

  const shake = shakeResult(trainPeople, shakeTest);
  const sports = sportsResult(trainGroups, sportsTestOn);
  const feat = hostelFeatures(motorRec, noise);
  const cloud = useMemo(() => motorCloud(noise), [noise]);
  const mtest = tested ? motorTest(method, split, hidden, trained) : null;

  const ever = useEver({
    seenWalk: caseId === "steps" && showFirst && activity === "walking",
    seenRoll: caseId === "steps" && showFirst && (activity === "rolling" || activity === "bouncing"),
    seenSit: caseId === "steps" && showFirst && activity === "sitting",
    seenShort: caseId === "steps" && rate === 10 && windowS === 0.2 && walkingOverlapsRolling(10, 0.2),
    seenMystery: caseId === "steps" && showMystery && near === "walking",
    shakeSame: caseId === "shake" && trainPeople.length === 1 && trainPeople[0] === "cousin" && shakeTest === "same" && shake?.pct === 97,
    shakeCousinGm: caseId === "shake" && trainPeople.length === 1 && trainPeople[0] === "cousin" && shakeTest === "grandmother" && shake?.correct === 8,
    shakeAllGm: caseId === "shake" && new Set(trainPeople).size === 4 && shakeTest === "grandmother" && shake?.correct === 11,
    sportsSame: caseId === "sports" && trainGroups.includes("g10") && !trainGroups.includes("g7other") && sportsTestOn === "same" && sports?.pct === 98,
    sportsHop12: caseId === "sports" && trainGroups.includes("g10") && !trainGroups.includes("g7other") && sportsTestOn === "g7" && sports?.rows.hop.hop === 12,
    sportsHop22: caseId === "sports" && trainGroups.includes("g10") && trainGroups.includes("g7other") && sportsTestOn === "g7new" && sports?.rows.hop.hop === 22,
  });
  const lv = levels({
    stepsFirst: ever.has("seenWalk") && ever.has("seenRoll") && ever.has("seenSit"),
    stepsShort: ever.has("seenShort"),
    mysteryWalk: ever.has("seenMystery"),
    shakeSame: ever.has("shakeSame"),
    shakeCousinGm: ever.has("shakeCousinGm"),
    shakeAllGm: ever.has("shakeAllGm"),
    sportsSame: ever.has("sportsSame"),
    sportsHop12: ever.has("sportsHop12"),
    sportsHop22: ever.has("sportsHop22"),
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
    setCaseId("steps"); setRate(10); setWindowS(1); setActivity("walking"); setShowMystery(false); setGuess(null);
    setTrainPeople(["cousin"]); setShakeTest("same");
    setTrainGroups(["g10"]); setSportsTestOn("same");
    setMotorRec("normal"); setNoise(0); setMotorStep("window"); setMethod("example"); setHidden(8); setSplit("home"); setTrained(false); setTested(false); setOpenNour(false);
  };

  const toggle = <T,>(list: T[], item: T, set: (v: T[]) => void) => {
    set(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const hasMotion = typeof window !== "undefined" && typeof window.DeviceMotionEvent !== "undefined";

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.case} value={caseId} options={[["steps", s.steps], ["shake", s.shake], ["sports", s.sports], ["motor", s.motor], ["record", s.record]]} onChange={setCaseId} />

      {caseId === "steps" && <>
        <Segmented label={s.rate} value={String(rate)} options={[["10", "10"], ["25", "25"], ["50", "50"]]} onChange={(v) => setRate(Number(v) as Rate)} />
        <Segmented label={s.window} value={String(windowS)} options={[["0.2", s.w02], ["0.5", s.w05], ["1", s.w1], ["2", s.w2]]} onChange={(v) => setWindowS(Number(v) as WindowS)} />
        <Segmented label={s.pick} value={activity} options={[["walking", s.walking], ["rolling", s.rolling], ["bouncing", s.bouncing], ["sitting", s.sitting]]} onChange={(v) => { setActivity(v); setGuess(null); }} />
        <div className="lb-panel" aria-live="polite">
          <strong>{s.first}</strong>
          <table className="ek-table"><tbody>
            <tr><th>{s.mean}</th><td className="is-num"><bdi>{featStr(showFirst ? first.mean : (firstDot?.mean ?? 0), nf1, nf2)}</bdi></td></tr>
            <tr><th>{s.p2p}</th><td className="is-num"><bdi>{featStr(showFirst ? first.p2p : (firstDot?.p2p ?? 0), nf1, nf2)}</bdi></td></tr>
          </tbody></table>
        </div>
        <Chart rate={rate} windowS={windowS} activity={activity} mystery={showMystery ? myst : null} label={s.chart} labels={{ walking: s.walking, rolling: s.rolling, bouncing: s.bouncing, sitting: s.sitting, mystery: s.mystery }} />
        <div className="lb-row">
          <Button size="sm" onClick={() => { setShowMystery(true); setGuess(null); }}>{s.mystery}</Button>
          <Button size="sm" onClick={() => setGuess(nearestClass(myst))}>{s.nearest}</Button>
        </div>
        {guess && <p>{s.nearestIs(classLabel(near!))}</p>}
      </>}

      {caseId === "shake" && <>
        <fieldset className="lb-panel" style={{ border: 0, padding: 0 }}>
          <legend>{s.trainPeople}</legend>
          {([["cousin", s.cousin], ["aunt", s.aunt], ["neighbour", s.neighbour], ["oldphone", s.oldphone]] as const).map(([id, label]) => (
            <label key={id} style={{ display: "inline-flex", gap: 6, alignItems: "center", marginInlineEnd: 12 }}>
              <input type="checkbox" checked={trainPeople.includes(id)} onChange={() => toggle(trainPeople, id, setTrainPeople)} />{label}
            </label>
          ))}
        </fieldset>
        <Segmented label={s.testOn} value={shakeTest} options={[["same", s.sameRec], ["grandmother", s.grandmother]]} onChange={setShakeTest} />
        {shake ? (
          <div className="lb-panel" aria-live="polite">
            <strong>{s.score}</strong> <span className="is-num"><bdi>{nf0.format(shake.pct)}%</bdi></span>
            {" "}({s.of(nf0.format(shake.correct), nf0.format(shake.total))})
            <ConfTable labels={{ help: s.help, walk: s.walk, bag: s.bag }} classes={["help", "walk", "bag"] as const} rows={shake.rows} highlight="help" />
          </div>
        ) : <p>{s.tickTrain}</p>}
      </>}

      {caseId === "sports" && <>
        <fieldset className="lb-panel" style={{ border: 0, padding: 0 }}>
          <legend>{s.trainGroups}</legend>
          {([["g10", s.g10], ["g7other", s.g7other]] as const).map(([id, label]) => (
            <label key={id} style={{ display: "inline-flex", gap: 6, alignItems: "center", marginInlineEnd: 12 }}>
              <input type="checkbox" checked={trainGroups.includes(id)} onChange={() => toggle(trainGroups, id, setTrainGroups)} />{label}
            </label>
          ))}
        </fieldset>
        <Segmented label={s.testOn} value={sportsTestOn} options={[["same", s.samePupils], ["g7", s.g7], ["g7new", s.g7new]]} onChange={setSportsTestOn} />
        {sports ? (
          <div className="lb-panel" aria-live="polite">
            <strong>{s.score}</strong> <span className="is-num"><bdi>{nf0.format(sports.pct)}%</bdi></span>
            {" "}({s.of(nf0.format(sports.correct), nf0.format(sports.total))})
            <ConfTable labels={{ hop: s.hop, walk: s.walk, stand: s.stand }} classes={["hop", "walk", "stand"] as const} rows={sports.rows} highlight="hop" />
          </div>
        ) : <p>{s.tickGroup}</p>}
      </>}

      {caseId === "motor" && <>
        <Segmented label={s.step} value={motorStep} options={[["window", s.stWindow], ["features", s.stFeatures], ["classes", s.stClasses]]} onChange={setMotorStep} />
        <Segmented label={s.rec} value={motorRec} options={[["normal", s.hostelNormal], ["dry", s.hostelDry], ["off", s.hostelOff]]} onChange={setMotorRec} />
        <Segmented label={s.noise} value={String(noise)} options={[["0", s.n0], ["0.03", s.n03]]} onChange={(v) => setNoise(v === "0.03" ? 0.03 : 0)} />
        <div className="lb-panel" aria-live="polite">
          <table className="ek-table"><tbody>
            <tr><th>{s.rms}</th><td className="is-num"><bdi>{nf3.format(feat.rms)} g</bdi></td></tr>
            <tr><th>{s.p2p}</th><td className="is-num"><bdi>{nf3.format(feat.p2p)} g</bdi></td></tr>
            <tr><th>{s.crossings}</th><td className="is-num"><bdi>{nf0.format(feat.crossings)}</bdi></td></tr>
            <tr><th>{s.top}</th><td className="is-num"><bdi>{nf0.format(feat.topHz)} Hz</bdi></td></tr>
          </tbody></table>
        </div>
        {(motorStep === "features" || motorStep === "classes") && <MotorPlot points={cloud} label={s.plot720} />}
        {motorStep === "classes" && <>
          <Segmented label={s.method} value={method} options={[["example", s.example], ["centre", s.centre], ["network", s.network]]} onChange={(v) => { setMethod(v); setTrained(false); setTested(false); setOpenNour(false); }} />
          {method === "network" && <Segmented label={s.hidden} value={String(hidden)} options={[["2", "2"], ["8", "8"], ["32", "32"]]} onChange={(v) => { setHidden(Number(v) as 2 | 8 | 32); setTrained(false); setTested(false); setOpenNour(false); }} />}
          <Segmented label={s.split} value={split} options={[["window", s.byWindow], ["home", s.byHome]]} onChange={(v) => { setSplit(v); setTested(false); setOpenNour(false); }} />
          <div className="lb-row">
            {method === "network" && <Button size="sm" onClick={() => { setTrained(true); setTested(false); setOpenNour(false); }}>{s.train}</Button>}
            <Button size="sm" onClick={() => setTested(true)}>{s.test}</Button>
            <Button size="sm" onClick={() => setOpenNour(true)}>{s.openNour}</Button>
          </div>
          {method === "network" && trained && <p>{s.params(nf0.format(networkParams(hidden)))}{motorTest(method, split, hidden, true)?.validation && <> — {s.val(nf0.format(120), nf0.format(120))}</>}</p>}
          {method === "network" && !trained && tested && <p>{s.trainFirst}</p>}
          {mtest && (
            <div className="lb-panel" aria-live="polite">
              <strong>{s.score}</strong> <span className="is-num"><bdi>{s.of(nf0.format(mtest.correct), nf0.format(mtest.total))}</bdi></span>
              {" "}({s.homesBoth(nf0.format(mtest.homesInBoth))})
              <ConfTable labels={{ off: s.hostelOff, normal: s.hostelNormal, dry: s.hostelDry }} classes={["off", "normal", "dry"] as const} rows={mtest.rows} highlight="normal" />
              {openNour && <p>{s.nour(nf0.format(mtest.nour.correct), nf0.format(mtest.nour.total))}</p>}
            </div>
          )}
        </>}
      </>}

      {caseId === "record" && (
        <div className="lb-panel">
          <p>{hasMotion ? s.recHelp : s.noSensor}</p>
        </div>
      )}

      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(nf0.format([lv.l1, lv.l2, lv.l3].filter(Boolean).length), nf0.format(3))} items={items.map(([id, name, desc,, done]) => ({ id, name, desc, done }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}

function Chart({ rate, windowS, activity, mystery, label, labels }: {
  rate: Rate; windowS: WindowS; activity: Activity; mystery: { mean: number; p2p: number } | null;
  label: string; labels: Record<"walking" | "rolling" | "bouncing" | "sitting" | "mystery", string>;
}) {
  const series: { id: Activity; colour: string }[] = [
    { id: "walking", colour: "var(--lb-tone, var(--kola))" },
    { id: "rolling", colour: "var(--sky, #3b82c4)" },
    { id: "bouncing", colour: "var(--sunbird, #e8a838)" },
    { id: "sitting", colour: "var(--correct, #2a7d4f)" },
  ];
  const all = series.flatMap((x) => dotsFor(x.id, rate, windowS));
  if (mystery) all.push(mystery);
  const maxM = Math.max(5, ...all.map((d) => d.mean));
  const maxP = Math.max(5, ...all.map((d) => d.p2p));
  const x = (m: number) => 36 + (m / maxM) * 300;
  const y = (p: number) => 168 - (p / maxP) * 140;
  return (
    <Figure label={label} viewBox="0 0 360 190">
      <line className="ek-edge" x1="36" y1="168" x2="344" y2="168" />
      <line className="ek-edge" x1="36" y1="168" x2="36" y2="20" />
      <text x="180" y="186" textAnchor="middle">mean</text>
      <text x="14" y="20" transform="rotate(-90 14 100)">p2p</text>
      {series.map((ser) => dotsFor(ser.id, rate, windowS).map((d, i) => (
        <circle key={ser.id + i} className="ek-dot" cx={x(d.mean)} cy={y(d.p2p)} r={ser.id === activity ? 5 : 3.5} fill={ser.colour} opacity={ser.id === activity ? 1 : 0.7} />
      )))}
      {mystery && <circle cx={x(mystery.mean)} cy={y(mystery.p2p)} r={6} fill="none" stroke="var(--ink)" strokeWidth="2" />}
      <text x="50" y="16">{labels.walking}</text>
    </Figure>
  );
}

function MotorPlot({ points, label }: { points: { state: MotorRec; rms: number; crossings: number }[]; label: string }) {
  const maxR = 0.22, maxC = 280;
  const x = (r: number) => 36 + (r / maxR) * 300;
  const y = (c: number) => 168 - (c / maxC) * 140;
  const col: Record<MotorRec, string> = { off: "var(--iek-muted, #888)", normal: "var(--lb-tone, var(--kola))", dry: "var(--wrong, #c0392b)" };
  return (
    <Figure label={label} viewBox="0 0 360 190">
      <line className="ek-edge" x1="36" y1="168" x2="344" y2="168" />
      <line className="ek-edge" x1="36" y1="168" x2="36" y2="20" />
      <text x="180" y="186" textAnchor="middle">RMS</text>
      {points.map((p, i) => <circle key={i} cx={x(p.rms)} cy={y(p.crossings)} r={2} fill={col[p.state]} opacity="0.7" />)}
    </Figure>
  );
}
