import { useEffect, useMemo, useState } from "react";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../ai-kit";
import type { LabProps } from "../../types";
import {
  BATCH_DAYS, DAY_CLOUDY, DAY_SEASON, HAT_B, HAT_W, LAYER_2X3, LAYER_IN, LOST_OASIS, PIXEL, PLANE,
  READER_BIASES, READERS, STACK_W1, STACK_W2, type Mat, type Vec,
  batchProduct, det2, isMirror, layer, levels, matVec, oneLayerEquivalent, shapeFits, stackForward,
} from "./model";

const S = {
  en: {
    intro: "Four numbers can move every pixel, and the same grid is a layer: one neuron per row, one input per column.",
    tab: "Tab", plane: "Plane", layerTab: "Layer", stack: "Stack",
    preset: "Preset", custom: "Custom", oasis: "Lost Oasis", hats: "Umbrella and sun hat",
    matrix: "Matrix", point: "Point", showPoint: "Show the point", showSums: "Show the sums",
    a11: "Row 1, col 1", a12: "Row 1, col 2", a21: "Row 2, col 1", a22: "Row 2, col 2",
    lands: "Lands on", area: "Area",
    input: "Input", inLen: "Input length", out: "Output", warn: "Shape warning: the layer’s columns must match the input’s length.",
    poetry: "Poetry",
    you: "You", karim: "Karim", sara: "Sara",
    layer1: "Layer 1", layer2: "Layer 2",
    bend: "Bend between layers", none: "None", relu: "ReLU",
    mid: "Middle (W1x)", two: "Two-layer answer", shortcut: "Shortcut",
    equiv: "One-layer equivalent",
    collapses: "Collapses to one layer", on: "On", off: "Off",
    batch: "Batch",
    mirror: "Mirror found",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Show a product", l1d: "Show the point (4, 2), or show the Lost Oasis or umbrella sums.",
    l2: "Change the picture", l2d: "Set a quarter turn, feed (3, 1, 2) to the 2×3 layer, change poetry to 2, or switch the day to (0, 0, 1).",
    l3: "Mirror, ReLU or a batch", l3d: "Make a left-to-right mirror, find an input ReLU changes and one it does not, or switch on Batch.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "On Plane, with the matrix 2, 1, 0, 1, press Show the point: (1, 2) lands on (4, 2) and the area is 2. On Layer, Show the sums reads 1 × 2 + 1 × 1 + (−1) × 0 + 1 = 4, or umbrella and sun hat (3, -2).",
    h2: "Set the matrix to 0, −1, 1, 0 for a quarter turn. Or feed 3, 1, 2 into the 2×3 layer (outputs 7 and 3). Or change poetry from 0 to 2: Sara’s stars rise to 5, yours fall to 2, Karim stays 3. Or change the day to (0, 0, 1) and read (1, 2).",
    h3: "On Plane, a matrix that mirrors left to right is −1, 0, 0, 1. On Stack, Layer 1 = 2, 1, 0, 1 and Layer 2 = 1, −1 send (1, 2) to 2 on both routes; ReLU on (−1, 1) makes the two-layer answer −1 and turns the badge off. Batch with three days gives six numbers.",
    win: "You have read a matrix as a layer.",
    winBody: "The matrix 2, 1, 0, 1 sends (1, 2) to (4, 2). A 2×3 layer turns (3, 1, 2) into (7, 3). Two linear layers collapse to one; a ReLU between them does not.",
    try1: "On the Plane tab, with the matrix 2, 1, 0, 1, press Show the point: (1, 2) lands on (4, 2) and the grey square becomes a parallelogram of area 2.",
    try2: "On the Layer tab, feed 3, 1, 2 into the 2×3 layer (outputs 7 and 3), or press Show the sums for Lost Oasis or Umbrella and sun hat, then change poetry or the day.",
    try3: "On Plane, make a matrix that mirrors the picture left to right. On Stack, compare both routes, then set Bend between layers to ReLU. Or switch on Batch with the three days.",
    takeaway: "A layer is a matrix times a vector, plus a bias. The shape must fit, and a bend between layers stops two layers collapsing to one.",
  },
  ar: {
    intro: "أربعة أعداد يمكن أن تحرّك كل بكسل، والشبكة نفسها طبقة: عصبون واحد لكل صف، ومدخل واحد لكل عمود.",
    tab: "التبويب", plane: "المستوى", layerTab: "الطبقة", stack: "الرصّ",
    preset: "الإعداد الجاهز", custom: "مخصّص", oasis: "الواحة الضائعة", hats: "المظلة وقبعة الشمس",
    matrix: "المصفوفة", point: "النقطة", showPoint: "أظهر النقطة", showSums: "أظهر المجاميع",
    a11: "صف 1، عمود 1", a12: "صف 1، عمود 2", a21: "صف 2، عمود 1", a22: "صف 2، عمود 2",
    lands: "تقع على", area: "المساحة",
    input: "المدخل", inLen: "طول المدخل", out: "المخرج", warn: "تحذير الشكل: يجب أن تطابق أعمدة الطبقة طول المدخل.",
    poetry: "الشعر",
    you: "أنت", karim: "كريم", sara: "سارة",
    layer1: "الطبقة 1", layer2: "الطبقة 2",
    bend: "انحناء بين الطبقتين", none: "بلا", relu: "ريلو",
    mid: "الوسط (W1x)", two: "جواب الطبقتين", shortcut: "الطريق المختصر",
    equiv: "المكافئ بطبقة واحدة",
    collapses: "ينهار إلى طبقة واحدة", on: "تشغيل", off: "إيقاف",
    batch: "دفعة",
    mirror: "وُجد الانعكاس",
    levels: "المستويات", progress: (a: string, b: string) => `${a} من ${b} أُنجز`,
    l1: "أظهر حاصلًا", l1d: "أظهر النقطة (4, 2)، أو أظهر مجاميع الواحة الضائعة أو المظلة.",
    l2: "غيّر الصورة", l2d: "اضبط ربع دورة، أو مرّر (3, 1, 2) إلى الطبقة 2×3، أو غيّر الشعر إلى 2، أو غيّر اليوم إلى (0, 0, 1).",
    l3: "انعكاس أو ريلو أو دفعة", l3d: "اصنع انعكاسًا يسارًا يمينًا، أو جد مدخلًا يغيّره ريلو وآخر لا يغيّره، أو شغّل الدفعة.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "في المستوى، مع المصفوفة 2 و1 و0 و1، اضغط أظهر النقطة: تقع (1, 2) على (4, 2) والمساحة 2. وفي الطبقة، أظهر المجاميع يقرأ 1 × 2 + 1 × 1 + (−1) × 0 + 1 = 4، أو المظلة وقبعة الشمس (3, -2).",
    h2: "اضبط المصفوفة على 0 و−1 و1 و0 لربع دورة. أو مرّر 3 و1 و2 إلى الطبقة 2×3 (المخرجان 7 و3). أو غيّر الشعر من 0 إلى 2: نجوم سارة تصعد إلى 5، ونجومك تهبط إلى 2، وكريم يبقى 3. أو غيّر اليوم إلى (0, 0, 1) واقرأ (1, 2).",
    h3: "في المستوى، المصفوفة التي تعكس يسارًا يمينًا هي −1 و0 و0 و1. وفي الرصّ، الطبقة 1 = 2 و1 و0 و1 والطبقة 2 = 1 و−1 ترسلان (1, 2) إلى 2 في الطريقين؛ وريلو على (−1, 1) يجعل جواب الطبقتين −1 ويطفئ الشارة. والدفعة بثلاثة أيام تعطي ستة أعداد.",
    win: "لقد قرأت مصفوفة كطبقة.",
    winBody: "المصفوفة 2 و1 و0 و1 ترسل (1, 2) إلى (4, 2). وطبقة 2×3 تحوّل (3, 1, 2) إلى (7, 3). وطبقتان خطيتان تنهاران إلى واحدة؛ أما ريلو بينهما فلا.",
    try1: "في تبويب المستوى، مع المصفوفة 2 و1 و0 و1، اضغط أظهر النقطة: تقع (1, 2) على (4, 2) ويصبح المربع الرمادي متوازي أضلاع مساحته 2.",
    try2: "في تبويب الطبقة، مرّر 3 و1 و2 إلى الطبقة 2×3 (المخرجان 7 و3)، أو اضغط أظهر المجاميع للواحة الضائعة أو المظلة وقبعة الشمس، ثم غيّر الشعر أو اليوم.",
    try3: "في المستوى، اصنع مصفوفة تعكس الصورة يسارًا يمينًا. وفي الرصّ، قارن الطريقين، ثم اضبط الانحناء بين الطبقتين على ريلو. أو شغّل الدفعة بثلاثة أيام.",
    takeaway: "الطبقة مصفوفة في متجه، زائد انحياز. ويجب أن يطابق الشكل، والانحناء بين الطبقتين يمنع انهيار طبقتين إلى واحدة.",
  },
};

