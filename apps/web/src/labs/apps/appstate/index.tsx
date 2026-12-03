import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented, Stats } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../app-kit";
import type { LabProps } from "../../types";
import {
  GOAL, PACKED_START, applyPacked, copiesOf, familyStale, isStale, type Mode,
  restartFamily, saveFamily, screenLabel, startFamily,
} from "./model";

const S = {
  en: {
    intro: "The screen is drawn from state. Change the packed count with and without a redraw, then give List and Details one repository so they stay in sync.",
    case: "Case", counter: "Counter", family: "Family 7",
    redraw: "Redraw after change", on: "On", off: "Off",
    plus: "Packed +1", undo: "Undo",
    code: "Code", screen: "Screen", stale: "stale",
    owner: "Source", copies: "Each screen keeps a copy", repo: "One repository",
    view: "Screen", list: "List", details: "Details",
    save4: "Save 4", save5: "Save 5", save2: "Save 2", restart: "Restart app",
    listVal: "List", detailsVal: "Details", copiesOf: "Copies of family 7",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "See a stale screen", l1d: "Turn Redraw after change off and press Packed +1 twice.",
    l2: "Redraw, then undo", l2d: "Turn Redraw after change on, press Packed +1, then Undo, and check that the screen equals the state.",
    l3: "One source of truth", l3d: "On Each screen keeps a copy, open Details, Save 4, and watch the stale badge. Then use One repository and Save 4, Save 5 and Save 2.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Turn Redraw after change off and press Packed +1 twice. Code becomes 13, but the screen stays at 11/13 packed and shows the stale badge.",
    h2: "Turn Redraw after change on. Packed +1 draws 12/13 packed; Undo returns to 11/13 packed. After every event the screen equals the state.",
    h3: "Choose Each screen keeps a copy, open Details and press Save 4: Details is 4, List stays 3. Restart app reloads both. Then choose One repository and press Save 4, Save 5 and Save 2: both screens match and Copies of family 7 is 1.",
    win: "The screen follows the state, from one place.",
    winBody: "Change state where the framework can see it, and give each kind of data one owner. Screens never talk sideways.",
    try1: "In the Counter case, turn Redraw after change off and press Packed +1 twice, watching Code, Screen and the stale badge.",
    try2: "Turn Redraw after change on, press Packed +1, then Undo, and check that the screen equals the state after every event.",
    try3: "Choose Each screen keeps a copy, open Details and press Save 4, and watch List, Details and the stale badge; then press Restart app. Now choose One repository, press Save 4, Save 5 and Save 2, and watch both screens and Copies of family 7.",
    takeaway: "A variable that changes in silence leaves a stale screen. A repository is the single source of truth: events go up, state flows down, and every screen reads the same copy.",
  },
  ar: {
    intro: "تُرسم الشاشة من الحالة. غيّر عدد الصناديق المعبأة مع إعادة الرسم وبدونها، ثم امنح القائمة والتفاصيل مستودعًا واحدًا ليبقيا متزامنين.",
    case: "الحالة", counter: "العدّاد", family: "الأسرة ٧",
    redraw: "أعد الرسم بعد التغيير", on: "تشغيل", off: "إيقاف",
    plus: "معبّأ +١", undo: "تراجع",
    code: "الشفرة", screen: "الشاشة", stale: "قديم",
    owner: "المصدر", copies: "كل شاشة تحتفظ بنسخة", repo: "مستودع واحد",
    view: "الشاشة", list: "القائمة", details: "التفاصيل",
    save4: "احفظ ٤", save5: "احفظ ٥", save2: "احفظ ٢", restart: "أعد تشغيل التطبيق",
    listVal: "القائمة", detailsVal: "التفاصيل", copiesOf: "نسخ الأسرة ٧",
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "شاهد شاشة قديمة", l1d: "أوقف «أعد الرسم بعد التغيير» واضغط «معبّأ +١» مرتين.",
    l2: "أعد الرسم ثم تراجع", l2d: "شغّل «أعد الرسم بعد التغيير»، واضغط «معبّأ +١» ثم «تراجع»، وتأكد أن الشاشة تطابق الحالة.",
    l3: "مصدر واحد للحقيقة", l3d: "مع «كل شاشة تحتفظ بنسخة»، افتح التفاصيل واحفظ ٤، وشاهد شارة القديم. ثم استخدم المستودع الواحد واحفظ ٤ و٥ و٢.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "أوقف «أعد الرسم بعد التغيير» واضغط «معبّأ +١» مرتين. تصبح الشفرة ١٣، لكن الشاشة تبقى عند ١١/١٣ معبّأ وتظهر شارة القديم.",
    h2: "شغّل «أعد الرسم بعد التغيير». «معبّأ +١» يرسم ١٢/١٣ معبّأ؛ والتراجع يعود إلى ١١/١٣ معبّأ. بعد كل حدث تطابق الشاشة الحالة.",
    h3: "اختر «كل شاشة تحتفظ بنسخة»، وافتح التفاصيل واضغط «احفظ ٤»: التفاصيل ٤ والقائمة تبقى ٣. «أعد تشغيل التطبيق» يعيد تحميل الاثنتين. ثم اختر «مستودع واحد» واضغط «احفظ ٤» و«احفظ ٥» و«احفظ ٢»: الشاشتان متطابقتان ونسخ الأسرة ٧ تساوي ١.",
    win: "الشاشة تتبع الحالة، من مكان واحد.",
    winBody: "غيّر الحالة حيث يراها الإطار، واجعل لكل نوع من البيانات مالكًا واحدًا. الشاشات لا تتحدث جنبًا إلى جنب.",
    try1: "في حالة «العدّاد»، أوقف «أعد الرسم بعد التغيير» واضغط «معبّأ +١» مرتين، وراقب «الشفرة» و«الشاشة» وشارة القديم.",
    try2: "شغّل «أعد الرسم بعد التغيير»، واضغط «معبّأ +١» ثم «تراجع»، وتأكد أن الشاشة تطابق الحالة بعد كل حدث.",
    try3: "اختر «كل شاشة تحتفظ بنسخة»، وافتح «التفاصيل» واضغط «احفظ ٤»، وراقب «القائمة» و«التفاصيل» وشارة القديم؛ ثم اضغط «أعد تشغيل التطبيق». الآن اختر «مستودع واحد»، واضغط «احفظ ٤» و«احفظ ٥» و«احفظ ٢»، وراقب الشاشتين و«نسخ الأسرة ٧».",
    takeaway: "المتغير الذي يتغيّر في صمت يترك شاشة قديمة. المستودع هو المصدر الواحد للحقيقة: الأحداث تصعد، والحالة تنزل، وكل شاشة تقرأ النسخة نفسها.",
  },
} satisfies Strings<Record<string, unknown>>;

