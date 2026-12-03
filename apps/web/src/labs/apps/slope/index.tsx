import { useEffect, useMemo, useState } from "react";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS } from "../../kit/strings";
import { Figure, Hint, Levels, numberFormat, useEver, Win } from "../../ai-kit";
import type { LabProps } from "../../types";
import { RATE_BIG, RATE_CLIMB, RATE_GOOD, RATE_ONE, RATE_TINY, factor, levels, loss, measuredSlope, slope, step } from "./model";

const S = {
  en: {
    intro: "A loss bowl has a bottom. Gradient descent steps against the slope: new w = w − rate × slope. The rate can settle, bounce, or climb away.",
    preset: "Preset", bowl: "Adventure bowl", adventure: "Your adventure weight",
    rate: "Learning rate", good: "Good", big: "Too big", tiny: "Tiny", climb: "Climb", one: "One step", custom: "Custom",
    showF: "Show the formula",
    oneStep: "One step", run: "Run",
    weight: "w", loss: "Loss", slope: "Slope", measured: "Measured slope", formula: "5w − 10", fact: "Factor 1 − 5 × rate",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Four good steps", l1d: "With the rate on Good (0.1), press One step four times: 1, 1.5, 1.75, 1.875. You can also show the formula at w = 0 and w = 1.5.",
    l2: "Too big", l2d: "Choose Too big (0.4) and press Run: watch w bounce between 0 and 4.",
    l3: "Tiny or one step", l3d: "Try Tiny (0.02) and watch it crawl, or find the rate that lands on the bottom in one step (0.2).",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Start at w = 0. With rate 0.1 the slope is −10, so the first step is 1, then 1.5, 1.75 and 1.875, with losses 3, 1.125, 0.656 and 0.539. The formula 5w − 10 matches the measured slope.",
    h2: "At 0.4 the factor is 1 − 5 × 0.4 = −1, so w jumps 0, 4, 0, 4 and never settles. At 0.5 it climbs away.",
    h3: "At 0.02, w has reached only 1.30 after ten steps. The rate that lands on the bottom in one step is 0.2, because the first slope is −10 and 0 − 0.2 × (−10) = 2.",
    win: "You have walked the bowl.",
    winBody: "Four good steps go 1, 1.5, 1.75, 1.875. A rate of 0.4 bounces, 0.5 climbs away, 0.02 crawls, and 0.2 lands on the bottom in one step.",
    try1: "With the learning rate on Good (0.1), press One step four times and say each new w before you press: 1, 1.5, 1.75, 1.875.",
    try2: "Choose Too big (0.4) and press Run: watch w bounce between 0 and 4. Then try 0.5, and watch it climb away.",
    try3: "Try Tiny (0.02) and watch it crawl. Then find the rate that lands on the bottom in one step. Switch on Show the formula and compare the measured slope with 5w − 10.",
    takeaway: "Gradient descent steps against the slope. A good rate settles near the bottom; too big a rate bounces or climbs; a tiny rate crawls.",
  },
  ar: {
    intro: "لووعاء الخسارة قاع. والانحدار التدريجي يخطو عكس الميل: و الجديدة = و − المعدّل × الميل. ويمكن للمعدّل أن يستقر أو يرتد أو يصعد بعيدًا.",
    preset: "الإعداد الجاهز", bowl: "وعاء المغامرة", adventure: "وزن مغامرتك",
    rate: "معدّل التعلّم", good: "جيد", big: "كبير جدًا", tiny: "ضئيل", climb: "صعود", one: "خطوة واحدة", custom: "مخصّص",
    showF: "أظهر القانون",
    oneStep: "خطوة واحدة", run: "شغّل",
    weight: "و", loss: "الخسارة", slope: "الميل", measured: "الميل المقاس", formula: "5و − 10", fact: "المعامل 1 − 5 × المعدّل",
    levels: "المستويات", progress: (a: string, b: string) => `${a} من ${b} أُنجز`,
    l1: "أربع خطوات جيدة", l1d: "مع المعدّل على جيد (0.1)، اضغط خطوة واحدة أربع مرات: 1 و1.5 و1.75 و1.875. ويمكنك أيضًا إظهار القانون عند و = 0 وو = 1.5.",
    l2: "كبير جدًا", l2d: "اختر كبير جدًا (0.4) واضغط شغّل: شاهد و يرتد بين 0 و4.",
    l3: "ضئيل أو خطوة واحدة", l3d: "جرّب ضئيل (0.02) وشاهده يزحف، أو جد المعدّل الذي يهبط إلى القاع في خطوة واحدة (0.2).",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "ابدأ عند و = 0. مع معدّل 0.1 الميل −10، فالخطة الأولى 1 ثم 1.5 و1.75 و1.875، بخسائر 3 و1.125 و0.656 و0.539. والقانون 5و − 10 يطابق الميل المقاس.",
    h2: "عند 0.4 المعامل هو 1 − 5 × 0.4 = −1، فتقفز و 0 و4 و0 و4 ولا تستقر. وعند 0.5 تصعد بعيدًا.",
    h3: "عند 0.02، تصل و إلى 1.30 فقط بعد عشر خطوات. والمعدّل الذي يهبط إلى القاع في خطوة واحدة هو 0.2، لأن الميل الأول −10 و 0 − 0.2 × (−10) = 2.",
    win: "لقد مشيت على الوعاء.",
    winBody: "أربع خطوات جيدة تسير 1 و1.5 و1.75 و1.875. ومعدّل 0.4 يرتد، و0.5 يصعد بعيدًا، و0.02 يزحف، و0.2 يهبط إلى القاع في خطوة واحدة.",
    try1: "مع معدّل التعلّم على جيد (0.1)، اضغط خطوة واحدة أربع مرات وقل كل و جديدة قبل أن تضغط: 1 و1.5 و1.75 و1.875.",
    try2: "اختر كبير جدًا (0.4) واضغط شغّل: شاهد و يرتد بين 0 و4. ثم جرّب 0.5، وشاهده يصعد بعيدًا.",
    try3: "جرّب ضئيل (0.02) وشاهده يزحف. ثم جد المعدّل الذي يهبط إلى القاع في خطوة واحدة. وشغّل أظهر القانون وقارن الميل المقاس بـ 5و − 10.",
    takeaway: "الانحدار التدريجي يخطو عكس الميل. معدّل جيد يستقر قرب القاع؛ ومعدّل أكبر مما ينبغي يرتد أو يصعد؛ ومعدّل ضئيل يزحف.",
  },
};

