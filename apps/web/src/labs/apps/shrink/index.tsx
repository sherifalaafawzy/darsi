import { useEffect, useMemo, useState } from "react";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../edge-kit";
import type { LabProps } from "../../types";
import {
  type Bits, type ConvKind, type MemoryPreset, type StepId,
  CHANNEL_OPTIONS, DEFAULT_BITS, DEFAULT_CIN, DEFAULT_COUT, DEFAULT_INPUT, DEFAULT_KERNEL, DEFAULT_LAYERS, DEFAULT_NEURONS,
  FLASH_TARGET, HALL, INPUT_OPTIONS, KERNEL_OPTIONS, LAYER_OPTIONS, NEURON_OPTIONS,
  boardAccuracy, boardBytes, boardParams, fitsFlash, hallFits, kb, layerCounts, levels, timesFewer,
} from "./model";

const S = {
  en: {
    intro: "A convolution mixes each pixel with its neighbours. A depthwise separable layer does the same job with far fewer weights, so a hall person detector can fit a chip that must not keep a picture.",
    step: "Step", layer: "Layer", memory: "Memory",
    input: "Input", inCh: "In channels", outCh: "Out channels", kernel: "Kernel",
    kind: "Kind", standard: "Standard", depthwise: "Depthwise separable",
    weights: "Weights", macs: "MACs", fewer: "Times fewer",
    fewerN: (n: string) => `${n} times fewer`,
    preset: "Model", hall: "Hall person detector", board: "Custom network",
    picture: "Picture", pictureBytes: "96 × 96 grey picture",
    params: "Parameters", limitFlash: "Flash limit", limitMacs: "MAC limit",
    fits: "Fits", yes: "Yes", no: "No", kb: (n: string) => `${n} KB`,
    million: (n: string) => `${n} million`,
    note: "Each frame lives in RAM for one frame and is overwritten by the next; only “occupied” or “empty” leaves the chip.",
    layers: "Layers", neurons: "Neurons", bits: "Bits", prune: "Pruning",
    pct: (n: string) => `${n}%`,
    size: "Size", accuracy: "Accuracy", target: "64 KB flash",
    fit64: "Fits 64 KB", keep90: "Keeps 90% accuracy",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "A cheaper layer", l1d: "Set Input 48, In channels 32, Out channels 64 and Kernel 3, and switch between Standard and Depthwise separable.",
    l2: "More channels, a smaller picture", l2d: "Set Out channels to 128 and Input to 24, and compare the weights again.",
    l3: "Hall person detector", l3d: "Open Memory and choose Hall person detector. Read its 36,626 parameters and 3.7 million MACs against the 250 KB and 60 million limits.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Step Layer. Set Input 48, In channels 32, Out channels 64 and Kernel 3. Standard has 18,432 weights and 42,467,328 MACs. Depthwise separable has 2,336 weights and 5,382,144 MACs, 7.9 times fewer.",
    h2: "Set Out channels to 128 and Input to 24, and switch between Standard and Depthwise separable again. The saving gets closer to nine as the number of output channels grows.",
    h3: "Open Memory and choose Hall person detector: a 96 × 96 grey picture (9,216 bytes), 36,626 parameters and 3.7 million MACs, well inside 250 KB and 60 million multiply-adds.",
    win: "The hall detector fits, and it never keeps a picture.",
    winBody: "A depthwise separable layer at 48, 32, 64 and 3 is 7.9 times cheaper than a standard one. The hall person detector has 36,626 parameters and 3.7 million MACs, inside the 250 KB and 60 million limits. Only “occupied” or “empty” leaves the chip.",
    try1: "Open Make it fit, step Layer, set Input 48, In channels 32, Out channels 64 and Kernel 3, and switch between Standard and Depthwise separable.",
    try2: "Set Out channels to 128 and Input to 24, and compare the weights and MACs again.",
    try3: "Open Memory to choose Hall person detector, and read the parameters, MACs and picture size against the chip’s limits. You can also try a custom network that fits in 64 KB of flash and keeps 90% accuracy.",
    takeaway: "A depthwise separable convolution does the same job with far fewer weights. Count the parameters against the chip, and never keep the picture: only the answer leaves.",
  },
  ar: {
    intro: "الطيّ يمزج كل بكسل بجيرانه. والطبقة القابلة للفصل حسب العمق تؤدي العمل نفسه بأوزان أقل كثيرًا، فيتسع كاشف أشخاص المدرج لشريحة لا يجوز أن تحتفظ بصورة.",
    step: "الخطوة", layer: "الطبقة", memory: "الذاكرة",
    input: "المدخل", inCh: "القنوات الداخلة", outCh: "القنوات الخارجة", kernel: "النواة",
    kind: "النوع", standard: "قياسي", depthwise: "قابل للفصل حسب العمق",
    weights: "الأوزان", macs: "عمليات الضرب والجمع", fewer: "كم مرة أقل",
    fewerN: (n: string) => `${n} مرات أقل`,
    preset: "النموذج", hall: "كاشف أشخاص المدرج", board: "شبكة مخصّصة",
    picture: "الصورة", pictureBytes: "صورة رمادية 96 × 96",
    params: "المعاملات", limitFlash: "حد الذاكرة الومضية", limitMacs: "حد عمليات الضرب والجمع",
    fits: "يتسع", yes: "نعم", no: "لا", kb: (n: string) => `${n} كب`,
    million: (n: string) => `${n} مليون`,
    note: "كل إطار يعيش في الذاكرة مؤقتًا لإطار واحد ويُكتب فوقه التالي؛ ولا يخرج من الشريحة إلا «مشغول» أو «فارغ».",
    layers: "الطبقات", neurons: "العصبونات", bits: "البتات", prune: "التقليم",
    pct: (n: string) => `${n}٪`,
    size: "الحجم", accuracy: "الدقة", target: "64 كب ذاكرة ومضية",
    fit64: "يتسع لـ 64 كب", keep90: "يحافظ على دقة 90٪",
    levels: "المستويات", progress: (a: string, b: string) => `${a} من ${b} أُنجز`,
    l1: "طبقة أرخص", l1d: "اضبط المدخل 48 والقنوات الداخلة 32 والخارجة 64 والنواة 3، وبدّل بين قياسي وقابل للفصل حسب العمق.",
    l2: "قنوات أكثر وصورة أصغر", l2d: "اضبط القنوات الخارجة على 128 والمدخل على 24، وقارن الأوزان من جديد.",
    l3: "كاشف أشخاص المدرج", l3d: "افتح الذاكرة واختر كاشف أشخاص المدرج. اقرأ 36626 معاملًا و3.7 مليون عملية أمام حدّي 250 كب و60 مليونًا.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "خطوة الطبقة. اضبط المدخل 48 والقنوات الداخلة 32 والخارجة 64 والنواة 3. القياسي فيه 18432 وزنًا و42467328 عملية. والقابل للفصل حسب العمق فيه 2336 وزنًا و5382144 عملية، أقل بـ 7.9 مرة.",
    h2: "اضبط القنوات الخارجة على 128 والمدخل على 24، وبدّل بين قياسي وقابل للفصل حسب العمق من جديد. وكلما زادت قنوات الخروج اقترب التوفير من تسعة.",
    h3: "افتح الذاكرة واختر كاشف أشخاص المدرج: صورة رمادية 96 × 96 (9216 بايت)، و36626 معاملًا و3.7 مليون عملية، داخل حدّي 250 كب و60 مليونًا.",
    win: "كاشف المدرج يتسع، وهو لا يحتفظ بالصورة أبدًا.",
    winBody: "طبقة قابلة للفصل حسب العمق عند 48 و32 و64 و3 أرخص بـ 7.9 مرة من القياسية. ولكاشف أشخاص المدرج 36626 معاملًا و3.7 مليون عملية، داخل حدّي 250 كب و60 مليونًا. ولا يخرج من الشريحة إلا «مشغول» أو «فارغ».",
    try1: "افتح «اجعله يتّسع»، خطوة «الطبقة»، واضبط «المدخل» على 48، و«القنوات الداخلة» على 32، و«القنوات الخارجة» على 64، و«النواة» على 3، وبدّل بين «قياسي» و«قابل للفصل حسب العمق».",
    try2: "اضبط «القنوات الخارجة» على 128 و«المدخل» على 24، وقارن الأوزان وعمليات الضرب والجمع من جديد.",
    try3: "افتح «الذاكرة» واختر «كاشف أشخاص المدرج»، واقرأ المعاملات والعمليات وحجم الصورة أمام حدود الشريحة. ويمكنك أيضًا تجريب شبكة مخصّصة تتسع في 64 كب من الذاكرة الومضية وتحافظ على دقة 90٪.",
    takeaway: "الطيّ القابل للفصل حسب العمق يؤدي العمل نفسه بأوزان أقل كثيرًا. عدّ المعاملات أمام الشريحة، ولا تحتفظ بالصورة: يخرج الجواب فقط.",
  },
};