type Tab = "plane" | "layer" | "stack";
type Preset = "custom" | "oasis" | "hats";

function parseGrid(text: string, rows: number, cols: number): Mat {
  const nums = text.split(/[,\s]+/).filter(Boolean).map(Number);
  const M: Mat = [];
  for (let i = 0; i < rows; i++) M.push(nums.slice(i * cols, (i + 1) * cols).map((n) => (Number.isFinite(n) ? n : 0)));
  while (M.length < rows) M.push(Array.from({ length: cols }, () => 0));
  for (const row of M) while (row.length < cols) row.push(0);
  return M;
}
function fmtMat(M: Mat) {
  return M.map((r) => r.join(", ")).join(", ");
}
function fmtVec(v: Vec) {
  return v.join(", ");
}

export default function MatrixLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf = useMemo(() => numberFormat(lang, 0), [lang]);
  const [tab, setTab] = useState<Tab>("plane");
  const [preset, setPreset] = useState<Preset>("custom");
  const [M, setM] = useState<Mat>(PLANE.map((r) => [...r]));
  const [pt, setPt] = useState<Vec>([...PIXEL]);
  const [shown, setShown] = useState(false);
  const [layerM, setLayerM] = useState<Mat>(LAYER_2X3.map((r) => [...r]));
  const [layerIn, setLayerIn] = useState<Vec>([...LAYER_IN]);
  const [inLen, setInLen] = useState(3);
  const [poetry, setPoetry] = useState(0);
  const [day, setDay] = useState<Vec>([...DAY_CLOUDY]);
  const [shownSums, setShownSums] = useState(false);
  const [w1, setW1] = useState<Mat>(STACK_W1.map((r) => [...r]));
  const [w2, setW2] = useState<Mat>(STACK_W2.map((r) => [...r]));
  const [sx, setSx] = useState<Vec>([1, 2]);
  const [bend, setBend] = useState<"none" | "relu">("none");
  const [batched, setBatched] = useState(false);

  const out = shapeFits(M, pt) ? matVec(M, pt) : [];
  const area = det2(M);
  const mirror = isMirror(M);
  const layerInput = layerIn.slice(0, inLen);
  const layerOk = shapeFits(layerM, layerInput);
  const layerOut = layerOk ? matVec(layerM, layerInput) : [];
  const book = [LOST_OASIS[0], LOST_OASIS[1], poetry];
  const readers = layer(READERS, READER_BIASES, book);
  const hatsOut = layer(HAT_W, HAT_B, day);
  const batchOut = batchProduct(HAT_W, BATCH_DAYS).map((row, i) => row.map((v) => v + HAT_B[i]));
  const st = stackForward(w1, w2, sx, bend);
  const equiv = oneLayerEquivalent(w1, w2);

  const ever = useEver({
    shownPoint: shown && out[0] === 4 && out[1] === 2,
    quarter: M[0][0] === 0 && M[0][1] === -1 && M[1][0] === 1 && M[1][1] === 0,
    layerOut: layerOk && layerOut[0] === 7 && layerOut[1] === 3,
    shapeWarn: inLen === 2 && !layerOk,
    mirror,
    stackLinear: st.two[0] === 2 && st.shortcut[0] === 2 && bend === "none",
    stackRelu: bend === "relu" && st.two[0] === -1 && st.shortcut[0] === -2,
    oasisSums: shownSums && preset === "oasis" && readers[0] === 4,
    poetry2: preset === "oasis" && poetry === 2 && readers[2] === 5,
    hats: shownSums && preset === "hats" && hatsOut[0] === 3 && hatsOut[1] === -2,
    hatsDay: shownSums && preset === "hats" && day[0] === 0 && day[2] === 1 && hatsOut[0] === 1 && hatsOut[1] === 2,
    batch: batched && preset === "hats",
  });
  const lv = levels({
    shownPoint: ever.has("shownPoint"),
    quarter: ever.has("quarter"),
    layerOut: ever.has("layerOut"),
    shapeWarn: ever.has("shapeWarn"),
    mirror: ever.has("mirror"),
    stackLinear: ever.has("stackLinear"),
    stackRelu: ever.has("stackRelu"),
    oasisSums: ever.has("oasisSums"),
    poetry2: ever.has("poetry2"),
    hats: ever.has("hats") || ever.has("hatsDay"),
    batch: ever.has("batch"),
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
    setTab("plane"); setPreset("custom"); setM(PLANE.map((r) => [...r])); setPt([...PIXEL]); setShown(false);
    setLayerM(LAYER_2X3.map((r) => [...r])); setLayerIn([...LAYER_IN]); setInLen(3);
    setPoetry(0); setDay([...DAY_CLOUDY]); setShownSums(false);
    setW1(STACK_W1.map((r) => [...r])); setW2(STACK_W2.map((r) => [...r])); setSx([1, 2]); setBend("none"); setBatched(false);
  };

  const num = (n: number) => <bdi>{nf.format(n)}</bdi>;

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.tab} value={tab} options={[["plane", s.plane], ["layer", s.layerTab], ["stack", s.stack]]} onChange={(v) => setTab(v as Tab)} />

      {tab === "plane" && <>
        <label className="lb-row">{s.matrix}{" "}
          <input aria-label={s.matrix} value={fmtMat(M)} onChange={(e) => setM(parseGrid(e.target.value, 2, 2))} />
        </label>
        <label className="lb-row">{s.point}{" "}
          <input aria-label={s.point} value={fmtVec(pt)} onChange={(e) => setPt(parseGrid(e.target.value, 1, 2)[0])} />
        </label>
        <button type="button" onClick={() => setShown(true)}>{s.showPoint}</button>
        {shown && <div className="lb-panel" aria-live="polite">
          <table className="ak-table"><tbody>
            <tr><th>{s.lands}</th><td className="is-num">(<bdi>{out.map((n) => nf.format(n)).join(", ")}</bdi>)</td></tr>
            <tr><th>{s.area}</th><td className="is-num">{num(area)}</td></tr>
          </tbody></table>
          {mirror && <p className="ak-badge">{s.mirror}</p>}
        </div>}
      </>}

      {tab === "layer" && <>
        <Segmented label={s.preset} value={preset} options={[["custom", s.custom], ["oasis", s.oasis], ["hats", s.hats]]} onChange={(v) => { setPreset(v as Preset); setShownSums(false); }} />
        {preset === "custom" && <>
          <label className="lb-row">{s.matrix}{" "}
            <input aria-label={s.matrix} value={fmtMat(layerM)} onChange={(e) => setLayerM(parseGrid(e.target.value, 2, 3))} />
          </label>
          <label className="lb-row">{s.input}{" "}
            <input aria-label={s.input} value={fmtVec(layerIn)} onChange={(e) => setLayerIn(parseGrid(e.target.value, 1, 3)[0])} />
          </label>
          <Segmented label={s.inLen} value={String(inLen)} options={[["3", nf.format(3)], ["2", nf.format(2)]]} onChange={(v) => setInLen(Number(v))} />
          <div className="lb-panel" aria-live="polite">
            {layerOk
              ? <p>{s.out}: (<bdi>{layerOut.map((n) => nf.format(n)).join(", ")}</bdi>)</p>
              : <p className="ak-badge">{s.warn}</p>}
          </div>
        </>}
        {preset === "oasis" && <>
          <Segmented label={s.poetry} value={String(poetry)} options={[["0", nf.format(0)], ["2", nf.format(2)]]} onChange={(v) => setPoetry(Number(v))} />
          <button type="button" onClick={() => setShownSums(true)}>{s.showSums}</button>
          {shownSums && <table className="ak-table"><tbody>
            <tr><th>{s.you}</th><td className="is-num">{num(readers[0])}</td></tr>
            <tr><th>{s.karim}</th><td className="is-num">{num(readers[1])}</td></tr>
            <tr><th>{s.sara}</th><td className="is-num">{num(readers[2])}</td></tr>
            <tr><td colSpan={2}>1 × 2 + 1 × 1 + (−1) × {nf.format(poetry)} + 1 = {num(readers[0])}</td></tr>
          </tbody></table>}
        </>}
        {preset === "hats" && <>
          <Segmented label={s.input} value={day.join(",")} options={[[DAY_CLOUDY.join(","), "(1, 1, 0)"], [DAY_SEASON.join(","), "(0, 0, 1)"]]} onChange={(v) => setDay(v.split(",").map(Number))} />
          <label className="lb-row"><input type="checkbox" checked={batched} onChange={(e) => setBatched(e.target.checked)} /> {s.batch}</label>
          <button type="button" onClick={() => setShownSums(true)}>{s.showSums}</button>
          {shownSums && <table className="ak-table"><tbody>
            {!batched && <tr><th>{s.out}</th><td className="is-num">(<bdi>{hatsOut.map((n) => String(n)).join(", ")}</bdi>)</td></tr>}
            {batched && <tr><th>{s.batch}</th><td className="is-num"><bdi>{batchOut.map((r) => r.join(", ")).join(" / ")}</bdi></td></tr>}
          </tbody></table>}
        </>}
      </>}

      {tab === "stack" && <>
        <label className="lb-row">{s.layer1}{" "}
          <input aria-label={s.layer1} value={fmtMat(w1)} onChange={(e) => setW1(parseGrid(e.target.value, 2, 2))} />
        </label>
        <label className="lb-row">{s.layer2}{" "}
          <input aria-label={s.layer2} value={fmtMat(w2)} onChange={(e) => setW2(parseGrid(e.target.value, 1, 2))} />
        </label>
        <label className="lb-row">{s.input}{" "}
          <input aria-label={s.input} value={fmtVec(sx)} onChange={(e) => setSx(parseGrid(e.target.value, 1, 2)[0])} />
        </label>
        <Segmented label={s.bend} value={bend} options={[["none", s.none], ["relu", s.relu]]} onChange={(v) => setBend(v as "none" | "relu")} />
        <div className="lb-panel">
          <table className="ak-table"><tbody>
            <tr><th>{s.mid}</th><td className="is-num">(<bdi>{st.mid.join(", ")}</bdi>)</td></tr>
            <tr><th>{s.two}</th><td className="is-num">(<bdi>{st.two.join(", ")}</bdi>)</td></tr>
            <tr><th>{s.shortcut}</th><td className="is-num">(<bdi>{st.shortcut.join(", ")}</bdi>)</td></tr>
            <tr><th>{s.equiv}</th><td className="is-num">(<bdi>{equiv[0].join(", ")}</bdi>)</td></tr>
            <tr className="is-on"><th>{s.collapses}</th><td>{st.collapses ? s.on : s.off}</td></tr>
          </tbody></table>
        </div>
      </>}

      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(numberFormat(lang, 0).format([lv.l1, lv.l2, lv.l3].filter(Boolean).length), numberFormat(lang, 0).format(3))} items={items.map(([id, name, desc,, done]) => ({ id, name, desc, done }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
