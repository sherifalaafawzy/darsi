import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented, Slider, Stats } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../app-kit";
import type { LabProps } from "../../types";
import {
  DARK, GREY, LABELS, SAVE_START, START, TARGET_DP, WHITE,
  type A11yState, type IconId, checks, contrast, labelsOk, meetsGoal, transcript,
} from "./model";

const S = {
  en: {
    intro: "Ahmed hears only “button, button, image, button” on the club's Deliveries screen. Label every control, measure the grey status text, grow Save, and check 200% text and the Arabic focus order.",
    case: "Deliveries (Arabic)",
    listen: "Listen", backIcon: "Back icon", filterIcon: "Filter icon", addIcon: "Add icon",
    heading: "Heading", van: "Van picture", decorative: "Decorative", content: "Content",
    label: "Label", none: "None",
    back: "Back", filter: "Filter deliveries", add: "Add a delivery", title: "Deliveries", save: "Save",
    contrast: "Check contrast", statusColour: "Status colour",
    ratio: "Contrast on white", body: "Body text 4.5:1",
    saveSize: "Save", text200: "Text 200%", focus: "Show focus order",
    on: "On", off: "Off",
    dp: (n: string) => `${n} dp`,
    ratioV: (n: string) => `${n}:1`,
    cLabels: "Every control has a label", cContrast: "Status contrast at least 4.5:1",
    cTarget: "Save is 48 dp", cText: "Status wraps at 200%", cFocus: "Focus order is right to left",
    ok: "pass", fail: "fail",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Hear the screen", l1d: "Press Listen and read the transcript: button, button, image, button.",
    l2: "Names and contrast", l2d: "Give each icon a Label, mark the van Decorative, press Check contrast and change #9E9E9E to #616161.",
    l3: "All five checks green", l3d: "Set Save to 48 dp, press Text 200%, then Show focus order, until every check is green.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Press Listen. With no labels the reader says “button, button, image, button, 3 deliveries waiting, Save, button”. That is all Ahmed hears.",
    h2: "Select each icon and give it its label: Back, Filter deliveries, Add a delivery. Turn Heading on, mark the van Decorative, press Check contrast, and change the status colour to #616161 (6.19:1).",
    h3: "Save starts at 36 dp; drag it to 48. Turn Text 200% on so the status line wraps, then Show focus order: Back, heading, Filter, Add, status, Save — right to left, top to bottom.",
    win: "Five problems, none left.",
    winBody: "The reader now names every control, the status text meets 4.5:1, Save is 48 dp, 200% text wraps, and the focus order follows Arabic.",
    try1: "On Deliveries (Arabic), press Listen and read the transcript. It should say button, button, image, button, then the status and Save.",
    try2: "Tap each icon and give it a Label, mark the van picture Decorative, press Check contrast and change the status colour from #9E9E9E to #616161.",
    try3: "Set Save to 48 dp, press Text 200%, then Show focus order. Watch the transcript name every control and all five checks turn green.",
    takeaway: "A screen that looks clear can still be unusable. Label every control, measure contrast, and test big text, big targets and the reading order, in Arabic first.",
  },
  ar: {
    intro: "أحمد لا يسمع في شاشة التوصيلات سوى «زر، زر، صورة، زر». سمِّ كل عنصر، وقِس نص الحالة الرمادي، وكبّر «حفظ»، وافحص النص عند ٢٠٠٪ وترتيب التركيز بالعربية.",
    case: "التوصيلات (بالعربية)",
    listen: "استمع", backIcon: "أيقونة الرجوع", filterIcon: "أيقونة التصفية", addIcon: "أيقونة الإضافة",
    heading: "عنوان", van: "صورة سيارة التوصيل", decorative: "زخرفية", content: "محتوى",
    label: "تسمية", none: "بلا",
    back: "رجوع", filter: "تصفية التوصيلات", add: "إضافة توصيلة", title: "التوصيلات", save: "حفظ",
    contrast: "افحص التباين", statusColour: "لون الحالة",
    ratio: "التباين على الأبيض", body: "نص عادي ٤٫٥:١",
    saveSize: "حفظ", text200: "النص ٢٠٠٪", focus: "أظهر ترتيب التركيز",
    on: "تشغيل", off: "إيقاف",
    dp: (n: string) => `${n} نقطة`,
    ratioV: (n: string) => `${n}:١`,
    cLabels: "لكل عنصر تسمية", cContrast: "تباين الحالة ٤٫٥:١ على الأقل",
    cTarget: "حفظ بارتفاع ٤٨ نقطة", cText: "الحالة تلتف عند ٢٠٠٪", cFocus: "ترتيب التركيز من اليمين إلى اليسار",
    ok: "نجاح", fail: "فشل",
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "اسمع الشاشة", l1d: "اضغط «استمع» واقرأ ما يقوله القارئ: زر، زر، صورة، زر.",
    l2: "الأسماء والتباين", l2d: "أعط كل أيقونة «تسمية»، وعلّم الصورة «زخرفية»، واضغط «افحص التباين» وغيّر لون الحالة إلى الأغمق.",
    l3: "الفحوص الخمسة خضراء", l3d: "اجعل «حفظ» ٤٨ نقطة، واضغط «النص ٢٠٠٪»، ثم «أظهر ترتيب التركيز»، حتى تخضرّ الفحوص كلها.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "اضغط «استمع». من دون تسميات يقول القارئ: «زر، زر، صورة، زر، ٣ توصيلات بانتظار، حفظ، زر». وهذا كل ما يسمعه أحمد.",
    h2: "اختر كل أيقونة وأعطها تسميتها: رجوع، تصفية التوصيلات، إضافة توصيلة. شغّل «عنوان»، وعلّم الصورة «زخرفية»، واضغط «افحص التباين»، وغيّر لون الحالة إلى الأغمق (٦٫١٩:١).",
    h3: "«حفظ» يبدأ عند ٣٦ نقطة؛ اسحبه إلى ٤٨. شغّل «النص ٢٠٠٪» لتلتف سطر الحالة، ثم «أظهر ترتيب التركيز»: رجوع، العنوان، تصفية، إضافة، الحالة، حفظ — من اليمين إلى اليسار، من الأعلى إلى الأسفل.",
    win: "خمسة مشكلات، لم يبقَ منها شيء.",
    winBody: "القارئ يسمّي كل عنصر، ونص الحالة يحقق ٤٫٥:١، و«حفظ» بارتفاع ٤٨ نقطة، والنص عند ٢٠٠٪ يلتف، وترتيب التركيز يتبع العربية.",
    try1: "في «التوصيلات (بالعربية)»، اضغط «استمع» واقرأ ما يقوله القارئ. ينبغي أن يقول: زر، زر، صورة، زر، ثم الحالة و«حفظ».",
    try2: "انقر كل أيقونة وأعطها «تسمية»، وعلّم صورة سيارة التوصيل «زخرفية». اضغط «افحص التباين» وغيّر لون الحالة الرمادي إلى الأغمق.",
    try3: "اجعل «حفظ» بارتفاع ٤٨ نقطة، واضغط «النص ٢٠٠٪»، ثم «أظهر ترتيب التركيز». وشاهد القارئ يسمّي كل عنصر، والفحوص الخمسة تتحول إلى الأخضر.",
    takeaway: "شاشة تبدو واضحة قد تظل غير قابلة للاستخدام. سمِّ كل عنصر، وقِس التباين، وافحص النص الكبير وأهداف اللمس وترتيب القراءة، بالعربية أولًا.",
  },
} satisfies Strings<Record<string, unknown>>;

