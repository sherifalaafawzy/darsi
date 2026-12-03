import { useEffect, useMemo, useState } from "react";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../ai-kit";
import type { LabProps } from "../../types";
import { isReliable, levels, pct, tree } from "./model";

const S = {
  en: {
    intro: "A filter’s flag is a clue, not a verdict. How much it tells you depends on how common spam is, and on how often a normal text is flagged by mistake.",
    preset: "Preset", spam: "Spam filter",
    common: "How common it is", far: "False-alarm rate",
    in10: "1 in 10", in100: "1 in 100", in2: "1 in 2",
    far10: "10%", far1: "1%",
    really: "Really spam", flagged: "Flagged",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Read the default tree", l1d: "With the preset Spam filter, read Really spam: 90 of 180 (50%).",
    l2: "Change how common it is", l2d: "Slide How common it is to 1 in 100 (108; 8%), then to 1 in 2 (500; 90%).",
    l3: "A rarer false alarm, or 90% reliable", l3d: "Back at 1 in 10, lower False-alarm rate to 1% (99; 91%). Find two settings that both make a flag 90% reliable, or the base rate at which the pupils’ 90% would be right (1 in 2).",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Of 1,000 texts, 100 are spam and 900 are normal. The filter catches 90 of the spam and wrongly flags 90 normal texts, so 180 are flagged and 90 of them are spam: 50%.",
    h2: "At 1 in 100: 108 flagged, about 8%. At 1 in 2: 500 flagged, 90%. Bayes’ rule is P(spam | flagged) = P(flagged | spam) × P(spam) / P(flagged).",
    h3: "Back at 1 in 10, a 1% false-alarm rate flags 99 texts, 91% spam. A flag is 90% reliable at 1 in 2 with a 10% false-alarm rate — the base rate at which the pupils’ 90% would be right.",
    win: "You have seen why a 90% catch rate is not a 90% reliable flag.",
    winBody: "At 1 in 10 the flag is 90 of 180, or 50%. Rare spam (1 in 100) makes it 8%. Only when spam is common (1 in 2) is a flag 90% reliable.",
    try1: "With the preset Spam filter, read the grid: Really spam: 90 of 180 (50%).",
    try2: "Slide How common it is to 1 in 100, then to 1 in 2, and watch the flagged counts change.",
    try3: "Back at 1 in 10, lower False-alarm rate to 1%. Find two different settings that both make a flag 90% reliable, or the base rate at which the pupils’ 90% would be right.",
    takeaway: "A flag’s reliability depends on the base rate. When something is rare, most flags are false alarms.",
  },
  ar: {
    intro: "إشارة المرشّح دليل وليست حكمًا. وما تخبرك به يتوقف على مدى شيوع الرسائل المزعجة، وعلى عدد المرات التي يُشار فيها إلى نص عادي بالخطأ.",
    preset: "الإعداد الجاهز", spam: "مرشّح الرسائل المزعجة",
    common: "مدى شيوعها", far: "معدّل الإنذار الكاذب",
    in10: "1 من 10", in100: "1 من 100", in2: "1 من 2",
    far10: "10%", far1: "1%",
    really: "مزعجة فعلًا", flagged: "مُشار إليها",
    levels: "المستويات", progress: (a: string, b: string) => `${a} من ${b} أُنجز`,
    l1: "اقرأ الشجرة الافتراضية", l1d: "مع إعداد مرشّح الرسائل المزعجة، اقرأ: مزعجة فعلًا: 90 من 180 (50%).",
    l2: "غيّر مدى الشيوع", l2d: "حرّك مدى شيوعها إلى 1 من 100 (108؛ 8%)، ثم إلى 1 من 2 (500؛ 90%).",
    l3: "إنذار أندر أو موثوقية 90%", l3d: "عد إلى 1 من 10، واخفض معدّل الإنذار الكاذب إلى 1% (99؛ 91%). جد إعدادين يجعلان الإشارة موثوقة بنسبة 90%، أو معدّل الأساس الذي عنده تكون نسبة التلاميذ 90% صحيحة (1 من 2).",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "من أصل 1000 نص، 100 مزعج و900 عادي. يلتقط المرشّح 90 من المزعج ويشير خطأ إلى 90 عاديًا، فيُشار إلى 180 ويكون 90 منها مزعجًا: 50%.",
    h2: "عند 1 من 100: 108 إشارات، نحو 8%. وعند 1 من 2: 500 إشارة، 90%. وقاعدة بايز هي احتمال (مزعج | مُشار) = احتمال (مُشار | مزعج) × احتمال (مزعج) / احتمال (مُشار).",
    h3: "عد إلى 1 من 10، فمعدّل إنذار 1% يشير إلى 99 نصًا، 91% مزعج. وتكون الإشارة موثوقة بنسبة 90% عند 1 من 2 مع إنذار 10% — وهو معدّل الأساس الذي عنده تكون نسبة التلاميذ 90% صحيحة.",
    win: "لقد رأيت لماذا معدّل التقاط 90% لا يعني إشارة موثوقة بنسبة 90%.",
    winBody: "عند 1 من 10 الإشارة 90 من 180، أي 50%. والمزعج النادر (1 من 100) يجعلها 8%. ولا تكون الإشارة موثوقة بنسبة 90% إلا عندما يكون المزعج شائعًا (1 من 2).",
    try1: "مع إعداد مرشّح الرسائل المزعجة، اقرأ الشبكة: مزعجة فعلًا: 90 من 180 (50%).",
    try2: "حرّك مدى شيوعها إلى 1 من 100، ثم إلى 1 من 2، وشاهد أعداد الإشارات تتغيّر.",
    try3: "عد إلى 1 من 10، واخفض معدّل الإنذار الكاذب إلى 1%. جد إعدادين مختلفين يجعلان الإشارة موثوقة بنسبة 90%، أو معدّل الأساس الذي عنده تكون نسبة التلاميذ 90% صحيحة.",
    takeaway: "موثوقية الإشارة تتوقف على معدّل الأساس. فعندما يكون الشيء نادرًا، تكون معظم الإشارات إنذارات كاذبة.",
  },
};

