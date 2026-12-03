import { useEffect, useMemo, useState } from "react";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../ai-kit";
import type { LabProps } from "../../types";
import { LABELS, OVERSURE, WEATHER, calibrated, officialWorking, levels } from "./model";

const S = {
  en: {
    intro: "Softmax turns scores into percentages that add up to 100. Temperature makes a model sound more or less sure, but it never changes the order.",
    preset: "Preset", sorter: "Message sorter",
    mode: "Mode", bars: "Bars", check: "Check it",
    temp: "Temperature", show: "Show the working",
    scam: "Scam", advert: "Advert", personal: "Personal",
    power: "e to the score", total: "Total", share: "Share",
    weather: "Weather app, 70% days", oversure: "Over-sure app, 90% days",
    said: "Said", rained: "Rained", actual: "Actually",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Show the working", l1d: "Read the bars and press Show the working: 4.48, 1.65 and 1, total 7.13, then 63, 23 and 14 percent.",
    l2: "Change the temperature", l2d: "Slide Temperature to 2, then to 0.5, and watch Scam change while the order stays the same.",
    l3: "Check it, or drop below half", l3d: "Open Check it and compare Weather app, 70% days with Over-sure app, 90% days. Or see if Scam can drop below 50% with the temperature alone.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Scores are scam 1.5, advert 0.5, personal 0. With e ≈ 2.718 the powers are 4.48, 1.65 and 1, total 7.13: 63, 23 and 14 percent.",
    h2: "At temperature 2 the percentages flatten to 48, 29 and 23. At 0.5, scam is about 84. The order never changes. Scam drops below half at about 1.8.",
    h3: "On the 20 days a weather app said 70%, it rained on 14, so its 70% is honest. An over-sure app said 90% on 20 days and was right on 12 (60%).",
    win: "You have turned scores into percentages you can check.",
    winBody: "Softmax shares out 7.13 into 63, 23 and 14 percent. Temperature flattens or sharpens the bars without changing the order. A calibrated 70% comes true about 14 times in 20.",
    try1: "In the Softmax lab (preset Message sorter), read the bars and press Show the working.",
    try2: "Slide Temperature to 2, then to 0.5, and watch Scam change while the order stays the same.",
    try3: "Open Check it and compare Weather app, 70% days with Over-sure app, 90% days. Can you make Scam drop below 50% with the temperature alone?",
    takeaway: "Softmax makes percentages that add up to 100. Temperature changes how sure a model sounds, never which answer comes first. Trust a percentage by counting.",
  },
  ar: {
    intro: "سوفت ماكس يحول الدرجات إلى نسب مئوية مجموعها 100. ودرجة الحرارة تجعل النموذج يبدو أكثر أو أقل يقينًا، لكنها لا تغيّر الترتيب أبدًا.",
    preset: "الإعداد الجاهز", sorter: "فارز الرسائل",
    mode: "الوضع", bars: "الأعمدة", check: "تحقّق",
    temp: "درجة الحرارة", show: "أظهر خطوات الحل",
    scam: "احتيال", advert: "إعلان", personal: "شخصي",
    power: "هـ مرفوعة إلى الدرجة", total: "المجموع", share: "الحصة",
    weather: "تطبيق الطقس، أيام 70%", oversure: "تطبيق مفرط اليقين، أيام 90%",
    said: "قال", rained: "أمطر", actual: "في الواقع",
    levels: "المستويات", progress: (a: string, b: string) => `${a} من ${b} أُنجز`,
    l1: "أظهر خطوات الحل", l1d: "اقرأ الأعمدة واضغط أظهر خطوات الحل: 4.48 و1.65 و1، المجموع 7.13، ثم 63 و23 و14 في المئة.",
    l2: "غيّر درجة الحرارة", l2d: "حرّك درجة الحرارة إلى 2، ثم إلى 0.5، وشاهد الاحتيال يتغيّر بينما يبقى الترتيب نفسه.",
    l3: "تحقّق أو اهبط تحت النصف", l3d: "افتح تحقّق وقارن تطبيق الطقس أيام 70% بتطبيق مفرط اليقين أيام 90%. أو انظر هل يمكن للاحتيال أن يهبط تحت 50% بدرجة الحرارة وحدها.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "الدرجات: احتيال 1.5 وإعلان 0.5 وشخصي 0. ومع هـ ≈ 2.718 تكون القوى 4.48 و1.65 و1، المجموع 7.13: 63 و23 و14 في المئة.",
    h2: "عند درجة الحرارة 2 تتسطح النسب إلى 48 و29 و23. وعند 0.5 يبلغ الاحتيال نحو 84. والترتيب لا يتغيّر. ويهبط الاحتيال تحت النصف عند نحو 1.8.",
    h3: "في العشرين يومًا التي قال فيها تطبيق الطقس 70%، أمطر في 14، فنسبته صادقة. وتطبيق مفرط اليقين قال 90% في 20 يومًا وصدق في 12 (60%).",
    win: "لقد حوّلت الدرجات إلى نسب يمكن التحقّق منها.",
    winBody: "سوفت ماكس يوزّع 7.13 إلى 63 و23 و14 في المئة. ودرجة الحرارة تسطّح الأعمدة أو تحدّها من دون تغيير الترتيب. ونسبة 70% المعايرة تصدق نحو 14 مرة من 20.",
    try1: "في مختبر سوفت ماكس (الإعداد فارز الرسائل)، اقرأ الأعمدة واضغط أظهر خطوات الحل.",
    try2: "حرّك درجة الحرارة إلى 2، ثم إلى 0.5، وشاهد الاحتيال يتغيّر بينما يبقى الترتيب نفسه.",
    try3: "افتح تحقّق وقارن تطبيق الطقس، أيام 70% بتطبيق مفرط اليقين، أيام 90%. هل يمكنك جعل الاحتيال يهبط تحت 50% بدرجة الحرارة وحدها؟",
    takeaway: "سوفت ماكس يصنع نسبًا مجموعها 100. ودرجة الحرارة تغيّر مدى يقين النموذج، لا أي جواب يأتي أولًا. وثق بالنسبة بالعدّ.",
  },
};

