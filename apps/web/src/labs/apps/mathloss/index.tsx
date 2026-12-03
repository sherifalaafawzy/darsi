import { useEffect, useMemo, useState } from "react";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../ai-kit";
import type { LabProps } from "../../types";
import { A_MISSES, B_MISSES, BUSES, BUSES_NO18, bestGuess, biggerMiss, guessErrors, levels, mae, mse } from "./model";

const S = {
  en: {
    intro: "A loss turns every miss into one number. Absolute error averages the sizes; squared error punishes a big miss far more, and can change the winner.",
    mode: "Mode", two: "Two recommenders", one: "One guess",
    kind: "Loss", abs: "Absolute", sq: "Squared",
    winner: "Winner", bigger: "Make the big miss bigger",
    with18: "With the 18", guess: "Your guess",
    a: "A", b: "B", mae: "Mean absolute error", mse: "Mean squared error",
    best: "Bottom of the curve",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Watch the winner change", l1d: "Switch between Absolute and Squared: A wins at 1.6, then B at 3.4.",
    l2: "Make the big miss bigger", l2d: "Press Make the big miss bigger and watch A’s squared loss jump.",
    l3: "Slide to the bottom", l3d: "In One guess, slide Your guess to the bottom of each curve, with and without the 18.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "A’s misses are one star four times and four once (MAE 1.6, MSE 4.0). B is two off four times and one once (MAE 1.8, MSE 3.4). Absolute picks A; squared picks B.",
    h2: "Make the big miss bigger stretches A’s four-star miss. Squared error listens to it even more.",
    h3: "For delays of 2, 3, 3, 4 and 18, the guess with the smallest squared loss is the mean, 6, and the smallest absolute loss is the median, 3. Without the 18, both bottoms are 3.",
    win: "You have seen a loss change the winner.",
    winBody: "A wins on absolute error at 1.6; B wins on squared error at 3.4. With the 18 the bottoms are 6 and 3; without it, both are 3.",
    try1: "In Two recommenders, switch between Absolute and Squared and watch the winner badge change: A at 1.6, then B at 3.4.",
    try2: "Press Make the big miss bigger, and watch how much A’s four-star miss counts in each loss.",
    try3: "In One guess, slide Your guess to the bottom of each curve, with and without the 18.",
    takeaway: "Choose the loss by what a big miss costs. Squared error listens to outliers; absolute error does not.",
  },
  ar: {
    intro: "الخسارة تحوّل كل خطأ إلى عدد واحد. والخطأ المطلق يوسّط الأحجام؛ والخطأ التربيعي يعاقب الخطأ الكبير أكثر بكثير، وقد يغيّر الفائز.",
    mode: "الوضع", two: "مرشِّحان", one: "تخمين واحد",
    kind: "الخسارة", abs: "المطلق", sq: "التربيعي",
    winner: "الفائز", bigger: "كبّر الخطأ الكبير",
    with18: "مع الـ 18", guess: "تخمينك",
    a: "أ", b: "ب", mae: "متوسط الخطأ المطلق", mse: "متوسط الخطأ التربيعي",
    best: "قاع المنحنى",
    levels: "المستويات", progress: (a: string, b: string) => `${a} من ${b} أُنجز`,
    l1: "شاهد تغيّر الفائز", l1d: "بدّل بين المطلق والتربيعي: يفوز أ عند 1.6، ثم ب عند 3.4.",
    l2: "كبّر الخطأ الكبير", l2d: "اضغط كبّر الخطأ الكبير وشاهد خسارة أ التربيعية تقفز.",
    l3: "انزلق إلى القاع", l3d: "في تخمين واحد، حرّك تخمينك إلى قاع كل منحنى، مع الـ 18 ومن دونه.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "أخطاء أ نجمة واحدة أربع مرات وأربع مرة واحدة (مطلق 1.6 وتربيعي 4.0). وب على بعد نجمتين أربع مرات وواحدة مرة (1.8 و3.4). المطلق يختار أ؛ والتربيعي يختار ب.",
    h2: "كبّر الخطأ الكبير يمدّ خطأ أ ذا الأربع نجوم. والخطأ التربيعي يصغي إليه أكثر.",
    h3: "لتأخيرات 2 و3 و3 و4 و18، التخمين ذو أصغر خسارة تربيعية هو المتوسط 6، وأصغر خسارة مطلقة هو الوسيط 3. ومن دون الـ 18، القاعان كلاهما 3.",
    win: "لقد رأيت خسارة تغيّر الفائز.",
    winBody: "يفوز أ بالخطأ المطلق عند 1.6؛ ويفوز ب بالتربيعي عند 3.4. ومع الـ 18 القاعان 6 و3؛ ومن دونه كلاهما 3.",
    try1: "في مرشِّحان، بدّل بين المطلق والتربيعي وشاهد شارة الفائز تتغيّر: أ عند 1.6، ثم ب عند 3.4.",
    try2: "اضغط كبّر الخطأ الكبير، وشاهد كم يحسب خطأ أ ذو الأربع نجوم في كل خسارة.",
    try3: "في تخمين واحد، حرّك تخمينك إلى قاع كل منحنى، مع الـ 18 ومن دونه.",
    takeaway: "اختر الخسارة بحسب كلفة الخطأ الكبير. فالتربيعي يصغي إلى الشاذ؛ والمطلق لا يفعل.",
  },
};