function spoken(state: A11yState, lang: string, s: { back: string; filter: string; add: string; title: string; save: string; statusAr: string }): string {
  if (lang !== "ar") return transcript(state);
  const btn = (en: string, ar: string) => (en ? `${ar}، زر` : "زر");
  const parts: string[] = [btn(state.back, s.back)];
  if (state.heading) parts.push(`${s.title}، عنوان`);
  if (!state.heading) {
    parts.push(btn(state.filter, s.filter));
    if (!state.vanDecorative) parts.push("صورة");
    parts.push(btn(state.add, s.add));
  } else {
    parts.push(btn(state.filter, s.filter));
    parts.push(btn(state.add, s.add));
    if (!state.vanDecorative) parts.push("صورة");
  }
  parts.push("٣ توصيلات بانتظار");
  parts.push(`${s.save}، زر`);
  return labelsOk(state) ? parts.join(". ") + "." : parts.join("، ");
}

export default function A11yLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const ni = useMemo(() => numberFormat(lang), [lang]);
  const n2 = useMemo(() => numberFormat(lang, 2), [lang]);
  const [state, setState] = useState<A11yState>(START);
  const [picked, setPicked] = useState<IconId>("back");
  const set = (patch: Partial<A11yState>) => setState((prev) => ({ ...prev, ...patch }));
  const ck = checks(state);
  const ratio = contrast(state.color, WHITE);
  const goal = meetsGoal(state);
  const ever = useEver({
    l1: state.listened,
    l2: labelsOk(state) && state.measured && state.color === DARK,
    l3: goal,
  });
  const items = [["l1", s.l1, s.l1d, s.h1], ["l2", s.l2, s.l2d, s.h2], ["l3", s.l3, s.l3d, s.h3]] as const;
  const now = items.find(([id]) => !ever.has(id));
  const allDone = items.every(([id]) => ever.has(id));
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const reset = () => { setState(START); setPicked("back"); };
  const mark = (ok: boolean) => (ok ? "is-ok" : "is-bad");
  const labelOf = (id: IconId) => state[id];
  const setLabel = (id: IconId, value: string) => set({ [id]: value } as Partial<A11yState>);
  const focusAt = (n: number) => state.showFocus && labelsOk(state) ? <span className="ak-focus">{ni.format(n)}</span> : null;
  const currentLabel = labelOf(picked) || "none";
  const clip = !state.text200;
  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <p className="lb-note">{s.case}</p>
      <div className="ak-phone-wrap">
        <div className="ak-phone ak-deliver" dir="rtl">
          <div className="ak-toolbar">
            <button type="button" className={`ak-icon-btn${picked === "back" ? " is-on" : ""}`} onClick={() => setPicked("back")} aria-label={s.backIcon}>
              {focusAt(1)}←
            </button>
            <p className="ak-heading">{s.title}{state.showFocus && labelsOk(state) && state.heading ? <span className="ak-focus">{ni.format(2)}</span> : null}</p>
            <button type="button" className={`ak-icon-btn${picked === "filter" ? " is-on" : ""}`} onClick={() => setPicked("filter")} aria-label={s.filterIcon}>
              {focusAt(3)}⌕
            </button>
            <button type="button" className={`ak-icon-btn${picked === "add" ? " is-on" : ""}`} onClick={() => setPicked("add")} aria-label={s.addIcon}>
              {focusAt(4)}+
            </button>
          </div>
          <div className="ak-van" aria-hidden={state.vanDecorative}>
            {s.van}
          </div>
          <p className={`ak-status${clip ? " is-clip" : ""}`} style={{ color: state.color, fontSize: state.text200 ? 32 : 16 }}>
            {state.showFocus && labelsOk(state) ? <span className="ak-focus">{ni.format(5)}</span> : null}
            {lang === "ar" ? "٣ توصيلات بانتظار الاستلام من المتطوع في النادي" : "3 deliveries waiting for a volunteer at the club"}
          </p>
          <span className="ak-save" style={{ blockSize: state.saveDp, minBlockSize: state.saveDp }}>
            {state.showFocus && labelsOk(state) ? <span className="ak-focus">{ni.format(6)}</span> : null}
            {s.save}
          </span>
        </div>
      </div>
      <div className="lb-row">
        <Button size="sm" onClick={() => set({ listened: true })}>{s.listen}</Button>
        <Button size="sm" variant="ghost" onClick={() => set({ measured: true })}>{s.contrast}</Button>
      </div>
      {state.listened && <p className="ak-transcript">{spoken(state, lang, { ...s, statusAr: "٣ توصيلات بانتظار" })}</p>}
      <Segmented label={s.label} value={currentLabel} options={[["none", s.none], [LABELS.back, s.back], [LABELS.filter, s.filter], [LABELS.add, s.add]]} onChange={(v) => setLabel(picked, v === "none" ? "" : v)} />
      <div className="lb-row">
        <Segmented label={s.heading} value={state.heading ? "on" : "off"} options={[["on", s.on], ["off", s.off]]} onChange={(v) => set({ heading: v === "on" })} />
        <Segmented label={s.van} value={state.vanDecorative ? "decorative" : "content"} options={[["decorative", s.decorative], ["content", s.content]]} onChange={(v) => set({ vanDecorative: v === "decorative" })} />
      </div>
      <Segmented label={s.statusColour} value={state.color} options={[[GREY, GREY], [DARK, DARK]]} onChange={(v) => set({ color: v, measured: state.measured })} />
      <Slider label={s.saveSize} value={state.saveDp} min={SAVE_START} max={TARGET_DP + 8} step={4} onChange={(v) => set({ saveDp: v })} format={(v) => s.dp(ni.format(v))} />
      <div className="lb-row">
        <Segmented label={s.text200} value={state.text200 ? "on" : "off"} options={[["on", s.on], ["off", s.off]]} onChange={(v) => set({ text200: v === "on" })} />
        <Segmented label={s.focus} value={state.showFocus ? "on" : "off"} options={[["on", s.on], ["off", s.off]]} onChange={(v) => set({ showFocus: v === "on" })} />
      </div>
      <Stats items={[
        { label: s.ratio, value: state.measured ? s.ratioV(n2.format(Math.round(ratio * 100) / 100)) : "—" },
        { label: s.body, value: state.measured && ratio >= 4.5 ? s.ok : s.fail },
        { label: s.saveSize, value: s.dp(ni.format(state.saveDp)) },
      ]} />
      <ul className="ak-checks">
        {([[ck.labels, s.cLabels], [ck.contrast, s.cContrast], [ck.target48, s.cTarget], [ck.text200, s.cText], [ck.focus, s.cFocus]] as const).map(([ok, label]) => (
          <li key={label} className={`ak-check ${mark(ok)}`}>{label}</li>
        ))}
      </ul>
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(ni.format(ever.size), ni.format(items.length))} items={items.map(([id, name, desc]) => ({ id, name, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