export default function SoftmaxLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf0 = useMemo(() => numberFormat(lang, 0), [lang]);
  const nf2 = useMemo(() => numberFormat(lang, 2), [lang]);
  const label = { scam: s.scam, advert: s.advert, personal: s.personal };
  const [mode, setMode] = useState<"bars" | "check">("bars");
  const [temp, setTemp] = useState(1);
  const [shown, setShown] = useState(false);
  const [app, setApp] = useState<"weather" | "oversure">("weather");
  const w = officialWorking(temp);
  const below = w.shares[0] < 0.5;
  const cal = app === "weather" ? WEATHER : OVERSURE;
  const got = calibrated(cal.said, cal.days, cal.rained);

  const ever = useEver({
    shownWork: shown,
    seenHot: Math.abs(temp - 2) < 0.05,
    seenCold: Math.abs(temp - 0.5) < 0.05,
    checked: mode === "check",
    belowHalf: below,
  });
  const lv = levels({
    shownWork: ever.has("shownWork"), seenHot: ever.has("seenHot"), seenCold: ever.has("seenCold"),
    checked: ever.has("checked"), belowHalf: ever.has("belowHalf"),
  });
  const allDone = lv.l1 && lv.l2 && lv.l3;
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const items = [
    ["l1", s.l1, s.l1d, s.h1, lv.l1],
    ["l2", s.l2, s.l2d, s.h2, lv.l2],
    ["l3", s.l3, s.l3d, s.h3, lv.l3],
  ] as const;
  const now = items.find((x) => !x[4]);
  const reset = () => { setMode("bars"); setTemp(1); setShown(false); setApp("weather"); };

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.preset} value="sorter" options={[["sorter", s.sorter]]} onChange={() => undefined} />
      <Segmented label={s.mode} value={mode} options={[["bars", s.bars], ["check", s.check]]} onChange={(v) => setMode(v as "bars" | "check")} />
      {mode === "bars" && <>
        <label className="lb-row">{s.temp}: <bdi>{nf2.format(temp)}</bdi>
          <input type="range" min={0.2} max={3} step={0.1} value={temp} aria-label={s.temp} onChange={(e) => setTemp(Number(e.target.value))} />
        </label>
        <button type="button" onClick={() => setShown(true)}>{s.show}</button>
        <div style={{ display: "flex", gap: 8, alignItems: "flex-end", height: 120 }}>
          {LABELS.map((k, i) => (
            <div key={k} style={{ flex: 1, textAlign: "center" }}>
              <div style={{ height: `${w.pct[i]}%`, background: "#06c", minHeight: 4 }} />
              <div>{label[k]}</div>
              <div><bdi>{nf0.format(w.pct[i])}%</bdi></div>
            </div>
          ))}
        </div>
        {shown && <table className="ak-table"><tbody>
          {LABELS.map((k, i) => (
            <tr key={k}><th>{label[k]}</th><td className="is-num"><bdi>{nf2.format(w.exps[i])}</bdi></td></tr>
          ))}
          <tr><th>{s.total}</th><td className="is-num"><bdi>{nf2.format(w.total)}</bdi></td></tr>
        </tbody></table>}
        {below && <p className="ak-badge"><bdi>{nf0.format(50)}%</bdi></p>}
      </>}
      {mode === "check" && <>
        <Segmented label={s.check} value={app} options={[["weather", s.weather], ["oversure", s.oversure]]} onChange={(v) => setApp(v as "weather" | "oversure")} />
        <table className="ak-table"><tbody>
          <tr><th>{s.said}</th><td className="is-num"><bdi>{nf0.format(cal.said)}%</bdi></td></tr>
          <tr><th>{s.rained}</th><td className="is-num"><bdi>{nf0.format(cal.rained)} / {nf0.format(cal.days)}</bdi></td></tr>
          <tr><th>{s.actual}</th><td className="is-num"><bdi>{nf0.format(got.actual)}%</bdi></td></tr>
        </tbody></table>
      </>}
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(numberFormat(lang, 0).format([lv.l1, lv.l2, lv.l3].filter(Boolean).length), numberFormat(lang, 0).format(3))} items={items.map(([id, name, desc,, done]) => ({ id, name, desc, done }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