export default function MathLossLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf1 = useMemo(() => numberFormat(lang, 1), [lang]);
  const [mode, setMode] = useState<"two" | "one">("two");
  const [kind, setKind] = useState<"absolute" | "squared">("absolute");
  const [big, setBig] = useState(false);
  const [with18, setWith18] = useState(true);
  const [guess, setGuess] = useState(6);

  const aMiss = big ? biggerMiss(A_MISSES) : [...A_MISSES];
  const aMae = mae(aMiss), aMse = mse(aMiss);
  const bMae = mae(B_MISSES), bMse = mse(B_MISSES);
  const aScore = kind === "absolute" ? aMae : aMse;
  const bScore = kind === "absolute" ? bMae : bMse;
  const winner = aScore <= bScore ? "A" : "B";
  const buses = with18 ? BUSES : BUSES_NO18;
  const bottom = bestGuess(buses, kind);
  const gLoss = kind === "absolute" ? mae(guessErrors(buses, guess)) : mse(guessErrors(buses, guess));
  const atBottom = Math.abs(guess - bottom) < 0.15;

  const ever = useEver({
    seenAbs: kind === "absolute" && mode === "two",
    seenSq: kind === "squared" && mode === "two",
    bigger: big,
    bottomWith: mode === "one" && with18 && atBottom,
    bottomWithout: mode === "one" && !with18 && atBottom,
  });
  const lv = levels({
    seenAbs: ever.has("seenAbs"), seenSq: ever.has("seenSq"), bigger: ever.has("bigger"),
    bottomWith: ever.has("bottomWith"), bottomWithout: ever.has("bottomWithout"),
  });
  const allDone = lv.l1 && lv.l2 && lv.l3;
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const items = [
    ["l1", s.l1, s.l1d, s.h1, lv.l1],
    ["l2", s.l2, s.l2d, s.h2, lv.l2],
    ["l3", s.l3, s.l3d, s.h3, lv.l3],
  ] as const;
  const now = items.find((x) => !x[4]);
  const reset = () => { setMode("two"); setKind("absolute"); setBig(false); setWith18(true); setGuess(6); };

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.mode} value={mode} options={[["two", s.two], ["one", s.one]]} onChange={(v) => setMode(v as "two" | "one")} />
      <Segmented label={s.kind} value={kind} options={[["absolute", s.abs], ["squared", s.sq]]} onChange={(v) => setKind(v as "absolute" | "squared")} />
      {mode === "two" && <>
        <button type="button" onClick={() => setBig(true)}>{s.bigger}</button>
        <table className="ak-table"><tbody>
          <tr><th>{s.a}</th><td className="is-num"><bdi>{nf1.format(aScore)}</bdi></td></tr>
          <tr><th>{s.b}</th><td className="is-num"><bdi>{nf1.format(bScore)}</bdi></td></tr>
          <tr className="is-on"><th>{s.winner}</th><td>{winner === "A" ? s.a : s.b}</td></tr>
        </tbody></table>
      </>}
      {mode === "one" && <>
        <label className="lb-row"><input type="checkbox" checked={with18} onChange={(e) => setWith18(e.target.checked)} /> {s.with18}</label>
        <label className="lb-row">{s.guess}: <bdi>{nf1.format(guess)}</bdi>
          <input type="range" min={0} max={12} step={0.5} value={guess} aria-label={s.guess} onChange={(e) => setGuess(Number(e.target.value))} />
        </label>
        <table className="ak-table"><tbody>
          <tr><th>{kind === "absolute" ? s.mae : s.mse}</th><td className="is-num"><bdi>{nf1.format(gLoss)}</bdi></td></tr>
          <tr><th>{s.best}</th><td className="is-num"><bdi>{nf1.format(bottom)}</bdi></td></tr>
        </tbody></table>
      </>}
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(numberFormat(lang, 0).format([lv.l1, lv.l2, lv.l3].filter(Boolean).length), numberFormat(lang, 0).format(3))} items={items.map(([id, name, desc,, done]) => ({ id, name, desc, done }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
