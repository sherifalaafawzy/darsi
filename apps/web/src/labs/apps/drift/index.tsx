import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../edge-kit";
import type { LabProps } from "../../types";
import {
  APRIL, JULY, LAST_TRAINING_AVERAGE, WEEKLY_AVERAGES, WEEKS, WORN_BEARING,
  falseWarningsADay, levels, moved, ruleFires, versionLog, warns, weeklyAverage,
} from "./model";

const S = {
  en: {
    intro: "Drift is when the world a model works in changes, so its old examples no longer match what it meets. The pump is fine; the summer is not April.",
    case: "Case", seasons: "Rooftop pump through the seasons",
    setup: "An old phone in a closed box, on USB, listens to the pump on the roof. It was trained in April.",
    aprilNormal: "April normal scores", lastTraining: "Weekly average at the last training",
    line: "Warning line",
    run: "Run the months", week: "Week",
    weekly: "Weekly average of normal", weeklyAll: "Weekly averages, April to July",
    move: "Moved from the last training",
    fires: "More than 0.1: time to re-learn", calm: "Within 0.1: keep going",
    falseDay: "False warnings a day", inJuly: "on normal July running",
    collect: "Collect a week of July data", collected: "A week of normal July running is logged with the caretaker.",
    relearn: "Re-learn normal", highestNew: "Highest new normal",
    setLine: "Set the line from new normal",
    test: "Test: worn bearing", score: "Score", warnsTxt: "Warns", quiet: "No warning",
    log: "Version log", hideLog: "Hide the version log",
    april: "April", july: "July",
    note: "Raising the line alone is a blindfold. Re-learn normal first, then prove a known fault still warns.",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Through the seasons", l1d: "Press Run the months and read the weekly averages. Find the first week that moves more than 0.1 from 0.18, and look at the week before it.",
    l2: "A new normal", l2d: "Press Collect a week of July data, then Re-learn normal (highest new normal 0.45), then Set the line from new normal (0.55).",
    l3: "Still catches a fault", l3d: "With the new line, press Test: worn bearing (0.74 should still warn), then read the Version log: v1 April, v2 July.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Which week first moves more than 0.1 from 0.18? Week 8 is 0.25, only 0.07 above. Week 9 is 0.29, 0.11 above: that is when to re-learn.",
    h2: "In July, press Collect a week of July data, then Re-learn normal. The highest new normal is 0.45, so Set the line from new normal puts it at 0.55, and the false warnings stop.",
    h3: "If you only raised the line, would a worn bearing still warn? Press Test: worn bearing at the new line 0.55: it scores 0.74 and warns. Then open the Version log.",
    win: "Re-learn on a rule, then prove it.",
    winBody: "The weekly average first moved more than 0.1 from 0.18 in week 9 (0.29). A week of July data gave a new highest normal of 0.45 and a new line of 0.55: no false warnings on normal July running, and the worn bearing still warns at 0.74. The log shows v1 April and v2 July.",
    try1: "Choose the case Rooftop pump through the seasons and press Run the months. Move Week and watch Weekly average of normal and how far it has moved from 0.18. Which week first moves more than 0.1?",
    try2: "In July, the April line gives 4 False warnings a day. Press Collect a week of July data, then Re-learn normal, then Set the line from new normal, and watch the false warnings.",
    try3: "With the new line, press Test: worn bearing. It should still warn. Then open the Version log and read v1 April and v2 July.",
    takeaway: "Normal moves with the seasons. Decide in advance when to re-learn (a weekly average more than 0.1 from the last training), re-learn from real new normal, set the line from it, and test a known fault before you trust it.",
  },
  ar: {
    intro: "الانجراف هو أن يتغيّر العالم الذي يعمل فيه النموذج، فلا تعود أمثلته القديمة تطابق ما يقابله. المضخة سليمة، لكن الصيف ليس أبريل.",
    case: "الحالة", seasons: "مضخة السطح عبر الفصول",
    setup: "هاتف قديم في صندوق مغلق، على USB، يستمع إلى المضخة على السطح. دُرّب في أبريل.",
    aprilNormal: "درجات أبريل الطبيعية", lastTraining: "المتوسط الأسبوعي عند آخر تدريب",
    line: "حد الإنذار",
    run: "شغّل الأشهر", week: "الأسبوع",
    weekly: "المتوسط الأسبوعي للحالات الطبيعية", weeklyAll: "المتوسطات الأسبوعية من أبريل إلى يوليو",
    move: "الابتعاد عن آخر تدريب",
    fires: "أكثر من 0.1: حان وقت إعادة التعلّم", calm: "في حدود 0.1: تابع",
    falseDay: "الإنذارات الكاذبة في اليوم", inJuly: "في التشغيل الطبيعي في يوليو",
    collect: "اجمع أسبوعًا من بيانات يوليو", collected: "سُجّل أسبوع من التشغيل الطبيعي في يوليو مع عامل الصيانة.",
    relearn: "أعِد تعلّم الطبيعي", highestNew: "أعلى طبيعي جديد",
    setLine: "اضبط الحد من الطبيعي الجديد",
    test: "اختبر: محمل متآكل", score: "الدرجة", warnsTxt: "ينذر", quiet: "لا إنذار",
    log: "سجل الإصدارات", hideLog: "أخفِ سجل الإصدارات",
    april: "أبريل", july: "يوليو",
    note: "رفع الحد وحده عصابة على العينين. أعِد تعلّم الطبيعي أولًا، ثم أثبت أن عطلًا معروفًا ما زال ينذر.",
    levels: "المستويات", progress: (a: string, b: string) => `${a} من ${b} أُنجز`,
    l1: "عبر الفصول", l1d: "اضغط شغّل الأشهر واقرأ المتوسطات الأسبوعية. جد أول أسبوع يبتعد أكثر من 0.1 عن 0.18، وانظر إلى الأسبوع الذي قبله.",
    l2: "طبيعي جديد", l2d: "اضغط اجمع أسبوعًا من بيانات يوليو، ثم أعِد تعلّم الطبيعي (أعلى طبيعي جديد 0.45)، ثم اضبط الحد من الطبيعي الجديد (0.55).",
    l3: "ما زال يلتقط العطل", l3d: "مع الحد الجديد، اضغط اختبر: محمل متآكل (يجب أن تنذر 0.74)، ثم اقرأ سجل الإصدارات: الإصدار 1 أبريل، والإصدار 2 يوليو.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "أي أسبوع يبتعد أولًا أكثر من 0.1 عن 0.18؟ الأسبوع 8 درجته 0.25، أعلى بـ 0.07 فقط. والأسبوع 9 درجته 0.29، أعلى بـ 0.11: عندها تُعاد عملية التعلّم.",
    h2: "في يوليو، اضغط اجمع أسبوعًا من بيانات يوليو، ثم أعِد تعلّم الطبيعي. أعلى طبيعي جديد 0.45، فيضع اضبط الحد من الطبيعي الجديد الحد عند 0.55، وتتوقف الإنذارات الكاذبة.",
    h3: "لو رفعت الحد فقط، هل سينذر المحمل المتآكل؟ اضغط اختبر: محمل متآكل عند الحد الجديد 0.55: درجته 0.74 وينذر. ثم افتح سجل الإصدارات.",
    win: "أعِد التعلّم وفق قاعدة، ثم أثبت ذلك.",
    winBody: "ابتعد المتوسط الأسبوعي أول مرة أكثر من 0.1 عن 0.18 في الأسبوع 9 (0.29). وأعطى أسبوع من بيانات يوليو أعلى طبيعي جديد 0.45 وحدًا جديدًا 0.55: لا إنذارات كاذبة في التشغيل الطبيعي في يوليو، وما زال المحمل المتآكل ينذر عند 0.74. ويُظهر السجل الإصدار 1 في أبريل والإصدار 2 في يوليو.",
    try1: "اختر الحالة «مضخة السطح عبر الفصول» واضغط «شغّل الأشهر». حرّك «الأسبوع» وراقب «المتوسط الأسبوعي للحالات الطبيعية» ومقدار ابتعاده عن 0.18. أي أسبوع يبتعد أولًا أكثر من 0.1؟",
    try2: "في يوليو، يعطي حد أبريل 4 «إنذارات كاذبة في اليوم». اضغط «اجمع أسبوعًا من بيانات يوليو»، ثم «أعِد تعلّم الطبيعي»، ثم «اضبط الحد من الطبيعي الجديد»، وراقب الإنذارات الكاذبة.",
    try3: "مع الحد الجديد، اضغط «اختبر: محمل متآكل». يجب أن ينذر. ثم افتح «سجل الإصدارات» واقرأ الإصدار 1 في أبريل والإصدار 2 في يوليو.",
    takeaway: "الطبيعي يتحرك مع الفصول. قرّر مسبقًا متى تعيد التعلّم (متوسط أسبوعي يبتعد أكثر من 0.1 عن آخر تدريب)، وأعِد التعلّم من طبيعي جديد حقيقي، واضبط الحد منه، واختبر عطلًا معروفًا قبل أن تثق به.",
  },
};

