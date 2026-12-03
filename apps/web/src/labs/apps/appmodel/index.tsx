import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented, Slider, Stats } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../app-kit";
import type { LabProps } from "../../types";
import {
  LOW_THRESHOLD, MODEL_MB, PHOTOS, THRESHOLD, YOUSSEF_MS,
  type PhotoId, type Thread, decide, droppedOnYoussef, frameTimeMs, meetsGoal,
} from "./model";

const S = {
  en: {
    intro: "The club's on-phone model looks at a delivery photo. Run it off the UI thread so the screen does not skip, and keep a low score as “Not sure” instead of a wrong label.",
    case: "What happened to the delivery?",
    photo: "Photo", shadow: "Shadow on the box", dent: "Clear dent", gate: "Gate locked",
    thread: "Run on", ui: "UI thread", background: "Background isolate",
    threshold: "Confidence threshold", classify: "Classify",
    frame: "Frame time", dropped: "Frames dropped", label: "Label", score: "Top score",
    infer: "Inference", model: "Model",
    ms: (n: string) => `${n} ms`,
    mb: (n: string) => `${n} MB`,
    damaged: "Damaged", wrong: "Wrong address", blocked: "Blocked", unsure: "Not sure",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "See the freeze", l1d: "Choose Shadow on the box, run the model on the UI thread, and watch the frame time jump past 16.7 ms.",
    l2: "Off the UI thread", l2d: "Switch to Background isolate, set the threshold to 0.70, and classify the shadow and the clear dent.",
    l3: "An honest cut-off", l3d: "Lower the threshold to 0.40 and watch the shadow become a wrong Damaged, then put it back to 0.70.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Classify on the UI thread. On Youssef's 2 GB phone the 3.4 MB model takes 420 ms, so int(420 / 16.7) = 25 frames drop and the frame time is 420 ms.",
    h2: "Switch to Background isolate: frames stay at 16.7 ms and none drop. At 0.70 the shadow is “Not sure” at 0.41, and the clear dent is “Damaged” at 0.91.",
    h3: "A threshold of 0.40 takes the shadow's 0.41 as Damaged. That is a wrong label. Put the cut-off back to 0.70 so a low score stays “Not sure”. The scores do not change when you move the work off the UI thread — only the freeze does.",
    win: "No dropped frames, and the shadow stays Not sure.",
    winBody: "Moving work off the UI thread keeps the screen at 16.7 ms. A 0.70 cut-off keeps 0.41 as “Not sure” instead of a wrong “Damaged”.",
    try1: "Choose the Shadow on the box photo, run the model on the UI thread and watch the frame time jump past 16.7 ms and the screen skip.",
    try2: "Switch to Background isolate and watch frames stay near 16.7 ms. Set the confidence threshold to 0.70 and press Classify: it should say Not sure at 0.41. Open Clear dent: it should say Damaged at 0.91.",
    try3: "Lower the threshold to 0.40 and watch the shadow photo become a wrong Damaged. Put it back to 0.70 so there are no dropped frames and Not sure on the shadow.",
    takeaway: "A model on the phone still has to leave the UI thread, and a low top score should say “Not sure” rather than a confident wrong label.",
  },
  ar: {
    intro: "نموذج النادي على الهاتف ينظر إلى صورة التوصيلة. شغّله خارج خيط الواجهة حتى لا تتخطّى الشاشة إطارات، وأبقِ الدرجة المنخفضة «غير متأكد» بدل تسمية خاطئة.",
    case: "ماذا حدث للتوصيلة؟",
    photo: "الصورة", shadow: "ظل على الصندوق", dent: "انخفاض واضح", gate: "البوابة مغلقة",
    thread: "شغّل على", ui: "خيط الواجهة", background: "عزل في الخلفية",
    threshold: "عتبة الثقة", classify: "صنّف",
    frame: "زمن الإطار", dropped: "إطارات ساقطة", label: "التسمية", score: "أعلى درجة",
    infer: "الاستدلال", model: "النموذج",
    ms: (n: string) => `${n} ميلي ثانية`,
    mb: (n: string) => `${n} ميغابايت`,
    damaged: "تضرّر", wrong: "عنوان خاطئ", blocked: "محظور", unsure: "غير متأكد",
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "شاهد التجمّد", l1d: "اختر «ظل على الصندوق»، وشغّل النموذج على خيط الواجهة، وراقب زمن الإطار وهو يتجاوز ١٦٫٧ ميلي ثانية.",
    l2: "خارج خيط الواجهة", l2d: "انتقل إلى «عزل في الخلفية»، واضبط العتبة على ٠٫٧٠، وصنّف صورة الظل والانخفاض الواضح.",
    l3: "قطع أمين", l3d: "اخفض العتبة إلى ٠٫٤٠ وشاهد الظل يصبح «تضرّر» خطأ، ثم أعدها إلى ٠٫٧٠.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "صنّف على خيط الواجهة. على هاتف يوسف بذاكرة ٢ غيغابايت يستغرق النموذج ٣٫٤ ميغابايت ٤٢٠ ميلي ثانية، فيسقط ٢٥ إطارًا ويصبح زمن الإطار ٤٢٠ ميلي ثانية.",
    h2: "انتقل إلى «عزل في الخلفية»: تبقى الإطارات عند ١٦٫٧ ميلي ثانية ولا يسقط منها شيء. عند ٠٫٧٠ يكون الظل «غير متأكد» عند ٠٫٤١، والانخفاض الواضح «تضرّر» عند ٠٫٩١.",
    h3: "عتبة ٠٫٤٠ تأخذ ٠٫٤١ على صورة الظل كـ«تضرّر». وهذه تسمية خاطئة. أعد القطع إلى ٠٫٧٠ حتى تبقى الدرجة المنخفضة «غير متأكد». الدرجات لا تتغير عندما تنقل العمل خارج خيط الواجهة، بل يزول التجمّد فقط.",
    win: "لا إطارات ساقطة، والظل يبقى غير متأكد.",
    winBody: "نقل العمل خارج خيط الواجهة يُبقي الشاشة عند ١٦٫٧ ميلي ثانية. وعتبة ٠٫٧٠ تُبقي ٠٫٤١ «غير متأكد» بدل «تضرّر» خاطئ.",
    try1: "اختر صورة «ظل على الصندوق»، وشغّل النموذج على خيط الواجهة، وراقب زمن الإطار وهو يتجاوز ١٦٫٧ ميلي ثانية والشاشة وهي تتخطّى إطارات.",
    try2: "انتقل إلى «عزل في الخلفية» وراقب الإطارات وهي تبقى قرب ١٦٫٧ ميلي ثانية. اضبط عتبة الثقة على ٠٫٧٠ واضغط «صنّف»: ينبغي أن يقول «غير متأكد» عند ٠٫٤١. افتح «انخفاض واضح»: ينبغي أن يقول «تضرّر» عند ٠٫٩١.",
    try3: "اخفض العتبة إلى ٠٫٤٠ وراقب صورة الظل وهي تصبح «تضرّر» خطأ. أعدها إلى ٠٫٧٠ حتى لا تسقط إطارات ويبقى الظل «غير متأكد».",
    takeaway: "النموذج على الهاتف ما زال عليه أن يغادر خيط الواجهة، والدرجة الأعلى المنخفضة ينبغي أن تقول «غير متأكد» لا تسمية خاطئة واثقة.",
  },
} satisfies Strings<Record<string, unknown>>;

