import { useEffect, useMemo, useState } from "react";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../ai-kit";
import type { LabProps } from "../../types";
import { ARABIC, MATHS, PUPILS, QUERY, TEXTS, levels, nearest, rank, rawTotal, z, zTotal } from "./model";

const S = {
  en: {
    intro: "A z-score counts how many standard deviations a mark is from the mean, so Arabic out of 20 and maths out of 50 can share one scale.",
    mode: "Mode", two: "Two subjects", rank: "Rank four pupils", near: "Nearest text",
    oneScale: "Put both on one scale",
    add: "Add", raw: "Add raw marks", zadd: "Add z-scores",
    feat: "Features", rawF: "Raw", std: "Standardised",
    arabic: "Arabic", maths: "Maths", you: "You", mona: "Mona", omar: "Omar", laila: "Laila",
    zscore: "z-score", total: "Total", nearest: "Nearest neighbour",
    advert: "Advert", note: "Note", letter: "Letter", query: "New text",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Read the z-scores", l1d: "In Two subjects, read your z-scores (1.0 and 2.0) and press Put both on one scale.",
    l2: "Watch Mona and Omar swap", l2d: "In Rank four pupils, switch between Add raw marks and Add z-scores.",
    l3: "Change the nearest neighbour", l3d: "In Nearest text, switch between Raw and Standardised and see the nearest neighbour change.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Arabic 18, mean 17, SD 1, gives z = 1.0. Maths 40, mean 30, SD 5, gives z = 2.0. A maths mark of 35 would stand out exactly as much as Arabic 18.",
    h2: "Raw totals 58, 51, 54 and 47 put Omar above Mona. Z totals 3.0, 2.4, 0.6 and 0.0 put Mona above Omar.",
    h3: "Length in characters would swamp a digit count if you measured raw distance. After standardising, the nearest neighbour can change — here from Note to Advert.",
    win: "You have put different scales on one ruler.",
    winBody: "Your z-scores are 1.0 and 2.0. Adding z-scores swaps Mona and Omar, and standardising changes the nearest text. The maths mark that stands out like Arabic 18 is 35.",
    try1: "In Two subjects, read your z-scores (1.0 and 2.0) and the shading, then press Put both on one scale.",
    try2: "In Rank four pupils, switch between Add raw marks and Add z-scores and watch Mona and Omar swap.",
    try3: "In Nearest text, switch between Raw and Standardised and see the nearest neighbour change. Which maths mark would stand out exactly as much as your Arabic 18?",
    takeaway: "A z-score puts values on one scale. Add z-scores, not raw marks, and standardise before nearest neighbours, so a wide feature cannot swamp a narrow one.",
  },
  ar: {
    intro: "درجة المعيارية تعدّ كم انحرافًا معياريًا تبعد العلامة عن المتوسط، فيمكن للعربية من 20 وللرياضيات من 50 أن تشتركا في مقياس واحد.",
    mode: "الوضع", two: "مادتان", rank: "رتّب أربعة تلاميذ", near: "أقرب نص",
    oneScale: "ضع الاثنين على مقياس واحد",
    add: "اجمع", raw: "اجمع العلامات الخام", zadd: "اجمع درجات المعيارية",
    feat: "السمات", rawF: "خام", std: "معياري",
    arabic: "العربية", maths: "الرياضيات", you: "أنت", mona: "منى", omar: "عمر", laila: "ليلى",
    zscore: "درجة المعيارية", total: "المجموع", nearest: "أقرب جار",
    advert: "إعلان", note: "ملاحظة", letter: "رسالة", query: "نص جديد",
    levels: "المستويات", progress: (a: string, b: string) => `${a} من ${b} أُنجز`,
    l1: "اقرأ درجتي المعيارية", l1d: "في مادتان، اقرأ درجتيك (1.0 و2.0) واضغط ضع الاثنين على مقياس واحد.",
    l2: "شاهد منى وعمر يتبادلان", l2d: "في رتّب أربعة تلاميذ، بدّل بين جمع العلامات الخام وجمع درجات المعيارية.",
    l3: "غيّر أقرب جار", l3d: "في أقرب نص، بدّل بين خام ومعياري وشاهد أقرب جار يتغيّر.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "العربية 18، المتوسط 17، والانحراف 1، تعطي ز = 1.0. والرياضيات 40، المتوسط 30، والانحراف 5، تعطي ز = 2.0. وعلامة رياضيات 35 تبرز تمامًا مثل عربية 18.",
    h2: "المجاميع الخام 58 و51 و54 و47 تضع عمر فوق منى. ومجاميع ز 3.0 و2.4 و0.6 و0.0 تضع منى فوق عمر.",
    h3: "طول النص بالأحرف يطغى على عدد الأرقام إن قست المسافة الخام. وبعد المعيارية يمكن أن يتغيّر أقرب جار — هنا من ملاحظة إلى إعلان.",
    win: "لقد وضعت مقاييس مختلفة على مسطرة واحدة.",
    winBody: "درجتاك المعياريتان 1.0 و2.0. وجمع درجات المعيارية يبادل منى وعمر، والمعيارية تغيّر أقرب نص. وعلامة الرياضيات التي تبرز مثل عربية 18 هي 35.",
    try1: "في مادتان، اقرأ درجتيك المعياريتين (1.0 و2.0) والتظليل، ثم اضغط ضع الاثنين على مقياس واحد.",
    try2: "في رتّب أربعة تلاميذ، بدّل بين جمع العلامات الخام وجمع درجات المعيارية وشاهد منى وعمر يتبادلان.",
    try3: "في أقرب نص، بدّل بين خام ومعياري وشاهد أقرب جار يتغيّر. أي علامة رياضيات تبرز تمامًا مثل عربيتك 18؟",
    takeaway: "درجة المعيارية تضع القيم على مقياس واحد. اجمع درجات المعيارية لا العلامات الخام، وعيّر قبل أقرب جار، حتى لا تطغى سمة واسعة على ضيقة.",
  },
};