export default function BayesLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf0 = useMemo(() => numberFormat(lang, 0), [lang]);
  const [baseKey, setBaseKey] = useState("10");
  const [farKey, setFarKey] = useState("10");
  const base = baseKey === "100" ? 1 / 100 : baseKey === "2" ? 1 / 2 : 1 / 10;
  const far = farKey === "1" ? 0.01 : 0.1;
  const t = tree(base, 0.9, far);
  const reliable = isReliable(t);
  const label = `${s.really}: ${nf0.format(t.caught)} ${lang === "ar" ? "من" : "of"} ${nf0.format(t.flagged)} (${nf0.format(pct(t.reliable))}%)`;

  const ever = useEver({
    readDefault: baseKey === "10" && farKey === "10",
    seenRare: baseKey === "100",
    seenCommon: baseKey === "2",
    seenFar1: farKey === "1" && baseKey === "10",
    twoReliable: reliable,
    pupilsBase: baseKey === "2",
  });
  const lv = levels({
    readDefault: ever.has("readDefault"),
    seenRare: ever.has("seenRare"),
    seenCommon: ever.has("seenCommon"),
    seenFar1: ever.has("seenFar1"),
    twoReliable: ever.has("twoReliable"),
    pupilsBase: ever.has("pupilsBase"),
  });
  const allDone = lv.l1 && lv.l2 && lv.l3;
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const items = [
    ["l1", s.l1, s.l1d, s.h1, lv.l1],
    ["l2", s.l2, s.l2d, s.h2, lv.l2],
    ["l3", s.l3, s.l3d, s.h3, lv.l3],
  ] as const;
  const now = items.find((x) => !x[4]);
  const reset = () => { setBaseKey("10"); setFarKey("10"); };

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.preset} value="spam" options={[["spam", s.spam]]} onChange={() => undefined} />
      <Segmented label={s.common} value={baseKey} options={[["100", s.in100], ["10", s.in10], ["2", s.in2]]} onChange={setBaseKey} />
      <Segmented label={s.far} value={farKey} options={[["10", s.far10], ["1", s.far1]]} onChange={setFarKey} />
      <div className="lb-panel" aria-live="polite">
        <table className="ak-table"><tbody>
          <tr><th>{s.flagged}</th><td className="is-num"><bdi>{nf0.format(t.flagged)}</bdi></td></tr>
          <tr className="is-on"><th>{s.really}</th><td><bdi>{label}</bdi></td></tr>
        </tbody></table>
        {reliable && <p className="ak-badge"><bdi>{nf0.format(90)}%</bdi></p>}
      </div>
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(numberFormat(lang, 0).format([lv.l1, lv.l2, lv.l3].filter(Boolean).length), numberFormat(lang, 0).format(3))} items={items.map(([id, name, desc,, done]) => ({ id, name, desc, done }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
