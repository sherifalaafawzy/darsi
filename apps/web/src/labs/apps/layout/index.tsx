import { useEffect, useMemo, useState } from "react";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented, Slider, Stats } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../app-kit";
import type { LabProps } from "../../types";
import {
  BUTTON_START, NAME, TARGET_DP, TEXT_COL, allGreen, checks, meetsGoal, nameWidthDp,
  phoneDisplay, positions, type Dir, fontSp, wraps,
} from "./model";

const S = {
  en: {
    intro: "The volunteer card must work in English and in Arabic: the avatar stays at the start, the phone number stays in order, the Call button is large enough to tap, and a long name can wrap.",
    case: "Volunteer card",
    dir: "Direction", ltr: "English (LTR)", rtl: "Arabic (RTL)",
    keepLtr: "Keep numbers left-to-right", on: "On", off: "Off",
    targets: "Show touch targets",
    button: "Call button size",
    text200: "Text 200%", fixed: "Fixed row height",
    call: "Call",
    avatarX: "Avatar x", textX: "Text x", buttonX: "Call x", nameW: "Name width",
    dp: (n: string) => `${n} dp`,
    cAvatar: "Avatar 16 dp from the start", cNumbers: "Numbers left-to-right", cTarget: "Call button 48 dp", cText: "Text fits at 200%",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "See the card flip", l1d: "Press Arabic (RTL) and watch the avatar move to the right edge.",
    l2: "Keep the number in order", l2d: "Turn Keep numbers left-to-right off and on and watch 010 0000 0123.",
    l3: "All four checks, both ways", l3d: "Drag Call button size to 48, press Text 200%, turn Fixed row height off, and pass every check in English and in Arabic.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Press Arabic (RTL). The same start offset of 16 dp is now measured from the right, so the avatar's x becomes 304 and it sits on the right edge.",
    h2: "With Keep numbers left-to-right off in Arabic, 010 0000 0123 shows as 0123 0000 010. Turn it on and the digits stay in order.",
    h3: "A 32 dp Call button fails the 48 dp target. At 200% the name needs about 334 dp and wraps past 224 dp, so a fixed row height clips it. Turn Fixed row height off, then switch English (LTR) and Arabic (RTL) with every check green.",
    win: "The card works in both directions.",
    winBody: "Place by start and end, keep numbers left to right, give every target 48 dp, and let text wrap when it is enlarged.",
    try1: "Press Arabic (RTL) and watch the avatar move to the right edge. The x positions should read 304, 72 and 16.",
    try2: "Turn Keep numbers left-to-right off and on and watch 010 0000 0123. Off, in Arabic, it becomes 0123 0000 010.",
    try3: "Press Show touch targets and drag Call button size from 32 to 48; then press Text 200% and turn Fixed row height off, until all four checks are green in both directions.",
    takeaway: "A layout that uses start and end, not left and right, can flip for Arabic. Digits inside a number, a 48 dp target, and room for 200% text still have to be checked in both directions.",
  },
  ar: {
    intro: "يجب أن تعمل بطاقة المتطوع بالإنجليزية والعربية: تبقى الصورة في جهة البداية، ويبقى رقم الهاتف بترتيبه، ويكون زر الاتصال كبيرًا بما يكفي للضغط، ويمكن للاسم الطويل أن يلتف.",
    case: "بطاقة المتطوع",
    dir: "الاتجاه", ltr: "الإنجليزية (LTR)", rtl: "العربية (RTL)",
    keepLtr: "أبقِ الأرقام من اليسار إلى اليمين", on: "تشغيل", off: "إيقاف",
    targets: "أظهر مناطق اللمس",
    button: "حجم زر الاتصال",
    text200: "النص ٢٠٠٪", fixed: "ارتفاع صف ثابت",
    call: "اتصال",
    avatarX: "موقع الصورة س", textX: "موقع النص س", buttonX: "موقع الاتصال س", nameW: "عرض الاسم",
    dp: (n: string) => `${n} نقطة`,
    cAvatar: "الصورة على ١٦ نقطة من البداية", cNumbers: "الأرقام من اليسار إلى اليمين", cTarget: "زر الاتصال ٤٨ نقطة", cText: "النص يتسع عند ٢٠٠٪",
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "شاهد البطاقة تنعكس", l1d: "اضغط «العربية (RTL)» وشاهد الصورة تنتقل إلى الحافة اليمنى.",
    l2: "أبقِ الرقم بترتيبه", l2d: "أوقف «أبقِ الأرقام من اليسار إلى اليمين» ثم شغّله، وراقب ٠١٠ ٠٠٠٠ ٠١٢٣.",
    l3: "الفحوص الأربعة في الاتجاهين", l3d: "اسحب حجم زر الاتصال إلى ٤٨، واضغط «النص ٢٠٠٪»، وأوقف ارتفاع الصف الثابت، حتى تنجح الفحوص كلها بالإنجليزية والعربية.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "اضغط «العربية (RTL)». الإزاحة نفسها ١٦ نقطة تُقاس الآن من اليمين، فيصبح موقع الصورة ٣٠٤ وتجلس على الحافة اليمنى.",
    h2: "مع إيقاف «أبقِ الأرقام من اليسار إلى اليمين» في العربية، يظهر ٠١٠ ٠٠٠٠ ٠١٢٣ بالشكل ٠١٢٣ ٠٠٠٠ ٠١٠. شغّله فتبقى الأرقام بترتيبها.",
    h3: "زر اتصال بـ ٣٢ نقطة يفشل شرط ٤٨ نقطة. عند ٢٠٠٪ يحتاج الاسم نحو ٣٣٤ نقطة ويلتف بعد ٢٢٤، فيقصّه ارتفاع الصف الثابت. أوقف الارتفاع الثابت، ثم بدّل بين الإنجليزية والعربية وكل الفحوص خضراء.",
    win: "البطاقة تعمل في الاتجاهين.",
    winBody: "ضع العناصر حسب البداية والنهاية، وأبقِ الأرقام من اليسار إلى اليمين، واجعل كل هدف ٤٨ نقطة، ودع النص يلتف عندما يكبر.",
    try1: "اضغط «العربية (RTL)» وشاهد الصورة تنتقل إلى الحافة اليمنى. ينبغي أن تقرأ المواقع ٣٠٤ و٧٢ و١٦.",
    try2: "أوقف «أبقِ الأرقام من اليسار إلى اليمين» ثم شغّله، وراقب ٠١٠ ٠٠٠٠ ٠١٢٣. عند الإيقاف في العربية يصبح ٠١٢٣ ٠٠٠٠ ٠١٠.",
    try3: "اضغط «أظهر مناطق اللمس» واسحب حجم زر الاتصال من ٣٢ إلى ٤٨؛ ثم اضغط «النص ٢٠٠٪» وأوقف «ارتفاع صف ثابت»، حتى تصبح الفحوص الأربعة خضراء في الاتجاهين.",
    takeaway: "التخطيط الذي يستخدم البداية والنهاية، لا اليسار واليمين، يمكن أن ينعكس للعربية. لكن الأرقام داخل العدد، وهدف ٤٨ نقطة، ومساحة للنص عند ٢٠٠٪، ما زالت تحتاج فحصًا في الاتجاهين.",
  },
} satisfies Strings<Record<string, unknown>>;