export default function MathNormalLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf1 = useMemo(() => numberFormat(lang, 1), [lang]);
  const nf0 = useMemo(() => numberFormat(lang, 0), [lang]);
  const names = { you: s.you, mona: s.mona, omar: s.omar, laila: s.laila };
  const tnames = { advert: s.advert, note: s.note, letter: s.letter };
  const [mode, setMode] = useState<"two" | "rank" | "near">("two");
  const [scaled, setScaled] = useState(false);
  const [add, setAdd] = useState<"raw" | "z">("raw");
  const [feat, setFeat] = useState<"raw" | "standardised">("raw");
  const za = z(ARABIC.you, ARABIC.mean, ARABIC.sd);
  const zm = z(MATHS.you, MATHS.mean, MATHS.sd);
  const ranked = rank(PUPILS, add);
  const nearId = nearest(QUERY, TEXTS, feat).id;

  const ever = useEver({
    readZ: mode === "two",
    oneScale: scaled,
    swapped: mode === "rank" && add === "z" && ranked[1].id === "mona",
    neighbourChanged: mode === "near" && feat === "standardised" && nearId === "advert",
  });
  const lv = levels({
    readZ: ever.has("readZ"), oneScale: ever.has("oneScale"),
    swapped: ever.has("swapped"), neighbourChanged: ever.has("neighbourChanged"),
  });
  const allDone = lv.l1 && lv.l2 && lv.l3;
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const items = [
    ["l1", s.l1, s.l1d, s.h1, lv.l1],
    ["l2", s.l2, s.l2d, s.h2, lv.l2],
    ["l3", s.l3, s.l3d, s.h3, lv.l3],
  ] as const;
  const now = items.find((x) => !x[4]);
  const reset = () => { setMode("two"); setScaled(false); setAdd("raw"); setFeat("raw"); };

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.mode} value={mode} options={[["two", s.two], ["rank", s.rank], ["near", s.near]]} onChange={(v) => setMode(v as typeof mode)} />
      {mode === "two" && <>
        <button type="button" onClick={() => setScaled(true)}>{s.oneScale}</button>
        <table className="ak-table"><tbody>
          <tr><th>{s.arabic}</th><td className="is-num"><bdi>{nf0.format(ARABIC.you)}</bdi> → <bdi>{nf1.format(za)}</bdi></td></tr>
          <tr><th>{s.maths}</th><td className="is-num"><bdi>{nf0.format(MATHS.you)}</bdi> → <bdi>{nf1.format(zm)}</bdi></td></tr>
          {scaled && <tr className="is-on"><th>{s.zscore}</th><td className="is-num"><bdi>{nf1.format(za)}</bdi>, <bdi>{nf1.format(zm)}</bdi></td></tr>}
        </tbody></table>
      </>}
      {mode === "rank" && <>
        <Segmented label={s.add} value={add} options={[["raw", s.raw], ["z", s.zadd]]} onChange={(v) => setAdd(v as "raw" | "z")} />
        <table className="ak-table"><tbody>
          {ranked.map((p) => (
            <tr key={p.id}><th>{names[p.id]}</th><td className="is-num"><bdi>{add === "raw" ? nf0.format(rawTotal(p)) : nf1.format(zTotal(p))}</bdi></td></tr>
          ))}
        </tbody></table>
      </>}
      {mode === "near" && <>
        <Segmented label={s.feat} value={feat} options={[["raw", s.rawF], ["standardised", s.std]]} onChange={(v) => setFeat(v as "raw" | "standardised")} />
        <p>{s.nearest}: <strong>{tnames[nearId as keyof typeof tnames]}</strong></p>
      </>}
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(numberFormat(lang, 0).format([lv.l1, lv.l2, lv.l3].filter(Boolean).length), numberFormat(lang, 0).format(3))} items={items.map(([id, name, desc,, done]) => ({ id, name, desc, done }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