export default function AppModelLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const ni = useMemo(() => numberFormat(lang), [lang]);
  const n2 = useMemo(() => numberFormat(lang, 2), [lang]);
  const n1 = useMemo(() => numberFormat(lang, 1), [lang]);
  const [photo, setPhoto] = useState<PhotoId>("shadow");
  const [thread, setThread] = useState<Thread>("ui");
  const [threshold, setThreshold] = useState(THRESHOLD);
  const [ran, setRan] = useState(false);
  const [sawUi, setSawUi] = useState(false);
  const [sawLow, setSawLow] = useState(false);
  const onUi = thread === "ui";
  const result = decide(PHOTOS[photo].scores, threshold);
  const frame = frameTimeMs(YOUSSEF_MS, onUi);
  const dropped = droppedOnYoussef(thread);
  const words: Record<string, string> = { Damaged: s.damaged, "Wrong address": s.wrong, Blocked: s.blocked, "Not sure": s.unsure };
  useEffect(() => { if (ran && onUi && dropped > 0) setSawUi(true); }, [ran, onUi, dropped]);
  useEffect(() => { if (ran && photo === "shadow" && threshold === LOW_THRESHOLD && result.label === "Damaged") setSawLow(true); }, [ran, photo, threshold, result.label]);
  const goal = ran && meetsGoal(thread, threshold, photo);
  const ever = useEver({
    l1: sawUi,
    l2: ran && thread === "background" && threshold === THRESHOLD,
    l3: goal && sawLow,
  });
  const items = [["l1", s.l1, s.l1d, s.h1], ["l2", s.l2, s.l2d, s.h2], ["l3", s.l3, s.l3d, s.h3]] as const;
  const now = items.find(([id]) => !ever.has(id));
  const allDone = items.every(([id]) => ever.has(id));
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const reset = () => { setPhoto("shadow"); setThread("ui"); setThreshold(THRESHOLD); setRan(false); setSawUi(false); setSawLow(false); };
  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <p className="lb-note">{s.case}</p>
      <Segmented label={s.photo} value={photo} options={[["shadow", s.shadow], ["dent", s.dent], ["gate", s.gate]]} onChange={setPhoto} />
      <div className={`ak-photo${ran && onUi ? " is-skip" : ""}`}>{photo === "shadow" ? s.shadow : photo === "dent" ? s.dent : s.gate}</div>
      <Segmented label={s.thread} value={thread} options={[["ui", s.ui], ["background", s.background]]} onChange={setThread} />
      <Slider label={s.threshold} value={Math.round(threshold * 100)} min={40} max={90} step={10} onChange={(v) => setThreshold(v / 100)} format={(v) => n2.format(v / 100)} />
      <Button size="sm" onClick={() => setRan(true)}>{s.classify}</Button>
      <Stats items={[
        { label: s.model, value: s.mb(n1.format(MODEL_MB)) },
        { label: s.infer, value: s.ms(ni.format(YOUSSEF_MS)) },
        { label: s.frame, value: ran ? s.ms(n1.format(frame)) : "—" },
        { label: s.dropped, value: ran ? ni.format(dropped) : "—" },
        { label: s.label, value: ran ? words[result.label] : "—" },
        { label: s.score, value: ran ? n2.format(result.top) : "—" },
      ]} />
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(ni.format(ever.size), ni.format(items.length))} items={items.map(([id, name, desc]) => ({ id, name, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
