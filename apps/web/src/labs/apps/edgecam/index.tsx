import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../edge-kit";
import type { LabProps } from "../../types";
import {
  type Leaves, type SceneId, type Version,
  ANSWER_BYTES_A_DAY, LINE_DEFAULT, LINE_MAX, LINE_MIN, LINE_STEP, PICTURE_24_BYTES_A_DAY, PICTURE_96_BYTES_A_DAY, SIZE,
  allSixRight, kbFromBytes, levels, peopleScore, picture, stretch, verdict,
} from "./model";

const S = {
  en: {
    intro: "A tiny detector turns a picture into a score and a yes or no. Test it in different light, then choose whether only the answer leaves the camera, or the picture itself.",
    scene: "Scene", full: "Full class", two: "Two pupils at the back", empty: "Empty room", sun: "Sun patch", dark: "Dark evening", bag: "Bag on a desk",
    line: "Line", score: "People score", yes: "People: yes", no: "People: no", right: "Right", wrong: "Wrong",
    retrain: "Add evening and sunny pictures to training", undo: "Undo",
    leaves: "What leaves the camera", answer: "Only the answer", picture: "The picture",
    bytes: "Bytes a day", answerBytes: "one yes or no a minute", pic24: "this 24 × 24 picture once a minute", pic96: "a real 96 × 96 camera",
    who: "Who could see it", whoAnswer: "one yes or no a minute", whoPicture: "anyone who gets the files sees the room and the pupils in it",
    showNums: "Show the numbers", hideNums: "Hide the numbers", corner: "A 6 × 6 corner of the picture (grey values).",
    note: "A made-up detector on drawn rooms; real tiny cameras use a neural network of about 250 KB trained on thousands of photos.",
    kb: (n: string) => `${n} KB`, bytesN: (n: string) => `${n} bytes`,
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Four scenes", l1d: "At line 0.5, try Full class, Empty room, Sun patch and Dark evening, and read the People score.",
    l2: "Train again", l2d: "Press Add evening and sunny pictures to training, and get all the scenes right.",
    l3: "What leaves", l3d: "Set What leaves the camera to The picture, then back to Only the answer, and compare Bytes a day.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Scene: Full class, Line 0.5. Then Empty room, Sun patch (0.55: a false “people”) and Dark evening (0.40: a miss).",
    h2: "Press Add evening and sunny pictures to training. Try Sun patch and Dark evening again, then the other scenes; all six should be right.",
    h3: "Set What leaves the camera to The picture and read Bytes a day and Who could see it, then switch back to Only the answer.",
    win: "The camera can be fair, and it need not send a picture.",
    winBody: "Sunlight and evening fooled version 1. Training on those lights fixed every scene. Sending only the answer is 1,440 bytes a day; sending the picture is 829 KB, and anyone who gets the files sees the room.",
    try1: "Choose Scene: Full class and read the People score and what leaves the camera (People: yes). Try Empty room, then Sun patch (0.55: a false “people”) and Dark evening (0.40: a miss).",
    try2: "Press Add evening and sunny pictures to training and try all the scenes again. Watch the score bar against the line at 0.5: aim for every scene right.",
    try3: "Set What leaves the camera to The picture and compare Bytes a day and Who could see it, then set it back to Only the answer.",
    takeaway: "A picture is a grid of numbers, and a tiny detector turns it into a yes or no. Test it in different light. Privacy by design sends the answer and never the picture.",
  },
  ar: {
    intro: "كاشف صغير يحوّل صورة إلى درجة وإلى نعم أو لا. اختبره في إضاءات مختلفة، ثم اختر هل يخرج من الكاميرا الجواب فقط، أم الصورة نفسها.",
    scene: "المشهد", full: "فصل ممتلئ", two: "تلميذان في الخلف", empty: "فصل فارغ", sun: "بقعة شمس", dark: "مساء مظلم", bag: "حقيبة على مكتب",
    line: "الحد", score: "درجة وجود أشخاص", yes: "أشخاص: نعم", no: "أشخاص: لا", right: "صحيح", wrong: "خطأ",
    retrain: "أضف صور المساء والشمس إلى التدريب", undo: "تراجع",
    leaves: "ما يخرج من الكاميرا", answer: "الإجابة فقط", picture: "الصورة",
    bytes: "بايت في اليوم", answerBytes: "نعم أو لا مرة في الدقيقة", pic24: "هذه الصورة 24 × 24 مرة في الدقيقة", pic96: "كاميرا حقيقية 96 × 96",
    who: "من يستطيع رؤيتها", whoAnswer: "نعم أو لا مرة في الدقيقة", whoPicture: "أي شخص يحصل على الملفات يرى الغرفة والتلاميذ فيها",
    showNums: "أظهر الأرقام", hideNums: "أخفِ الأرقام", corner: "زاوية 6 × 6 من الصورة (قيم الرمادي).",
    note: "كاشف مخترع على غرف مرسومة؛ والكاميرات الصغيرة الحقيقية تستخدم شبكة عصبية نحو 250 KB مدرَّبة على آلاف الصور.",
    kb: (n: string) => `${n} KB`, bytesN: (n: string) => `${n} بايت`,
    levels: "المستويات", progress: (a: string, b: string) => `${a} من ${b} أُنجز`,
    l1: "أربعة مشاهد", l1d: "عند الحد 0.5، جرّب فصل ممتلئ وفصل فارغ وبقعة شمس ومساء مظلم، واقرأ درجة وجود أشخاص.",
    l2: "درّب من جديد", l2d: "اضغط أضف صور المساء والشمس إلى التدريب، واجعل كل المشاهد صحيحة.",
    l3: "ما يخرج", l3d: "اضبط ما يخرج من الكاميرا على الصورة، ثم عد إلى الإجابة فقط، وقارن بايت في اليوم.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "المشهد: فصل ممتلئ، الحد 0.5. ثم فصل فارغ، وبقعة شمس (0.55: «أشخاص» كاذبة) ومساء مظلم (0.40: حالة فائتة).",
    h2: "اضغط أضف صور المساء والشمس إلى التدريب. جرّب بقعة شمس ومساء مظلم من جديد، ثم المشاهد الأخرى؛ ينبغي أن تصحّ المشاهد الستة كلها.",
    h3: "اضبط ما يخرج من الكاميرا على الصورة واقرأ بايت في اليوم ومن يستطيع رؤيتها، ثم عد إلى الإجابة فقط.",
    win: "يمكن للكاميرا أن تكون منصفة، ولا تحتاج إلى إرسال صورة.",
    winBody: "ضوء الشمس والمساء خدعا الإصدار 1. والتدريب على تلك الإضاءات صحّح كل مشهد. وإرسال الجواب فقط 1440 بايت في اليوم؛ وإرسال الصورة 829 KB، وأي شخص يحصل على الملفات يرى الغرفة.",
    try1: "اختر المشهد: فصل ممتلئ، واقرأ درجة وجود أشخاص وما يخرج من الكاميرا («أشخاص: نعم»). جرّب فصل فارغ، ثم بقعة شمس (0.55: «أشخاص» كاذبة) ومساء مظلم (0.40: حالة فائتة).",
    try2: "اضغط أضف صور المساء والشمس إلى التدريب وجرّب المشاهد كلها من جديد. راقب شريط الدرجة أمام الحد عند 0.5: هدفك أن تصحّ كل المشاهد.",
    try3: "اضبط ما يخرج من الكاميرا على الصورة، وقارن بايت في اليوم ومن يستطيع رؤيتها، ثم أعده إلى الإجابة فقط.",
    takeaway: "الصورة شبكة من الأرقام، وكاشف صغير يحوّلها إلى نعم أو لا. اختبره في إضاءات مختلفة. وحماية الخصوصية منذ التصميم ترسل الجواب ولا ترسل الصورة أبدًا.",
  },
};

