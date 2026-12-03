import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented, Stats } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../app-kit";
import type { LabProps } from "../../types";
import {
  ROWS_DEFAULT, back, backLandsOnEdit, builtRows, cancel, meetsBuggySave, meetsFixedSave, meetsLazyGoal,
  openEdit, openFamily, save, startStack, top, type BuildMode, type SaveMode, type Screen,
} from "./model";

const S = {
  en: {
    intro: "Back pops the pile — it does not take you to the last screen you saw. Watch a buggy Save grow the stack to 4, fix it by popping, then build only the rows on screen.",
    case: "Case", records: "Family records", long: "Long list",
    saveMode: "Save", push: "Save: push Family 7 again", pop: "Save: close Edit (pop)",
    open: "Open family 7", edit: "Edit", save: "Save", back: "Back", cancel: "Cancel",
    families: "Families", family7: "Family 7",
    stack: "Stack", top: "Back lands on", depth: "Screens",
    rows: "Rows", r100: "100 rows", r1000: "1,000 rows",
    build: "Build", all: "Build all rows", visible: "Build visible rows",
    built: "Rows built", visibleN: "Rows on screen",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "A buggy Save", l1d: "Choose Save: push Family 7 again, then Open family 7, Edit, Save, and Back.",
    l2: "Save should pop", l2d: "Choose Save: close Edit (pop) and repeat. Back should land on Families.",
    l3: "Build only what shows", l3d: "Open Long list, choose 1,000 rows, and switch between Build all rows and Build visible rows.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Open family 7, Edit, then Save with Save: push Family 7 again. The stack grows to 4 (Families, Family 7, Edit, Family 7). Back pops to Edit, still holding the old number.",
    h2: "Switch to Save: close Edit (pop) and start from Families. Open family 7, Edit, Save: the stack is 2, and Back lands on Families.",
    h3: "1,000 rows of 64 dp on a 640 dp screen fit 10. Build all rows makes 1,000; Build visible rows makes 14 (10 plus 2 above and 2 below).",
    win: "Back lands where it should, and the list stays light.",
    winBody: "When a screen is finished, pop it. Don't push the screen before it again. A lazy list builds only the rows on screen, plus a few for scrolling.",
    try1: "In Family records, choose Save: push Family 7 again, press Open family 7, Edit, Save, then Back, and watch the stack grow to 4 and Back land on Edit.",
    try2: "Choose Save: close Edit (pop) and repeat: the stack should be 2, and Back should land on Families.",
    try3: "Open Long list, choose 1,000 rows and switch between Build all rows and Build visible rows: 1,000 versus 14.",
    takeaway: "Back shows whatever is underneath, so a finished screen should pop. A long list should build the visible rows, not every row.",
  },
  ar: {
    intro: "زر الرجوع يُخرج أعلى الكومة — ولا يأخذك إلى آخر شاشة رأيتها. شاهد حفظًا خاطئًا يُكبّر الكومة إلى ٤، وأصلحه بالإخراج، ثم ابنِ الصفوف الظاهرة فقط.",
    case: "الحالة", records: "سجلات الأسر", long: "قائمة طويلة",
    saveMode: "الحفظ", push: "الحفظ: ادفع الأسرة ٧ مرة أخرى", pop: "الحفظ: أغلق التعديل (إخراج)",
    open: "افتح الأسرة ٧", edit: "تعديل", save: "حفظ", back: "رجوع", cancel: "إلغاء",
    families: "الأسر", family7: "الأسرة ٧",
    stack: "الكومة", top: "الرجوع يصل إلى", depth: "الشاشات",
    rows: "الصفوف", r100: "١٠٠ صف", r1000: "١٬٠٠٠ صف",
    build: "البناء", all: "ابنِ كل الصفوف", visible: "ابنِ الصفوف الظاهرة",
    built: "الصفوف المبنية", visibleN: "الصفوف على الشاشة",
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "حفظ خاطئ", l1d: "اختر «الحفظ: ادفع الأسرة ٧ مرة أخرى»، ثم «افتح الأسرة ٧» و«تعديل» و«حفظ» و«رجوع».",
    l2: "الحفظ يجب أن يُخرج", l2d: "اختر «الحفظ: أغلق التعديل (إخراج)» وكرر الخطوات. ينبغي أن يصل الرجوع إلى «الأسر».",
    l3: "ابنِ ما يظهر فقط", l3d: "افتح «قائمة طويلة»، واختر ١٬٠٠٠ صف، وبدّل بين بناء كل الصفوف وبناء الصفوف الظاهرة.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "افتح الأسرة ٧، ثم التعديل، ثم احفظ مع «الحفظ: ادفع الأسرة ٧ مرة أخرى». تصل الكومة إلى ٤ (الأسر، الأسرة ٧، التعديل، الأسرة ٧). الرجوع يخرج إلى التعديل وما زال يحمل الرقم القديم.",
    h2: "انتقل إلى «الحفظ: أغلق التعديل (إخراج)» وابدأ من الأسر. افتح الأسرة ٧، ثم التعديل، ثم احفظ: الكومة من شاشتين، والرجوع يصل إلى الأسر.",
    h3: "١٬٠٠٠ صف بارتفاع ٦٤ نقطة على شاشة ٦٤٠ نقطة تتسع لـ ١٠. بناء كل الصفوف يصنع ١٬٠٠٠؛ وبناء الصفوف الظاهرة يصنع ١٤ (١٠ إضافة إلى ٢ فوق و٢ تحت).",
    win: "الرجوع يصل إلى المكان الصحيح، والقائمة تبقى خفيفة.",
    winBody: "عندما تنتهي شاشة، أخرجها. لا تدفع الشاشة التي قبلها مرة أخرى. القائمة الكسولة تبني الصفوف الظاهرة فقط، مع قليل للتمرير.",
    try1: "في «سجلات الأسر»، اختر «الحفظ: ادفع الأسرة ٧ مرة أخرى»، واضغط «افتح الأسرة ٧» و«تعديل» و«حفظ» ثم «رجوع»، وشاهد الكومة تصل إلى ٤ والرجوع يصل إلى «تعديل».",
    try2: "اختر «الحفظ: أغلق التعديل (إخراج)» وكرر: ينبغي أن تكون الكومة ٢، وأن يصل الرجوع إلى «الأسر».",
    try3: "افتح «قائمة طويلة»، واختر ١٬٠٠٠ صف، وبدّل بين «ابنِ كل الصفوف» و«ابنِ الصفوف الظاهرة»: ١٬٠٠٠ مقابل ١٤.",
    takeaway: "الرجوع يُظهر ما تحت الأعلى، لذلك يجب إخراج الشاشة المنتهية. والقائمة الطويلة يجب أن تبني الصفوف الظاهرة، لا كل صف.",
  },
} satisfies Strings<Record<string, unknown>>;

