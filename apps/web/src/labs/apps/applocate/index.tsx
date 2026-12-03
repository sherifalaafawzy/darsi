import { useEffect, useMemo, useState } from "react";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented, Stats } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Figure, Hint, Levels, numberFormat, useEver, Win } from "../../app-kit";
import type { LabProps } from "../../types";
import {
  batteryShare, dataKbAnHour, errorM, fixesAnHour, type Accuracy, type EveryS,
  gpsJoulesAnHour, isRunning, meetsGoal, tellsStopsApart,
} from "./model";

const S = {
  en: {
    intro: "The microbus stops are 400 metres apart. Ask for the least location that still tells them apart, and stop updates when the map is closed.",
    case: "Microbus", accuracy: "Accuracy", high: "High (GPS)", balanced: "Balanced", approximate: "Approximate permission",
    every: "Every", s1: "1 s", s30: "30 s", s120: "2 min",
    background: "Also in the background", on: "On", off: "Off",
    map: "Map is open",
    fixes: "Fixes an hour", gps: "GPS on", battery: "Battery an hour", data: "Data an hour", tells: "Tells stops apart",
    yes: "yes", no: "no", gpsOn: "on", gpsOff: "mostly off",
    pct: (n: string) => `${n}%`, kb: (n: string) => `${n} KB`,
    figure: "A straight route with three stops 400 metres apart. The circle is the area the app can be sure of; the dot is only a guess inside it.",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "See the costly plan", l1d: "Set Accuracy to High (GPS), Every to 1 s, and Also in the background on.",
    l2: "Try approximate", l2d: "Choose Approximate permission and watch the circle cover three stops.",
    l3: "The least that works", l3d: "Tell the stops apart with the fewest fixes and no background access.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "High accuracy every second, also in the background, is 3,600 fixes and 540 KB an hour, and it keeps tracking after the map is closed.",
    h2: "Approximate permission is a circle about 977 m across the radius — wide enough to cover three stops 400 m apart.",
    h3: "Balanced accuracy every 30 s, only while the map is open, is 120 fixes and 18 KB, and 100 m is under half the 400 m gap.",
    win: "The stops are told apart, cheaply.",
    winBody: "The circle, not the dot, is what the app really knows. Updates stop when the map is closed.",
    try1: "Set Accuracy to High (GPS), Every to 1 s and Also in the background on; read Fixes an hour, GPS on, Battery an hour, Data an hour and Tells stops apart.",
    try2: "Change to Balanced and 30 s, with background off. Then try Approximate permission and watch the circle cover three stops.",
    try3: "Aim for a plan that tells the stops apart with the fewest fixes and no background access: Balanced, every 30 s, map open, background off.",
    takeaway: "Ask only as much location as the job needs, as rarely as it allows, and only while the work is on screen. A larger circle is not more precise — it is less.",
  },
  ar: {
    intro: "محطات الميكروباص تفصل بينها ٤٠٠ متر. اطلب أقل مكان ما زال يميّزها، وأوقف التحديثات عندما تُغلق الخريطة.",
    case: "الميكروباص", accuracy: "الدقة", high: "عالية (GPS)", balanced: "متوازنة", approximate: "إذن المكان التقريبي",
    every: "كل", s1: "١ ث", s30: "٣٠ ث", s120: "٢ د",
    background: "في الخلفية أيضًا", on: "تشغيل", off: "إيقاف",
    map: "الخريطة مفتوحة",
    fixes: "القراءات في الساعة", gps: "تشغيل GPS", battery: "البطارية في الساعة", data: "البيانات في الساعة", tells: "يميّز المحطات",
    yes: "نعم", no: "لا", gpsOn: "تشغيل", gpsOff: "متوقف في الغالب",
    pct: (n: string) => `${n}٪`, kb: (n: string) => `${n} ك.بايت`,
    figure: "مسار مستقيم بثلاث محطات تفصل بينها ٤٠٠ متر. الدائرة هي المساحة التي يتيقن منها التطبيق، والنقطة مجرد تخمين داخلها.",
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "الخطة المكلفة", l1d: "اضبط الدقة على «عالية (GPS)»، و«كل» على «١ ث»، وشغّل «في الخلفية أيضًا».",
    l2: "جرّب التقريبي", l2d: "اختر «إذن المكان التقريبي» وشاهد الدائرة تغطي ثلاث محطات.",
    l3: "أقل ما يكفي", l3d: "ميّز المحطات بأقل عدد من القراءات ومن دون الوصول في الخلفية.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "الدقة العالية كل ثانية، وفي الخلفية أيضًا، تعني ٣٦٠٠ قراءة و٥٤٠ ك.بايت في الساعة، ويظل التتبع جاريًا بعد إغلاق الخريطة.",
    h2: "إذن المكان التقريبي دائرة نصف قطرها نحو ٩٧٧ م، وهي واسعة بحيث تغطي ثلاث محطات تفصل بينها ٤٠٠ م.",
    h3: "دقة متوازنة كل ٣٠ ث، فقط بينما الخريطة مفتوحة: ١٢٠ قراءة و١٨ ك.بايت، و١٠٠ م أقل من نصف الفاصل ٤٠٠ م.",
    win: "تميزت المحطات، بتكلفة قليلة.",
    winBody: "الدائرة، لا النقطة، هي ما يعرفه التطبيق فعلًا. وتتوقف التحديثات عندما تُغلق الخريطة.",
    try1: "اضبط «الدقة» على «عالية (GPS)»، و«كل» على «١ ث»، وشغّل «في الخلفية أيضًا»، ثم اقرأ «القراءات في الساعة» و«تشغيل GPS» و«البطارية في الساعة» و«البيانات في الساعة» و«يميّز المحطات».",
    try2: "غيّر إلى «متوازنة» و«٣٠ ث»، وأوقف الخلفية. ثم جرّب «إذن المكان التقريبي»، وشاهد الدائرة تغطي ثلاث محطات.",
    try3: "ابحث عن خطة تميّز المحطات بأقل عدد من القراءات ومن دون الوصول في الخلفية: «متوازنة»، كل ٣٠ ث، والخريطة مفتوحة، والخلفية متوقفة.",
    takeaway: "اطلب من المكان فقط ما تحتاجه المهمة، بأقل تكرار تسمح به، وفقط بينما العمل على الشاشة. الدائرة الأكبر ليست أدق، بل أقل دقة.",
  },
} satisfies Strings<Record<string, unknown>>;