function Room({ scene, version, label }: { scene: SceneId; version: Version; label: string }) {
  const raw = picture(scene);
  const img = version === 2 ? stretch(raw) : raw;
  const cells = img.flatMap((row, y) => row.map((v, x) => {
    const g = Math.max(0, Math.min(255, v));
    return <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={`rgb(${g},${g},${g})`} />;
  }));
  return (
    <div dir="ltr">
      <svg className="ek-fig" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={label} style={{ maxInlineSize: 280, imageRendering: "pixelated" }}>{cells}</svg>
    </div>
  );
}

export default function EdgeCam({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf0 = useMemo(() => numberFormat(lang, 0), [lang]);
  const nf2 = useMemo(() => numberFormat(lang, 2), [lang]);
  const [scene, setScene] = useState<SceneId>("full");
  const [line, setLine] = useState(LINE_DEFAULT);
  const [version, setVersion] = useState<Version>(1);
  const [leaves, setLeaves] = useState<Leaves>("answer");
  const [showNums, setShowNums] = useState(false);

  const v = verdict(scene, version, line);
  const score = peopleScore(scene, version);
  const allRight = allSixRight(version, line);

  const ever = useEver({
    seenFull: scene === "full" && version === 1 && line === 0.5,
    seenEmpty: scene === "empty" && version === 1,
    seenSun: scene === "sun" && version === 1 && v.score === 0.55,
    seenDark: scene === "dark" && version === 1 && v.score === 0.4,
    retrainedAllRight: version === 2 && allRight && line === 0.5,
    seenAnswer: leaves === "answer",
    seenPicture: leaves === "picture",
  });
  const lv = levels({
    seenFull: ever.has("seenFull"), seenEmpty: ever.has("seenEmpty"), seenSun: ever.has("seenSun"), seenDark: ever.has("seenDark"),
    retrainedAllRight: ever.has("retrainedAllRight"), seenAnswer: ever.has("seenAnswer"), seenPicture: ever.has("seenPicture"),
  });
  const allDone = lv.l1 && lv.l2 && lv.l3;
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const items = [
    ["l1", s.l1, s.l1d, s.h1, lv.l1],
    ["l2", s.l2, s.l2d, s.h2, lv.l2],
    ["l3", s.l3, s.l3d, s.h3, lv.l3],
  ] as const;
  const now = items.find((x) => !x[4]);
  const reset = () => { setScene("full"); setLine(LINE_DEFAULT); setVersion(1); setLeaves("answer"); setShowNums(false); };

  const raw = version === 2 ? stretch(picture(scene)) : picture(scene);
  const corner = raw.slice(0, 6).map((row) => row.slice(0, 6));
  const sceneLabel = { full: s.full, two: s.two, empty: s.empty, sun: s.sun, dark: s.dark, bag: s.bag }[scene];

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.scene} value={scene} options={[["full", s.full], ["two", s.two], ["empty", s.empty], ["sun", s.sun], ["dark", s.dark], ["bag", s.bag]]} onChange={setScene} />
      <label className="lb-row" style={{ display: "grid", gap: 4 }}>
        <span>{s.line}: <bdi>{nf2.format(line)}</bdi></span>
        <input type="range" min={LINE_MIN} max={LINE_MAX} step={LINE_STEP} value={line} aria-label={s.line} onChange={(e) => setLine(Number(e.target.value))} />
      </label>
      <div className="lb-row">
        <Button size="sm" onClick={() => setVersion((x) => x === 1 ? 2 : 1)}>{version === 2 ? s.undo : s.retrain}</Button>
      </div>
      <Room scene={scene} version={version} label={sceneLabel} />
      <div className="lb-panel" aria-live="polite">
        <p>{s.score}: <bdi>{nf2.format(score)}</bdi></p>
        <div className="ek-split" aria-hidden>
          <span className="is-a" style={{ inlineSize: `${Math.min(100, Math.round(score * 100))}%` }} />
          <span className="is-b" style={{ inlineSize: `${Math.max(0, 100 - Math.round(score * 100))}%` }} />
        </div>
        <p className="lb-note" style={{ position: "relative" }}>{s.line} <bdi>{nf2.format(line)}</bdi></p>
        <p><strong>{v.yes ? s.yes : s.no}</strong> — {v.right ? s.right : s.wrong}</p>
      </div>
      <Segmented label={s.leaves} value={leaves} options={[["answer", s.answer], ["picture", s.picture]]} onChange={setLeaves} />
      <div className="lb-panel">
        <strong>{s.bytes}</strong>
        <table className="ek-table"><tbody>
          <tr className={leaves === "answer" ? "is-on" : undefined}><th>{s.answerBytes}</th><td className="is-num"><bdi>{s.bytesN(nf0.format(ANSWER_BYTES_A_DAY))}</bdi></td></tr>
          <tr className={leaves === "picture" ? "is-on" : undefined}><th>{s.pic24}</th><td className="is-num"><bdi>{s.kb(nf0.format(kbFromBytes(PICTURE_24_BYTES_A_DAY)))}</bdi></td></tr>
          <tr><th>{s.pic96}</th><td className="is-num"><bdi>{s.kb(nf0.format(kbFromBytes(PICTURE_96_BYTES_A_DAY)))}</bdi></td></tr>
        </tbody></table>
        <p>{s.who}: {leaves === "answer" ? s.whoAnswer : s.whoPicture}</p>
        <p className="lb-note">{s.note}</p>
      </div>
      <div className="lb-row">
        <Button size="sm" variant="ghost" onClick={() => setShowNums((x) => !x)}>{showNums ? s.hideNums : s.showNums}</Button>
      </div>
      {showNums && (
        <div className="lb-panel" dir="ltr">
          <p>{s.corner}</p>
          <table className="ek-table">{corner.map((row, i) => <tr key={i}>{row.map((n, j) => <td key={j} className="is-num"><bdi>{nf0.format(n)}</bdi></td>)}</tr>)}</table>
        </div>
      )}
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(nf0.format([lv.l1, lv.l2, lv.l3].filter(Boolean).length), nf0.format(3))} items={items.map(([id, name, desc,, done]) => ({ id, name, desc, done }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
