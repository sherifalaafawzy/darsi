import { useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../ai-kit";
import type { LabProps } from "../../types";
import {
  HANA, KARIM_SCHOOL, KARIM_UNI, MONA, SARA, YOU, type Vec,
  cosine, distance, levels, nearButNotAlike, r1, r2, scale, schoolTable, uniTable,
} from "./model";

const S = {
  en: {
    intro: "Distance asks who is nearer. Cosine similarity asks whose arrow points the same way, even if one is longer. The nearer person is not always the most alike.",
    preset: "Preset", mona: "Mona, Karim, Hana", you: "You, Karim, Sara",
    compare: "Compare with", compareMona: "Mona", compareYou: "You",
    measure: "Measure", distance: "Distance", cosine: "Cosine similarity",
    person: "Person", youPerson: "You", karim: "Karim", hana: "Hana", sara: "Sara", monaPerson: "Mona",
    scaleB: "Scale B ×2", doubleIt: "Double it",
    tipX: "Tip x", tipY: "Tip y",
    near: "Near but not alike",
    sara90: "Cosine 0.90",
    first: "First",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Read the table", l1d: "Open a preset and read the official distances and cosines.",
    l2: "Scale or double", l2d: "Press Scale B ×2 or Double it, and watch the cosine stay 1.00 while the distance grows.",
    l3: "Near or 0.90", l3d: "Place You nearer than Karim but less alike than Hana, or drag Sara until her cosine with you is 0.90.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "On Mona, Karim, Hana the table reads Karim: distance 2.24, cosine 1.00; Hana: 1.41 and 0.80. On You, Karim, Sara, Sara is first by distance (36.1) and Karim first by cosine (1.00).",
    h2: "Select Karim and press Scale B ×2 (university) or Double it (school): the distance grows — to 123.7 in the school preset — while the cosine stays 1.00. You can also drag Karim from (4, 2) to (6, 3) first.",
    h3: "Place You closer to Mona than Karim is (distance under 2.24) but with a cosine under Hana’s 0.80, until the lab shows “Near but not alike”. Or, with You, Karim, Sara, drag Sara until the cosine with you reads 0.90.",
    win: "You have seen how distance and cosine disagree.",
    winBody: "Karim can be farther than Hana and still perfectly alike (cosine 1.00). Doubling an arrow grows the distance and leaves the cosine where it is. The nearer person is not always the most alike.",
    try1: "Press the preset Mona, Karim, Hana and read the table (Karim: distance 2.24, cosine 1.00; Hana: 1.41 and 0.80). Then try You, Karim, Sara: Sara 36.1 by distance, Karim 1.00 by cosine.",
    try2: "Drag Karim’s tip from (4, 2) to (6, 3), then press Scale B ×2, or select Karim and press Double it, and watch the cosine stay 1.00 while the distance grows.",
    try3: "Place You nearer to Mona than Karim is, but less alike than Hana, until the lab shows “Near but not alike”. Or drag Sara’s tip until her cosine with you reads 0.90.",
    takeaway: "Distance measures how far two tips are. Cosine similarity measures whether two arrows point the same way. Scaling an arrow changes the first and leaves the second alone.",
  },
  ar: {
    intro: "المسافة تسأل من الأقرب. وتشابه جيب التمام يسأل من يشير سهمه في الاتجاه نفسه، حتى لو كان أطول. فالشخص الأقرب ليس دائمًا الأكثر شبهًا.",
    preset: "الإعداد الجاهز", mona: "منى وكريم وهناء", you: "أنت وكريم وسارة",
    compare: "قارن مع", compareMona: "منى", compareYou: "أنت",
    measure: "المقياس", distance: "المسافة", cosine: "تشابه جيب التمام",
    person: "الشخص", youPerson: "أنت", karim: "كريم", hana: "هناء", sara: "سارة", monaPerson: "منى",
    scaleB: "ضاعف ب ×2", doubleIt: "ضاعفه",
    tipX: "رأس س", tipY: "رأس ص",
    near: "قريب لكن ليس شبيهًا",
    sara90: "جيب التمام 0.90",
    first: "الأول",
    levels: "المستويات", progress: (a: string, b: string) => `${a} من ${b} أُنجز`,
    l1: "اقرأ الجدول", l1d: "افتح إعدادًا جاهزًا واقرأ المسافات وتشابهات جيب التمام الرسمية.",
    l2: "ضاعف", l2d: "اضغط ضاعف ب ×2 أو ضاعفه، وشاهد جيب التمام يبقى 1.00 بينما تكبر المسافة.",
    l3: "قريب أو 0.90", l3d: "ضع أنت أقرب من كريم لكن أقل شبهًا من هناء، أو اسحب سارة حتى يصبح جيب تمامها معك 0.90.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "في منى وكريم وهناء يقرأ الجدول: كريم مسافة 2.24 وجيب تمام 1.00؛ وهناء 1.41 و0.80. وفي أنت وكريم وسارة، سارة أولى بالمسافة (36.1) وكريم أولى بجيب التمام (1.00).",
    h2: "اختر كريمًا واضغط ضاعف ب ×2 (الجامعة) أو ضاعفه (المدرسة): تكبر المسافة — إلى 123.7 في إعداد المدرسة — ويبقى جيب التمام 1.00. ويمكنك أيضًا سحب كريم من (4, 2) إلى (6, 3) أولًا.",
    h3: "ضع أنت أقرب إلى منى من كريم (مسافة أقل من 2.24) لكن بجيب تمام أقل من 0.80 لهناء، حتى يظهر «قريب لكن ليس شبيهًا». أو، مع أنت وكريم وسارة، اسحب سارة حتى يقرأ جيب التمام معك 0.90.",
    win: "لقد رأيت كيف تختلف المسافة عن جيب التمام.",
    winBody: "يمكن أن يكون كريم أبعد من هناء ويبقى شبيهًا تمامًا (جيب التمام 1.00). ومضاعفة سهم تكبر المسافة وتترك جيب التمام كما هو. فالشخص الأقرب ليس دائمًا الأكثر شبهًا.",
    try1: "اضغط الإعداد الجاهز منى وكريم وهناء واقرأ الجدول (كريم: مسافة 2.24 وجيب تمام 1.00؛ هناء: 1.41 و0.80). ثم جرّب أنت وكريم وسارة: سارة 36.1 بالمسافة، وكريم 1.00 بجيب التمام.",
    try2: "اسحب رأس كريم من (4, 2) إلى (6, 3)، ثم اضغط ضاعف ب ×2، أو اختر كريمًا واضغط ضاعفه، وشاهد جيب التمام يبقى 1.00 بينما تكبر المسافة.",
    try3: "ضع أنت أقرب إلى منى من كريم، لكن أقل شبهًا من هناء، حتى يظهر «قريب لكن ليس شبيهًا». أو اسحب رأس سارة حتى يقرأ جيب تمامها معك 0.90.",
    takeaway: "المسافة تقيس بعد الرأسين. وتشابه جيب التمام يقيس ما إذا كان السهمان يشيران في الاتجاه نفسه. وتكبير سهم يغيّر الأولى ويترك الثاني كما هو.",
  },
};

type Preset = "mona" | "you";
type Measure = "distance" | "cosine";
type Who = "karim" | "hana" | "sara" | "you";

export default function SimilarityLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf2 = useMemo(() => numberFormat(lang, 2), [lang]);
  const nf1 = useMemo(() => numberFormat(lang, 1), [lang]);

  const [preset, setPreset] = useState<Preset>("mona");
  const [measure, setMeasure] = useState<Measure>("distance");
  const [karim, setKarim] = useState<Vec>(KARIM_UNI);
  const [hana, setHana] = useState<Vec>(HANA);
  const [you, setYou] = useState<Vec>(YOU);
  const [sara, setSara] = useState<Vec>(SARA);
  const [sel, setSel] = useState<Who>("karim");

  const originNow: Vec = preset === "mona" ? MONA : you;
  const uni = uniTable(karim, hana, MONA);
  const school = schoolTable(you, karim, sara);
  const karimRow = preset === "mona" ? uni.karim : { distance: r1(distance(you, karim)), cosine: r2(cosine(you, karim)) };
  const other = preset === "mona" ? { id: "hana" as const, name: s.hana, vec: hana, row: uni.hana }
    : { id: "sara" as const, name: s.sara, vec: sara, row: school.sara };

  const youRow = preset === "mona" ? { distance: r2(distance(MONA, you)), cosine: r2(cosine(MONA, you)) } : null;
  const near = preset === "mona" && nearButNotAlike(you, MONA, karim, hana);
  const saraCos = r2(cosine(you, sara));
  const saraHit = preset === "you" && Math.abs(saraCos - 0.9) <= 0.005;

  const first = measure === "distance"
    ? (karimRow.distance <= other.row.distance ? s.karim : other.name)
    : (karimRow.cosine >= other.row.cosine ? s.karim : other.name);

  const ever2 = useEver({
    readUni: preset === "mona",
    readSchool: preset === "you",
    scaled: false,
    doubled: false,
    near,
    sara90: saraHit,
  });
  // scale/double tracked in state
  const [scaled, setScaled] = useState(false);
  const [doubled, setDoubled] = useState(false);
  const lvNow = levels({
    readTable: ever2.has("readUni") || ever2.has("readSchool"),
    scaled, doubled, near: ever2.has("near"), sara90: ever2.has("sara90"),
  });
  const allDone = lvNow.l1 && lvNow.l2 && lvNow.l3;
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);

  const items = [
    ["l1", s.l1, s.l1d, s.h1, lvNow.l1],
    ["l2", s.l2, s.l2d, s.h2, lvNow.l2],
    ["l3", s.l3, s.l3d, s.h3, lvNow.l3],
  ] as const;
  const now = items.find((x) => !x[4]);

  const reset = () => {
    setPreset("mona"); setMeasure("distance");
    setKarim(KARIM_UNI); setHana(HANA); setYou(YOU); setSara(SARA); setSel("karim");
    setScaled(false); setDoubled(false);
  };

  const selectedVec = sel === "karim" ? karim : sel === "hana" ? hana : sel === "sara" ? sara : you;
  const setSelected = (v: Vec) => {
    if (sel === "karim") setKarim(v);
    else if (sel === "hana") setHana(v);
    else if (sel === "sara") setSara(v);
    else setYou(v);
  };

  const onScale = () => {
    if (sel === "karim") { setKarim(scale(karim, 2)); setScaled(true); }
    else if (sel === "hana") { setHana(scale(hana, 2)); setScaled(true); }
    else if (sel === "sara") { setSara(scale(sara, 2)); setScaled(true); }
    else { setYou(scale(you, 2)); setScaled(true); }
  };
  const onDouble = () => {
    if (preset === "you") {
      setKarim(scale(karim, 2));
      setDoubled(true);
    } else {
      setKarim(scale(karim, 2));
      setDoubled(true);
    }
  };
  const onPreset = (v: string) => {
    const p = v as Preset;
    setPreset(p);
    if (p === "mona") { setKarim(KARIM_UNI); setHana(HANA); setYou([1, 1]); setSel("karim"); }
    else { setKarim(KARIM_SCHOOL); setSara(SARA); setYou(YOU); setSel("karim"); }
  };

  const fmt = (row: { distance: number; cosine: number }, kind: Measure) =>
    kind === "distance" ? (preset === "you" ? nf1.format(row.distance) : nf2.format(row.distance)) : nf2.format(row.cosine);

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.preset} value={preset} options={[["mona", s.mona], ["you", s.you]]} onChange={onPreset} />
      <Segmented label={s.measure} value={measure} options={[["distance", s.distance], ["cosine", s.cosine]]} onChange={(v) => setMeasure(v as Measure)} />
      <Segmented label={s.person} value={sel} options={
        preset === "mona"
          ? [["karim", s.karim], ["hana", s.hana], ["you", s.youPerson]]
          : [["karim", s.karim], ["sara", s.sara]]
      } onChange={(v) => setSel(v as Who)} />

      <div className="lb-row" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <label>{s.tipX}{" "}
          <input type="number" step="0.1" value={selectedVec[0]} aria-label={s.tipX} onChange={(e) => setSelected([Number(e.target.value), selectedVec[1]])} />
        </label>
        <label>{s.tipY}{" "}
          <input type="number" step="0.1" value={selectedVec[1]} aria-label={s.tipY} onChange={(e) => setSelected([selectedVec[0], Number(e.target.value)])} />
        </label>
        <button type="button" onClick={onScale}>{s.scaleB}</button>
        <button type="button" onClick={onDouble}>{s.doubleIt}</button>
      </div>

      <Plane origin={originNow} preset={preset} karim={karim} hana={hana} sara={sara} you={you} sel={sel} onMove={setSelected} />

      <div className="lb-panel" aria-live="polite">
        <table className="ak-table"><tbody>
          <tr><th>{s.compare}</th><td>{preset === "mona" ? s.compareMona : s.compareYou}</td></tr>
          <tr><th>{s.karim}</th><td className="is-num"><bdi>{fmt(karimRow, measure)}</bdi></td></tr>
          <tr><th>{other.name}</th><td className="is-num"><bdi>{fmt(other.row, measure)}</bdi></td></tr>
          {youRow && preset === "mona" && (
            <tr><th>{s.youPerson}</th><td className="is-num"><bdi>{fmt(youRow, measure)}</bdi></td></tr>
          )}
          <tr><th>{s.first}</th><td>{first}</td></tr>
        </tbody></table>
        {near && <p className="ak-badge">{s.near}</p>}
        {saraHit && <p className="ak-badge">{s.sara90}</p>}
      </div>

      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(numberFormat(lang, 0).format([lvNow.l1, lvNow.l2, lvNow.l3].filter(Boolean).length), numberFormat(lang, 0).format(3))} items={items.map(([id, name, desc,, done]) => ({ id, name, desc, done }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}

function Plane({ origin, preset, karim, hana, sara, you, sel, onMove }: {
  origin: Vec; preset: Preset; karim: Vec; hana: Vec; sara: Vec; you: Vec; sel: Who;
  onMove: (v: Vec) => void;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const max = preset === "mona" ? 10 : 180;
  const pad = 24;
  const w = 320, h = 240;
  const toX = (x: number) => pad + (x / max) * (w - 2 * pad);
  const toY = (y: number) => h - pad - (y / max) * (h - 2 * pad);
  const from = (cx: number, cy: number): Vec => {
    const box = svg.current?.getBoundingClientRect();
    if (!box) return [0, 0];
    const x = ((cx - box.left) / box.width) * w;
    const y = ((cy - box.top) / box.height) * h;
    const vx = ((x - pad) / (w - 2 * pad)) * max;
    const vy = ((h - pad - y) / (h - 2 * pad)) * max;
    return [Math.round(vx * 10) / 10, Math.round(vy * 10) / 10];
  };
  const drag = (e: React.PointerEvent) => {
    if (e.buttons !== 1) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    onMove(from(e.clientX, e.clientY));
  };
  const arrows: [Who | "origin", Vec, string][] = preset === "mona"
    ? [["origin", origin, "#444"], ["karim", karim, "#0a7"], ["hana", hana, "#c60"], ["you", you, "#06c"]]
    : [["origin", origin, "#444"], ["karim", karim, "#0a7"], ["sara", sara, "#c60"]];
  return (
    <div dir="ltr" style={{ maxWidth: 360 }}>
      <svg ref={svg} className="ak-fig" viewBox={`0 0 ${w} ${h}`} width="100%" role="img" aria-label="plane" onPointerMove={drag} onPointerDown={drag} style={{ touchAction: "none" }}>
        <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="currentColor" />
        <line x1={pad} y1={h - pad} x2={pad} y2={pad} stroke="currentColor" />
        {arrows.map(([id, v, color]) => (
          <line key={id} x1={toX(0)} y1={toY(0)} x2={toX(v[0])} y2={toY(v[1])} stroke={color} strokeWidth={id === sel || id === "origin" ? 3 : 2} markerEnd="url(#ak-arrow)" />
        ))}
        <defs><marker id="ak-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="currentColor" /></marker></defs>
      </svg>
    </div>
  );
}