const pct = (share: number, nf: Intl.NumberFormat) => nf.format(Math.round(share * 10000) / 100);

export default function AppLocate({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf = useMemo(() => numberFormat(lang, 2), [lang]);
  const ni = useMemo(() => numberFormat(lang), [lang]);
  const [accuracy, setAccuracy] = useState<Accuracy>("high");
  const [every, setEvery] = useState<EveryS>(1);
  const [background, setBackground] = useState(false);
  const [mapOpen, setMapOpen] = useState(true);
  const running = isRunning(mapOpen, background);
  const fixes = running ? fixesAnHour(every) : 0;
  const j = gpsJoulesAnHour(accuracy, every, running);
  const tells = tellsStopsApart(accuracy);
  const goal = meetsGoal(accuracy, every, background, mapOpen);
  const ever = useEver({
    l1: accuracy === "high" && every === 1 && background,
    l2: accuracy === "approximate",
    l3: goal,
  });
  const items = [["l1", s.l1, s.l1d, s.h1], ["l2", s.l2, s.l2d, s.h2], ["l3", s.l3, s.l3d, s.h3]] as const;
  const now = items.find(([id]) => !ever.has(id));
  const allDone = items.every(([id]) => ever.has(id));
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const reset = () => { setAccuracy("high"); setEvery(1); setBackground(false); setMapOpen(true); };
  const err = errorM(accuracy);
  const scale = 400 / 80; // 80 px between stops
  const r = Math.min(120, err / scale);
  const stops = [60, 140, 220];
  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.accuracy} value={accuracy} options={[["high", s.high], ["balanced", s.balanced], ["approximate", s.approximate]]} onChange={setAccuracy} />
      <Segmented label={s.every} value={String(every)} options={[["1", s.s1], ["30", s.s30], ["120", s.s120]]} onChange={(v) => setEvery(Number(v) as EveryS)} />
      <div className="lb-row">
        <Segmented label={s.background} value={background ? "on" : "off"} options={[["on", s.on], ["off", s.off]]} onChange={(v) => setBackground(v === "on")} />
        <Segmented label={s.map} value={mapOpen ? "on" : "off"} options={[["on", s.on], ["off", s.off]]} onChange={(v) => setMapOpen(v === "on")} />
      </div>
      <Figure label={s.figure} viewBox="0 0 280 160">
        <line className="ak-edge is-route" x1="60" y1="80" x2="220" y2="80" />
        <circle className="ak-node" cx="140" cy="80" r={r} fill="none" strokeWidth="2" />
        {stops.map((x, i) => <g key={i}><circle className="ak-node is-on" cx={x} cy="80" r="6" /><text x={x} y="108" textAnchor="middle">{ni.format(i + 1)}</text></g>)}
      </Figure>
      <Stats items={[
        { label: s.fixes, value: ni.format(fixes) },
        { label: s.gps, value: accuracy === "high" && running && every === 1 ? s.gpsOn : s.gpsOff },
        { label: s.battery, value: s.pct(pct(batteryShare(j), nf)) },
        { label: s.data, value: s.kb(nf.format(dataKbAnHour(fixes))) },
        { label: s.tells, value: tells ? s.yes : s.no },
      ]} />
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(ni.format(ever.size), ni.format(items.length))} items={items.map(([id, name, desc]) => ({ id, name, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