export default function DriftLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf0 = useMemo(() => numberFormat(lang, 0), [lang]);
  const nf2 = useMemo(() => numberFormat(lang, 2), [lang]);

  const [ran, setRan] = useState(false);
  const [week, setWeek] = useState(1);
  const [collected, setCollected] = useState(false);
  const [relearned, setRelearned] = useState(false);
  const [line, setLine] = useState<number>(APRIL.line);
  const [tested, setTested] = useState(false);
  const [showLog, setShowLog] = useState(false);

  const newLine = relearned && line === JULY.newLine;
  const log = versionLog(newLine);
  const shift = moved(week);
  const bearingWarns = warns(WORN_BEARING, line);

  const ever = useEver({
    ran,
    saw8: ran && week === 8,
    saw9: ran && week === 9,
    collected,
    relearned,
    newLine,
    bearingAfter: newLine && tested && bearingWarns,
    readLog: newLine && showLog,
  });
  const lv = levels({
    ran: ever.has("ran"), saw8: ever.has("saw8"), saw9: ever.has("saw9"),
    collected: ever.has("collected"), relearned: ever.has("relearned"), newLine: ever.has("newLine"),
    bearingAfter: ever.has("bearingAfter"), readLog: ever.has("readLog"),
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
    setRan(false); setWeek(1); setCollected(false); setRelearned(false);
    setLine(APRIL.line); setTested(false); setShowLog(false);
  };
  const changeLine = (v: number) => { setLine(v); setTested(false); };

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.case} value="seasons" options={[["seasons", s.seasons]]} onChange={() => undefined} />
      <p className="lb-note">{s.setup}</p>
      <div className="lb-panel">
        <p>{s.aprilNormal}: <bdi>{nf2.format(APRIL.lowNormal)}–{nf2.format(APRIL.highNormal)}</bdi></p>
        <p>{s.lastTraining}: <bdi>{nf2.format(LAST_TRAINING_AVERAGE)}</bdi></p>
        <p>{s.line}: <bdi>{nf2.format(line)}</bdi></p>
      </div>

      <div className="lb-row"><Button size="sm" onClick={() => { setRan(true); setWeek(WEEKS); }}>{s.run}</Button></div>

      {ran && <>
        <div className="lb-panel">
          <strong>{s.weeklyAll}</strong>
          <p><bdi>{WEEKLY_AVERAGES.map((n) => nf2.format(n)).join(", ")}</bdi></p>
        </div>
        <label className="lb-row" style={{ display: "grid", gap: 4 }}>
          <span>{s.week}: <bdi>{nf0.format(week)}</bdi> ({week <= 4 ? s.april : week >= 12 ? s.july : `${s.april}–${s.july}`})</span>
          <input type="range" min={1} max={WEEKS} step={1} value={week} aria-label={s.week} onChange={(e) => setWeek(Number(e.target.value))} />
        </label>
        <div className="lb-panel" aria-live="polite">
          <p>{s.weekly}: <bdi>{nf2.format(weeklyAverage(week))}</bdi></p>
          <p>{s.move}: <bdi>{shift >= 0 ? "+" : "−"}{nf2.format(Math.abs(shift))}</bdi> — {ruleFires(week) ? s.fires : s.calm}</p>
          <p>{s.falseDay} ({s.inJuly}): <bdi>{nf0.format(falseWarningsADay(line))}</bdi></p>
        </div>

        <div className="lb-row" style={{ flexWrap: "wrap", gap: 6 }}>
          <Button size="sm" variant={collected ? "primary" : "ghost"} onClick={() => setCollected(true)}>{s.collect}</Button>
          <Button size="sm" variant={relearned ? "primary" : "ghost"} disabled={!collected} onClick={() => setRelearned(true)}>{s.relearn}</Button>
          <Button size="sm" variant={newLine ? "primary" : "ghost"} disabled={!relearned} onClick={() => changeLine(JULY.newLine)}>{s.setLine}</Button>
        </div>
        {collected && <p className="lb-note">{s.collected}</p>}
        {relearned && <div className="lb-panel"><p>{s.highestNew}: <bdi>{nf2.format(JULY.highestNewNormal)}</bdi></p></div>}

        <div className="lb-row" style={{ flexWrap: "wrap", gap: 6 }}>
          <Button size="sm" onClick={() => setTested(true)}>{s.test}</Button>
          <Button size="sm" variant="ghost" onClick={() => setShowLog((x) => !x)}>{showLog ? s.hideLog : s.log}</Button>
        </div>
        {tested && (
          <div className="lb-panel" aria-live="polite">
            <p>{s.score}: <bdi>{nf2.format(WORN_BEARING)}</bdi> — {bearingWarns ? s.warnsTxt : s.quiet}</p>
            <p className="lb-note">{s.line} <bdi>{nf2.format(line)}</bdi>.</p>
          </div>
        )}
        {showLog && (
          <table className="ek-table"><tbody>
            {log.map((v) => (
              <tr key={v.v} className={v.v === "v2" ? "is-on" : undefined}><th><bdi>{v.v}</bdi> {v.month === "April" ? s.april : s.july}</th><td className="is-num">{s.line} <bdi>{nf2.format(v.line)}</bdi></td></tr>
            ))}
          </tbody></table>
        )}
        <p className="lb-note">{s.note}</p>
      </>}

      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(nf0.format([lv.l1, lv.l2, lv.l3].filter(Boolean).length), nf0.format(3))} items={items.map(([id, name, desc,, done]) => ({ id, name, desc, done }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
