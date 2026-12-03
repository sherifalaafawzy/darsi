import { useEffect, useMemo, useState } from "react";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS } from "../../kit/strings";
import { Figure, Hint, Levels, numberFormat, useEver, Win } from "../../ai-kit";
import type { LabProps } from "../../types";
import { FRIEND_INTERVAL, SMALLEST_N, TRUE_P, YOUR_INTERVAL, atLeastRate, interval, levels, runTests } from "./model";

const S = {
  en: {
    intro: "A test score is a sample. The same 85% filter can look like 18 of 20 just by chance. A bigger test crowds the scores together.",
    preset: "Preset", yours: "Your 18 of 20",
    mode: "Mode", one: "One model", two: "Two models",
    n: "Test size", acc: "True accuracy", run: "Run 100 tests",
    orMore: "18 or more", rate: "Runs at 90% or more",
    margin: "Margin", range: "Range", friend: "Friend 85 of 100",
    same: "Same 20 texts",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Run 100 tests of 20", l1d: "Keep true accuracy at 85% and the test size at 20, press Run 100 tests and read 18 or more.",
    l2: "Grow the test to 200", l2d: "Set the test size to 200 and run again: watch the dots crowd together.",
    l3: "Two models, or the smallest size", l3d: "Open Two models with Same 20 texts, or find the smallest test size at which an 85% filter scores 90% or more in fewer than 1 run in 20 (118).",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "A filter that is truly 85% right scores 18 or more of 20 about 4 times in 10 (exactly 0.40). For 18 of 20 the margin is ±13: 77% to 100%.",
    h2: "For 85 of 100 the margin is ±7: 78% to 92%. At test size 200 the 100 dots crowd closer to 85%.",
    h3: "A fair comparison uses the same test texts. The smallest n where an 85% filter scores 90% or more in fewer than 1 run in 20 is 118.",
    win: "You have seen a small test flatter a filter.",
    winBody: "18 of 20 has a ±13 margin (77–100%). 85 of 100 is ±7 (78–92%). An 85% filter scores 90% or more in fewer than 1 run in 20 once the test has 118 texts.",
    try1: "With the preset Your 18 of 20, mode One model, keep the true accuracy at 85% and the test size at 20, press Run 100 tests and read 18 or more.",
    try2: "Set the test size to 200 and run again: watch the dots crowd together.",
    try3: "Open mode Two models with Same 20 texts. Find the smallest test size at which an 85% filter scores 90% or more in fewer than 1 run in 20.",
    takeaway: "A test score is a sample, with a margin that shrinks as the test grows. Ask how many texts were tested, and whether both models saw the same ones.",
  },
  ar: {
    intro: "درجة الاختبار عيّنة. ويمكن للمرشّح نفسه بدقّة 85% أن يبدو 18 من 20 بالمصادفة. واختبار أكبر يكدّس الدرجات معًا.",
    preset: "الإعداد الجاهز", yours: "18 من 20 لك",
    mode: "الوضع", one: "نموذج واحد", two: "نموذجان",
    n: "حجم الاختبار", acc: "الدقة الحقيقية", run: "شغّل 100 اختبار",
    orMore: "18 أو أكثر", rate: "تشغيلات عند 90% أو أكثر",
    margin: "الهامش", range: "المدى", friend: "صديق 85 من 100",
    same: "نفس الـ 20 نصًا",
    levels: "المستويات", progress: (a: string, b: string) => `${a} من ${b} أُنجز`,
    l1: "شغّل 100 اختبار من 20", l1d: "أبقِ الدقة الحقيقية عند 85% وحجم الاختبار عند 20، واضغط شغّل 100 اختبار واقرأ 18 أو أكثر.",
    l2: "كبّر الاختبار إلى 200", l2d: "اضبط حجم الاختبار على 200 وشغّل من جديد: شاهد النقاط تتكدّس.",
    l3: "نموذجان أو أصغر حجم", l3d: "افتح نموذجان مع نفس الـ 20 نصًا، أو جد أصغر حجم اختبار يسجّل فيه مرشّح 85% نسبة 90% أو أكثر في أقل من تشغيل واحد من 20 (118).",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "مرشّح دقته الحقيقية 85% يسجّل 18 أو أكثر من 20 نحو 4 مرات من 10 (تمامًا 0.40). ولـ 18 من 20 الهامش ±13: 77% إلى 100%.",
    h2: "لـ 85 من 100 الهامش ±7: 78% إلى 92%. وعند حجم 200 تتقارب المئة نقطة نحو 85%.",
    h3: "المقارنة العادلة تستخدم النصوص نفسها. وأصغر ن حيث يسجّل مرشّح 85% نسبة 90% أو أكثر في أقل من تشغيل من 20 هو 118.",
    win: "لقد رأيت اختبارًا صغيرًا يجمّل مرشّحًا.",
    winBody: "لـ 18 من 20 هامش ±13 (77–100%). ولـ 85 من 100 هامش ±7 (78–92%). ومرشّح 85% يسجّل 90% أو أكثر في أقل من تشغيل من 20 عندما يبلغ الاختبار 118 نصًا.",
    try1: "مع الإعداد 18 من 20 لك، وضع نموذج واحد، أبقِ الدقة الحقيقية عند 85% وحجم الاختبار عند 20، واضغط شغّل 100 اختبار واقرأ 18 أو أكثر.",
    try2: "اضبط حجم الاختبار على 200 وشغّل من جديد: شاهد النقاط تتكدّس.",
    try3: "افتح وضع نموذجان مع نفس الـ 20 نصًا. جد أصغر حجم اختبار يسجّل فيه مرشّح 85% نسبة 90% أو أكثر في أقل من تشغيل واحد من 20.",
    takeaway: "درجة الاختبار عيّنة، ولها هامش يتقلّص كلما كبر الاختبار. اسأل كم نصًا اختُبر، وهل رأى النموذجان النصوص نفسها.",
  },
};