const RATES: Record<string, number> = { good: RATE_GOOD, big: RATE_BIG, tiny: RATE_TINY, climb: RATE_CLIMB, one: RATE_ONE };

export default function SlopeLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf2 = useMemo(() => numberFormat(lang, 2), [lang]);
  const nf3 = useMemo(() => numberFormat(lang, 3), [lang]);
  const [kind, setKind] = useState("good");
  const [rate, setRate] = useState(RATE_GOOD);
  const [w, setW] = useState(0);
  const [path, setPath] = useState<number[]>([0]);
  const [formula, setFormula] = useState(false);
  const [ranBig, setRanBig] = useState(false);

  const sl = slope(w);
  const meas = measuredSlope(w);
  const L = loss(w);
  const goodPath = path.length === 5 && path[1] === 1 && path[2] === 1.5 && path[3] === 1.75 && path[4] === 1.875;
  const bounced = ranBig && path.includes(0) && path.includes(4);
  const crawled = kind === "tiny" && path.length > 8;
  const oneShot = path.length >= 2 && path[1] === 2 && rate === RATE_ONE;

  const ever = useEver({ goodPath, bounced, crawled, formula: formula && (w === 0 || w === 1.5), oneShot });
  const lv = levels({
    fourGood: ever.has("goodPath") || ever.has("formula"),
    bounced: ever.has("bounced"),
    crawled: ever.has("crawled"),
    formula: ever.has("formula"),
    oneStep: ever.has("oneShot"),
  });
  const allDone = lv.l1 && lv.l2 && lv.l3;
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const items = [
    ["l1", s.l1, s.l1d, s.h1, lv.l1],
    ["l2", s.l2, s.l2d, s.h2, lv.l2],
    ["l3", s.l3, s.l3d, s.h3, lv.l3],
  ] as const;
  const now = items.find((x) => !x[4]);
  const reset = () => { setKind("good"); setRate(RATE_GOOD); setW(0); setPath([0]); setFormula(false); setRanBig(false); };
  const setKindRate = (v: string) => { setKind(v); setRate(RATES[v] ?? rate); setW(0); setPath([0]); };
  const one = () => { const nw = step(w, rate); setW(nw); setPath((p) => [...p, nw]); };
  const run = () => {
    let cur = 0;
    const next = [0];
    for (let i = 0; i < 8; i++) { cur = step(cur, rate); next.push(cur); }
    setW(cur); setPath(next);
    if (Math.abs(rate - RATE_BIG) < 1e-9) setRanBig(true);
  };

  const lMax = 30;
  const pts = Array.from({ length: 41 }, (_, i) => {
    const x = (i / 40) * 4;
    return `${8 + (x / 4) * 280},${120 - (loss(x) / lMax) * 100}`;
  }).join(" ");

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.preset} value="adventure" options={[["adventure", s.adventure]]} onChange={() => undefined} />
      <Segmented label={s.rate} value={kind} options={[["good", `${s.good} (0.1)`], ["big", `${s.big} (0.4)`], ["tiny", `${s.tiny} (0.02)`], ["climb", `${s.climb} (0.5)`], ["one", `${s.one} (0.2)`]]} onChange={setKindRate} />
      <label className="lb-row"><input type="checkbox" checked={formula} onChange={(e) => setFormula(e.target.checked)} /> {s.showF}</label>
      <div className="lb-row" style={{ display: "flex", gap: 8 }}>
        <button type="button" onClick={one}>{s.oneStep}</button>
        <button type="button" onClick={run}>{s.run}</button>
      </div>
      <Figure label={s.bowl} viewBox="0 0 300 140">
          <polyline fill="none" stroke="currentColor" points={pts} />
          <circle cx={8 + (Math.max(0, Math.min(w, 4)) / 4) * 280} cy={120 - (Math.max(0, Math.min(L, lMax)) / lMax) * 100} r="5" fill="#06c" />
      </Figure>
      <div className="lb-panel" aria-live="polite">
        <table className="ak-table"><tbody>
          <tr><th>{s.weight}</th><td className="is-num"><bdi>{nf3.format(w)}</bdi></td></tr>
          <tr><th>{s.loss}</th><td className="is-num"><bdi>{nf3.format(L)}</bdi></td></tr>
          <tr><th>{s.slope}</th><td className="is-num"><bdi>{nf2.format(sl)}</bdi></td></tr>
          {formula && <>
            <tr><th>{s.measured}</th><td className="is-num"><bdi>{nf2.format(meas)}</bdi></td></tr>
            <tr><th>{s.formula}</th><td className="is-num"><bdi>{nf2.format(sl)}</bdi></td></tr>
            <tr><th>{s.fact}</th><td className="is-num"><bdi>{nf2.format(factor(rate))}</bdi></td></tr>
          </>}
          <tr><th>Path</th><td className="is-num"><bdi>{path.map((x) => nf3.format(x)).join(", ")}</bdi></td></tr>
        </tbody></table>
      </div>
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(numberFormat(lang, 0).format([lv.l1, lv.l2, lv.l3].filter(Boolean).length), numberFormat(lang, 0).format(3))} items={items.map(([id, name, desc,, done]) => ({ id, name, desc, done }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