export default function ShrinkLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf0 = useMemo(() => numberFormat(lang, 0), [lang]);
  const nf1 = useMemo(() => numberFormat(lang, 1), [lang]);

  const [step, setStep] = useState<StepId>("layer");
  const [input, setInput] = useState(DEFAULT_INPUT);
  const [cin, setCin] = useState(DEFAULT_CIN);
  const [cout, setCout] = useState(DEFAULT_COUT);
  const [kernel, setKernel] = useState(DEFAULT_KERNEL);
  const [kind, setKind] = useState<ConvKind>("standard");
  const [preset, setPreset] = useState<MemoryPreset>("hall");
  const [layersN, setLayersN] = useState(DEFAULT_LAYERS);
  const [neurons, setNeurons] = useState(DEFAULT_NEURONS);
  const [bits, setBits] = useState<Bits>(DEFAULT_BITS);
  const [prune, setPrune] = useState(0);

  const layer = layerCounts(kind, input, cin, cout, kernel);
  const ratio = timesFewer(input, cin, cout, kernel);
  const hall = hallFits();
  const bParams = boardParams(layersN, neurons);
  const bBytes = boardBytes(layersN, neurons, bits, prune);
  const bAcc = boardAccuracy(layersN, neurons, bits, prune);
  const bFits = fitsFlash(bBytes);

  const official = input === 48 && cin === 32 && cout === 64 && kernel === 3;
  const ever = useEver({
    officialStd: official && kind === "standard",
    officialDw: official && kind === "depthwise",
    altOut: cout === 128,
    altIn: input === 24,
    seenHall: step === "memory" && preset === "hall",
  });
  const lv = levels({
    officialStd: ever.has("officialStd"), officialDw: ever.has("officialDw"),
    altOut: ever.has("altOut"), altIn: ever.has("altIn"),
    seenHall: ever.has("seenHall"),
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
    setStep("layer"); setInput(DEFAULT_INPUT); setCin(DEFAULT_CIN); setCout(DEFAULT_COUT);
    setKernel(DEFAULT_KERNEL); setKind("standard"); setPreset("hall");
    setLayersN(DEFAULT_LAYERS); setNeurons(DEFAULT_NEURONS); setBits(DEFAULT_BITS); setPrune(0);
  };

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.step} value={step} options={[["layer", s.layer], ["memory", s.memory]]} onChange={setStep} />

      {step === "layer" && <>
        <Segmented label={s.input} value={String(input)} options={INPUT_OPTIONS.map((n) => [String(n), nf0.format(n)] as [string, string])} onChange={(v) => setInput(Number(v))} />
        <Segmented label={s.inCh} value={String(cin)} options={CHANNEL_OPTIONS.map((n) => [String(n), nf0.format(n)] as [string, string])} onChange={(v) => setCin(Number(v))} />
        <Segmented label={s.outCh} value={String(cout)} options={CHANNEL_OPTIONS.map((n) => [String(n), nf0.format(n)] as [string, string])} onChange={(v) => setCout(Number(v))} />
        <Segmented label={s.kernel} value={String(kernel)} options={KERNEL_OPTIONS.map((n) => [String(n), nf0.format(n)] as [string, string])} onChange={(v) => setKernel(Number(v))} />
        <Segmented label={s.kind} value={kind} options={[["standard", s.standard], ["depthwise", s.depthwise]]} onChange={setKind} />
        <div className="lb-panel" aria-live="polite">
          <table className="ek-table"><tbody>
            <tr><th>{s.weights}</th><td className="is-num"><bdi>{nf0.format(layer.weights)}</bdi></td></tr>
            <tr><th>{s.macs}</th><td className="is-num"><bdi>{nf0.format(layer.macs)}</bdi></td></tr>
            <tr><th>{s.fewer}</th><td className="is-num"><bdi>{s.fewerN(nf1.format(ratio))}</bdi></td></tr>
          </tbody></table>
        </div>
      </>}

      {step === "memory" && <>
        <Segmented label={s.preset} value={preset} options={[["hall", s.hall], ["board", s.board]]} onChange={setPreset} />
        {preset === "hall" && (
          <div className="lb-panel">
            <table className="ek-table"><tbody>
              <tr><th>{s.pictureBytes}</th><td className="is-num"><bdi>{nf0.format(HALL.bytes)}</bdi></td></tr>
              <tr><th>{s.params}</th><td className="is-num"><bdi>{nf0.format(HALL.params)}</bdi></td></tr>
              <tr><th>{s.macs}</th><td className="is-num"><bdi>{s.million(nf1.format(HALL.macs / 1_000_000))}</bdi></td></tr>
              <tr><th>{s.limitFlash}</th><td className="is-num"><bdi>{s.kb(nf0.format(kb(HALL.flashLimit)))}</bdi></td></tr>
              <tr><th>{s.limitMacs}</th><td className="is-num"><bdi>{s.million(nf0.format(HALL.macLimit / 1_000_000))}</bdi></td></tr>
              <tr className="is-on"><th>{s.fits}</th><td>{hall.fitsFlash && hall.fitsMacs ? s.yes : s.no}</td></tr>
            </tbody></table>
            <p className="lb-note">{s.note}</p>
          </div>
        )}
        {preset === "board" && <>
          <Segmented label={s.layers} value={String(layersN)} options={LAYER_OPTIONS.map((n) => [String(n), nf0.format(n)] as [string, string])} onChange={(v) => setLayersN(Number(v))} />
          <Segmented label={s.neurons} value={String(neurons)} options={NEURON_OPTIONS.map((n) => [String(n), nf0.format(n)] as [string, string])} onChange={(v) => setNeurons(Number(v))} />
          <Segmented label={s.bits} value={String(bits)} options={[["32", "32"], ["16", "16"], ["8", "8"]]} onChange={(v) => setBits(Number(v) as Bits)} />
          <label className="lb-row" style={{ display: "grid", gap: 4 }}>
            <span>{s.prune}: <bdi>{s.pct(nf0.format(prune))}</bdi></span>
            <input type="range" min={0} max={80} step={10} value={prune} aria-label={s.prune} onChange={(e) => setPrune(Number(e.target.value))} />
          </label>
          <div className="lb-panel" aria-live="polite">
            <table className="ek-table"><tbody>
              <tr><th>{s.params}</th><td className="is-num"><bdi>{nf0.format(bParams)}</bdi></td></tr>
              <tr><th>{s.size}</th><td className="is-num"><bdi>{s.kb(nf1.format(bBytes / 1_000))}</bdi></td></tr>
              <tr><th>{s.accuracy}</th><td className="is-num"><bdi>{s.pct(nf1.format(bAcc))}</bdi></td></tr>
              <tr><th>{s.target}</th><td className="is-num"><bdi>{s.kb(nf0.format(FLASH_TARGET / 1_000))}</bdi></td></tr>
              <tr className="is-on"><th>{s.fit64}</th><td>{bFits ? s.yes : s.no}</td></tr>
              <tr><th>{s.keep90}</th><td>{bAcc >= 90 ? s.yes : s.no}</td></tr>
            </tbody></table>
          </div>
        </>}
      </>}

      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(nf0.format([lv.l1, lv.l2, lv.l3].filter(Boolean).length), nf0.format(3))} items={items.map(([id, name, desc,, done]) => ({ id, name, desc, done }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