export default function TestSizeLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf0 = useMemo(() => numberFormat(lang, 0), [lang]);
  const nf2 = useMemo(() => numberFormat(lang, 2), [lang]);
  const [mode, setMode] = useState<"one" | "two">("one");
  const [n, setN] = useState(20);
  const [same, setSame] = useState(true);
  const [result, setResult] = useState<ReturnType<typeof runTests> | null>(null);
  const theory = atLeastRate(n, TRUE_P, n === 20 ? 18 / 20 : 0.9);
  const yours = interval(18, 20);
  const ran20 = result !== null && n === 20;
  const ran200 = result !== null && n === 200;
  const found = n === SMALLEST_N;

  const ever = useEver({ ran20, read18: ran20, ran200, twoModels: mode === "two" && same, foundSmallest: found });
  const lv = levels({
    ran20: ever.has("ran20"), read18: ever.has("read18"), ran200: ever.has("ran200"),
    twoModels: ever.has("twoModels"), foundSmallest: ever.has("foundSmallest"),
  });
  const allDone = lv.l1 && lv.l2 && lv.l3;
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const items = [
    ["l1", s.l1, s.l1d, s.h1, lv.l1],
    ["l2", s.l2, s.l2d, s.h2, lv.l2],
    ["l3", s.l3, s.l3d, s.h3, lv.l3],
  ] as const;
  const now = items.find((x) => !x[4]);
  const reset = () => { setMode("one"); setN(20); setSame(true); setResult(null); };
  const run = () => setResult(runTests(n, TRUE_P, 100, n * 17 + 1));

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.preset} value="yours" options={[["yours", s.yours]]} onChange={() => undefined} />
      <Segmented label={s.mode} value={mode} options={[["one", s.one], ["two", s.two]]} onChange={(v) => setMode(v as "one" | "two")} />
      <Segmented label={s.n} value={String(n)} options={[["20", nf0.format(20)], ["100", nf0.format(100)], ["118", nf0.format(118)], ["200", nf0.format(200)]]} onChange={(v) => { setN(Number(v)); setResult(null); }} />
      {mode === "two" && <label className="lb-row"><input type="checkbox" checked={same} onChange={(e) => setSame(e.target.checked)} /> {s.same}</label>}
      <button type="button" onClick={run}>{s.run}</button>
      {result && (
        <Figure label={s.yours} viewBox="0 0 300 80">
            {result.hits.map((h, i) => (
              <circle key={i} cx={10 + (h / n) * 280} cy={10 + (i % 10) * 6} r="2" fill={h >= result.thresh ? "#06c" : "#999"} />
            ))}
        </Figure>
      )}
      <table className="ak-table"><tbody>
        {n === 20 && <tr><th>{s.orMore}</th><td className="is-num"><bdi>{result ? nf0.format(result.count) : "—"} / {nf0.format(100)}</bdi> (<bdi>{nf2.format(theory.p)}</bdi>)</td></tr>}
        {n !== 20 && <tr><th>{s.rate}</th><td className="is-num"><bdi>{result ? nf0.format(result.count) : "—"}</bdi> (<bdi>{nf2.format(theory.p)}</bdi>)</td></tr>}
        <tr><th>{s.margin}</th><td className="is-num">±<bdi>{nf0.format(n === 20 ? YOUR_INTERVAL.marginPct : n === 100 ? FRIEND_INTERVAL.marginPct : Math.round(interval(Math.round(0.85 * n), n).marginPct))}</bdi></td></tr>
        <tr><th>{s.range}</th><td className="is-num"><bdi>{nf0.format(yours.lowPct)}–{nf0.format(yours.highPct)}%</bdi> / <bdi>{nf0.format(FRIEND_INTERVAL.lowPct)}–{nf0.format(FRIEND_INTERVAL.highPct)}%</bdi></td></tr>
        <tr><th>{s.friend}</th><td className="is-num"><bdi>{nf0.format(85)} / {nf0.format(100)}</bdi></td></tr>
      </tbody></table>
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(numberFormat(lang, 0).format([lv.l1, lv.l2, lv.l3].filter(Boolean).length), numberFormat(lang, 0).format(3))} items={items.map(([id, name, desc,, done]) => ({ id, name, desc, done }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