const labelOf: Record<Screen, (s: { families: string; family7: string; edit: string }) => string> = {
  Families: (s) => s.families,
  "Family 7": (s) => s.family7,
  Edit: (s) => s.edit,
};

export default function ScreensLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const ni = useMemo(() => numberFormat(lang), [lang]);
  const [tab, setTab] = useState<"records" | "long">("records");
  const [mode, setMode] = useState<SaveMode>("push");
  const [stack, setStack] = useState(startStack());
  const [rows, setRows] = useState(ROWS_DEFAULT);
  const [build, setBuild] = useState<BuildMode>("all");
  const [sawBug, setSawBug] = useState(false);
  const [sawFix, setSawFix] = useState(false);
  const [sawAll, setSawAll] = useState(false);
  const [sawVisible, setSawVisible] = useState(false);
  useEffect(() => { if (meetsBuggySave(stack) && backLandsOnEdit(stack)) setSawBug(true); }, [stack]);
  useEffect(() => { if (mode === "pop" && meetsFixedSave(stack) && top(back(stack)) === "Families") setSawFix(true); }, [mode, stack]);
  // Level 2 completes once the learner has the fixed stack and has pressed Back to Families,
  // or already has a 2-stack and we also count seeing Back land on Families after a back press.
  const [landedFamilies, setLandedFamilies] = useState(false);
  useEffect(() => { if (rows === 1000 && build === "all") setSawAll(true); }, [rows, build]);
  useEffect(() => { if (meetsLazyGoal(rows, build)) setSawVisible(true); }, [rows, build]);
  const ever = useEver({ l1: sawBug, l2: sawFix && landedFamilies, l3: sawAll && sawVisible });
  const items = [["l1", s.l1, s.l1d, s.h1], ["l2", s.l2, s.l2d, s.h2], ["l3", s.l3, s.l3d, s.h3]] as const;
  const now = items.find(([id]) => !ever.has(id));
  const allDone = items.every(([id]) => ever.has(id));
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const onBack = () => {
    const next = back(stack);
    if (mode === "pop" && meetsFixedSave(stack) && top(next) === "Families") setLandedFamilies(true);
    setStack(next);
  };
  const reset = () => {
    setTab("records"); setMode("push"); setStack(startStack()); setRows(ROWS_DEFAULT); setBuild("all");
    setSawBug(false); setSawFix(false); setSawAll(false); setSawVisible(false); setLandedFamilies(false);
  };
  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.case} value={tab} options={[["records", s.records], ["long", s.long]]} onChange={setTab} />
      {tab === "records" ? (
        <>
          <Segmented label={s.saveMode} value={mode} options={[["push", s.push], ["pop", s.pop]]} onChange={(v) => { setMode(v); setStack(startStack()); }} />
          <div className="lb-row">
            <Button size="sm" onClick={() => setStack((x) => openFamily(x))}>{s.open}</Button>
            <Button size="sm" onClick={() => setStack((x) => openEdit(x))}>{s.edit}</Button>
            <Button size="sm" onClick={() => setStack((x) => save(x, mode))}>{s.save}</Button>
            <Button size="sm" variant="secondary" onClick={onBack}>{s.back}</Button>
            <Button size="sm" variant="ghost" onClick={() => setStack((x) => cancel(x))}>{s.cancel}</Button>
          </div>
          <ul className="ak-stack">
            {stack.map((name, i) => (
              <li key={`${name}-${i}`} className={i === stack.length - 1 ? "is-top" : undefined}>{labelOf[name](s)}</li>
            ))}
          </ul>
          <Stats items={[
            { label: s.depth, value: ni.format(stack.length) },
            { label: s.top, value: labelOf[top(stack.length > 1 ? back(stack) : stack)](s) },
          ]} />
        </>
      ) : (
        <>
          <Segmented label={s.rows} value={String(rows)} options={[["100", s.r100], ["1000", s.r1000]]} onChange={(v) => setRows(Number(v))} />
          <Segmented label={s.build} value={build} options={[["all", s.all], ["visible", s.visible]]} onChange={setBuild} />
          <Stats items={[
            { label: s.built, value: ni.format(builtRows(rows, build)) },
            { label: s.visibleN, value: ni.format(10) },
          ]} />
        </>
      )}
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(ni.format(ever.size), ni.format(items.length))} items={items.map(([id, name, desc]) => ({ id, name, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