export default function AppStateLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const ni = useMemo(() => numberFormat(lang), [lang]);
  const [tab, setTab] = useState<"counter" | "family">("counter");
  const [redraw, setRedraw] = useState(true);
  const [code, setCode] = useState(PACKED_START);
  const [screen, setScreen] = useState(PACKED_START);
  const [, setHist] = useState<number[]>([PACKED_START]);
  const [mode, setMode] = useState<Mode>("copies");
  const [view, setView] = useState<"list" | "details">("list");
  const [fam, setFam] = useState(startFamily());
  const [saved, setSaved] = useState<number[]>([]);
  const [openedDetails, setOpenedDetails] = useState(false);
  const [sawStale, setSawStale] = useState(false);
  const [sawUndo, setSawUndo] = useState(false);
  const [sawCopyStale, setSawCopyStale] = useState(false);
  const [sawRepo, setSawRepo] = useState(false);
  useEffect(() => { if (!redraw && isStale(code, screen) && code === GOAL) setSawStale(true); }, [redraw, code, screen]);
  useEffect(() => { if (redraw && !isStale(code, screen) && sawUndo) setSawUndo((u) => u); }, [redraw, code, screen, sawUndo]);
  useEffect(() => { if (mode === "copies" && openedDetails && familyStale(fam) && fam.details === 4) setSawCopyStale(true); }, [mode, openedDetails, fam]);
  useEffect(() => {
    if (mode === "repo" && copiesOf(mode) === 1 && !familyStale(fam) && saved.includes(4) && saved.includes(5) && saved.includes(2) && fam.details === 2) setSawRepo(true);
  }, [mode, fam, saved]);
  const ever = useEver({ l1: sawStale, l2: sawUndo && redraw && !isStale(code, screen), l3: sawCopyStale && sawRepo });
  const items = [["l1", s.l1, s.l1d, s.h1], ["l2", s.l2, s.l2d, s.h2], ["l3", s.l3, s.l3d, s.h3]] as const;
  const now = items.find(([id]) => !ever.has(id));
  const allDone = items.every(([id]) => ever.has(id));
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const plus = () => {
    const next = applyPacked(code);
    setCode(next);
    setHist((h) => (next === code ? h : [...h, next]));
    if (redraw) setScreen(next);
  };
  const undo = () => {
    setHist((h) => {
      if (h.length <= 1) return h;
      const next = h.slice(0, -1);
      const v = next[next.length - 1]!;
      setCode(v);
      if (redraw) { setScreen(v); setSawUndo(true); }
      return next;
    });
  };
  const save = (n: number) => {
    setFam((f) => saveFamily(f, mode, n));
    setSaved((xs) => [...xs, n]);
  };
  const reset = () => {
    setTab("counter"); setRedraw(true); setCode(PACKED_START); setScreen(PACKED_START); setHist([PACKED_START]);
    setMode("copies"); setView("list"); setFam(startFamily()); setSaved([]); setOpenedDetails(false);
    setSawStale(false); setSawUndo(false); setSawCopyStale(false); setSawRepo(false);
  };
  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.case} value={tab} options={[["counter", s.counter], ["family", s.family]]} onChange={setTab} />
      {tab === "counter" ? (
        <>
          <Segmented label={s.redraw} value={redraw ? "on" : "off"} options={[["on", s.on], ["off", s.off]]} onChange={(v) => setRedraw(v === "on")} />
          <div className="lb-row">
            <Button size="sm" onClick={plus}>{s.plus}</Button>
            <Button size="sm" variant="secondary" onClick={undo}>{s.undo}</Button>
          </div>
          <Stats items={[
            { label: s.code, value: screenLabel(code) },
            { label: s.screen, value: screenLabel(screen) },
          ]} />
          {isStale(code, screen) && <span className="ak-badge">{s.stale}</span>}
        </>
      ) : (
        <>
          <Segmented label={s.owner} value={mode} options={[["copies", s.copies], ["repo", s.repo]]} onChange={(v) => { setMode(v); setFam(startFamily()); setSaved([]); }} />
          <Segmented label={s.view} value={view} options={[["list", s.list], ["details", s.details]]} onChange={(v) => { setView(v); if (v === "details") setOpenedDetails(true); }} />
          <div className="lb-row">
            <Button size="sm" onClick={() => save(4)}>{s.save4}</Button>
            <Button size="sm" onClick={() => save(5)}>{s.save5}</Button>
            <Button size="sm" onClick={() => save(2)}>{s.save2}</Button>
            <Button size="sm" variant="secondary" onClick={() => setFam((f) => restartFamily(f))}>{s.restart}</Button>
          </div>
          <Stats items={[
            { label: s.listVal, value: ni.format(fam.list) },
            { label: s.detailsVal, value: ni.format(fam.details) },
            { label: s.copiesOf, value: ni.format(copiesOf(mode)) },
          ]} />
          {familyStale(fam) && <span className="ak-badge">{s.stale}</span>}
        </>
      )}
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(ni.format(ever.size), ni.format(items.length))} items={items.map(([id, name, desc]) => ({ id, name, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