export default function LayoutLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const ni = useMemo(() => numberFormat(lang), [lang]);
  const n1 = useMemo(() => numberFormat(lang, 1), [lang]);
  const [dir, setDir] = useState<Dir>("ltr");
  const [keepLtr, setKeepLtr] = useState(true);
  const [targets, setTargets] = useState(false);
  const [button, setButton] = useState(BUTTON_START);
  const [text200, setText200] = useState(false);
  const [fixed, setFixed] = useState(true);
  const [sawRtl, setSawRtl] = useState(false);
  const [sawNumOff, setSawNumOff] = useState(false);
  const [sawNumOn, setSawNumOn] = useState(false);
  const [seenGreenLtr, setSeenGreenLtr] = useState(false);
  const [seenGreenRtl, setSeenGreenRtl] = useState(false);
  const pos = positions(dir, button);
  const ck = checks(dir, keepLtr, button, text200, fixed);
  const width = nameWidthDp(fontSp(text200));
  useEffect(() => { if (dir === "rtl") setSawRtl(true); }, [dir]);
  useEffect(() => {
    if (!keepLtr && dir === "rtl") setSawNumOff(true);
    if (keepLtr && sawNumOff) setSawNumOn(true);
  }, [keepLtr, dir, sawNumOff]);
  useEffect(() => {
    if (allGreen(dir, keepLtr, button, text200, fixed)) {
      if (dir === "ltr") setSeenGreenLtr(true);
      else setSeenGreenRtl(true);
    }
  }, [dir, keepLtr, button, text200, fixed]);
  const goal = meetsGoal(seenGreenLtr, seenGreenRtl, keepLtr, button, text200, fixed);
  const ever = useEver({ l1: sawRtl, l2: sawNumOff && sawNumOn, l3: goal });
  const items = [["l1", s.l1, s.l1d, s.h1], ["l2", s.l2, s.l2d, s.h2], ["l3", s.l3, s.l3d, s.h3]] as const;
  const now = items.find(([id]) => !ever.has(id));
  const allDone = items.every(([id]) => ever.has(id));
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const reset = () => {
    setDir("ltr"); setKeepLtr(true); setTargets(false); setButton(BUTTON_START); setText200(false); setFixed(true);
    setSawRtl(false); setSawNumOff(false); setSawNumOn(false); setSeenGreenLtr(false); setSeenGreenRtl(false);
  };
  const mark = (ok: boolean) => (ok ? "is-ok" : "is-bad");
  const clip = wraps(text200) && fixed;
  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.dir} value={dir} options={[["ltr", s.ltr], ["rtl", s.rtl]]} onChange={setDir} />
      <div className="lb-row">
        <Segmented label={s.keepLtr} value={keepLtr ? "on" : "off"} options={[["on", s.on], ["off", s.off]]} onChange={(v) => setKeepLtr(v === "on")} />
        <Segmented label={s.targets} value={targets ? "on" : "off"} options={[["on", s.on], ["off", s.off]]} onChange={(v) => setTargets(v === "on")} />
      </div>
      <Slider label={s.button} value={button} min={BUTTON_START} max={TARGET_DP + 8} step={8} onChange={setButton} format={(v) => s.dp(ni.format(v))} />
      <div className="lb-row">
        <Segmented label={s.text200} value={text200 ? "on" : "off"} options={[["on", s.on], ["off", s.off]]} onChange={(v) => setText200(v === "on")} />
        <Segmented label={s.fixed} value={fixed ? "on" : "off"} options={[["on", s.on], ["off", s.off]]} onChange={(v) => setFixed(v === "on")} />
      </div>
      <div className="ak-phone-wrap">
        <div className="ak-phone">
          <div className={`ak-vcard${clip ? " is-clip" : ""}`} dir={dir}>
            <div className="ak-avatar" aria-hidden>A</div>
            <div className="ak-vtext" style={{ fontSize: fontSp(text200), inlineSize: TEXT_COL }}>
              <div className="ak-name">{NAME}</div>
              <div className="ak-phone-no ak-ltr">{phoneDisplay(keepLtr, dir)}</div>
            </div>
            <span className={`ak-call${targets ? " is-target" : ""}`} style={{ inlineSize: button, blockSize: button, fontSize: Math.max(10, button / 3) }}>{s.call}</span>
          </div>
        </div>
      </div>
      <Stats items={[
        { label: s.avatarX, value: s.dp(ni.format(pos.avatar)) },
        { label: s.textX, value: s.dp(ni.format(pos.text)) },
        { label: s.buttonX, value: s.dp(ni.format(pos.button)) },
        { label: s.nameW, value: s.dp(n1.format(Math.round(width * 10) / 10)) },
      ]} />
      <ul className="ak-checks">
        {([[ck.avatarStart, s.cAvatar], [ck.numbersLtr, s.cNumbers], [ck.target48, s.cTarget], [ck.textFits, s.cText]] as const).map(([ok, label]) => (
          <li key={label} className={`ak-check ${mark(ok)}`}>{label}</li>
        ))}
      </ul>
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(ni.format(ever.size), ni.format(items.length))} items={items.map(([id, name, desc]) => ({ id, name, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
