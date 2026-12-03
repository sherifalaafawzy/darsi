import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented, Stats } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../app-kit";
import type { LabProps } from "../../types";
import { FIELDS, SENT, after, type Event, type Kept, type Store } from "./model";

const S = {
  en: {
    intro: "Six fields are typed, and 42 families are already on the phone. Put the draft in Memory or in Saved state, then see what a phone call, a swipe, a restart and a new phone keep.",
    store: "Typed fields", memory: "Memory", saved: "Saved state",
    backup: "Auto Backup", on: "On", off: "Off",
    call: "Phone call: system closes the app", back: "Return",
    recents: "Swipe away from Recents", restart: "Restart phone", fresh: "New phone",
    fields: "Typed fields", sent: "Families on the phone", server: "Server copy",
    ofN: (a: string, b: string) => `${a} of ${b}`,
    yes: "yes", no: "no", away: "The app was closed. Press Return to come back.",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Memory does not survive", l1d: "Set Typed fields to Memory, press Phone call: system closes the app, then Return: 0 of 6.",
    l2: "Saved state does", l2d: "Set it to Saved state and repeat: 6 of 6.",
    l3: "What each event keeps", l3d: "Press Swipe away from Recents, Restart phone and New phone, with Auto Backup off and on.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Set Typed fields to Memory and press Phone call: system closes the app, then Return. The six fields were only in memory, so 0 of 6 come back. The 42 families stay in the database.",
    h2: "Set Typed fields to Saved state and repeat the phone call. Saved state is a small note the system keeps, so 6 of 6 come back.",
    h3: "Swiping away from Recents and Restart phone drop the draft but keep the 42 families. On a New phone, Auto Backup off leaves only the server's copy; Auto Backup on restores the 42 families.",
    win: "Each piece of data lives where it can survive.",
    winBody: "Memory does not survive process death. Saved state survives a kill, not a swipe. The local database survives a restart; only the server, or Auto Backup, reaches a new phone.",
    try1: "Set Typed fields to Memory, press Phone call: system closes the app, then Return: 0 of 6.",
    try2: "Set it to Saved state and repeat: 6 of 6.",
    try3: "Press Swipe away from Recents, Restart phone and New phone, with Auto Backup off and on, and watch what each one keeps.",
    takeaway: "Keep each piece of data where it survives what it must. A draft in memory vanishes when the system closes the app; a database on the phone still needs a server, or Auto Backup, on a new phone.",
  },
  ar: {
    intro: "ستة حقول مكتوبة، و٤٢ أسرة أصبحت على الهاتف. ضع المسودة في الذاكرة أو في الحالة المحفوظة، ثم انظر ما الذي يبقيه اتصال هاتفي، أو إبعاد من الأخير، أو إعادة تشغيل، أو هاتف جديد.",
    store: "الحقول المكتوبة", memory: "الذاكرة", saved: "الحالة المحفوظة",
    backup: "النسخ الاحتياطي التلقائي", on: "تشغيل", off: "إيقاف",
    call: "اتصال هاتفي: النظام يغلق التطبيق", back: "عودة",
    recents: "أبعد من الأخير", restart: "أعد تشغيل الهاتف", fresh: "هاتف جديد",
    fields: "الحقول المكتوبة", sent: "الأسر على الهاتف", server: "نسخة الخادم",
    ofN: (a: string, b: string) => `${a} من ${b}`,
    yes: "نعم", no: "لا", away: "أُغلق التطبيق. اضغط «عودة» للرجوع.",
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "الذاكرة لا تبقى", l1d: "اضبط الحقول المكتوبة على «الذاكرة»، واضغط «اتصال هاتفي: النظام يغلق التطبيق» ثم «عودة»: ٠ من ٦.",
    l2: "الحالة المحفوظة تبقى", l2d: "اضبطها على «الحالة المحفوظة» وكرر: ٦ من ٦.",
    l3: "ما الذي يبقيه كل حدث", l3d: "اضغط «أبعد من الأخير» و«أعد تشغيل الهاتف» و«هاتف جديد»، مع النسخ الاحتياطي التلقائي إيقافًا وتشغيلًا.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "اضبط الحقول المكتوبة على «الذاكرة» واضغط «اتصال هاتفي: النظام يغلق التطبيق» ثم «عودة». كانت الحقول الستة في الذاكرة فقط، فيعود ٠ من ٦. وتبقى الأسر الـ ٤٢ في قاعدة البيانات.",
    h2: "اضبط الحقول المكتوبة على «الحالة المحفوظة» وكرر الاتصال. الحالة المحفوظة ملاحظة صغيرة يبقيها النظام، فيعود ٦ من ٦.",
    h3: "الإبعاد من الأخير وإعادة تشغيل الهاتف يُسقطان المسودة ويبقيان الأسر الـ ٤٢. على هاتف جديد، إيقاف النسخ الاحتياطي يترك نسخة الخادم فقط؛ وتشغيله يستعيد الأسر الـ ٤٢.",
    win: "كل قطعة بيانات تعيش حيث تستطيع البقاء.",
    winBody: "الذاكرة لا تبقى بعد إغلاق العملية. الحالة المحفوظة تبقى بعد القتل، لا بعد الإبعاد. قاعدة البيانات المحلية تبقى بعد إعادة التشغيل؛ أما الهاتف الجديد فيحتاج الخادم أو النسخ الاحتياطي التلقائي.",
    try1: "اضبط «الحقول المكتوبة» على «الذاكرة»، واضغط «اتصال هاتفي: النظام يغلق التطبيق» ثم «عودة»: ٠ من ٦.",
    try2: "اضبطها على «الحالة المحفوظة» وكرر: ٦ من ٦.",
    try3: "اضغط «أبعد من الأخير» و«أعد تشغيل الهاتف» و«هاتف جديد»، مع «النسخ الاحتياطي التلقائي» إيقافًا وتشغيلًا، وراقب ما الذي يبقيه كل واحد.",
    takeaway: "ضع كل قطعة بيانات حيث تبقى بعد ما يجب أن تتحمله. المسودة في الذاكرة تختفي عندما يغلق النظام التطبيق؛ وقاعدة البيانات على الهاتف ما زالت تحتاج خادمًا، أو نسخًا احتياطيًا تلقائيًا، على هاتف جديد.",
  },
} satisfies Strings<Record<string, unknown>>;

export default function LifecycleLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const ni = useMemo(() => numberFormat(lang), [lang]);
  const [store, setStore] = useState<Store>("memory");
  const [backup, setBackup] = useState(false);
  const [away, setAway] = useState(false);
  const [pending, setPending] = useState<Event | null>(null);
  const [kept, setKept] = useState<Kept | null>(null);
  const [sawMem, setSawMem] = useState(false);
  const [sawSaved, setSawSaved] = useState(false);
  const [sawRecents, setSawRecents] = useState(false);
  const [sawRestart, setSawRestart] = useState(false);
  const [sawNewOff, setSawNewOff] = useState(false);
  const [sawNewOn, setSawNewOn] = useState(false);
  const show = (event: Event, result: Kept) => {
    setKept(result);
    if (store === "memory" && event === "call" && result.fields === 0) setSawMem(true);
    if (store === "saved" && event === "call" && result.fields === 6) setSawSaved(true);
    if (event === "recents") setSawRecents(true);
    if (event === "restart") setSawRestart(true);
    if (event === "newphone" && !backup && result.sent === 0) setSawNewOff(true);
    if (event === "newphone" && backup && result.sent === SENT) setSawNewOn(true);
  };
  const startCall = () => { setAway(true); setPending("call"); setKept(null); };
  const comeBack = () => {
    if (!pending) return;
    show(pending, after(store, pending, backup));
    setAway(false);
    setPending(null);
  };
  const run = (event: Event) => {
    setAway(false);
    setPending(null);
    show(event, after(store, event, backup));
  };
  const ever = useEver({ l1: sawMem, l2: sawSaved, l3: sawRecents && sawRestart && sawNewOff && sawNewOn });
  const items = [["l1", s.l1, s.l1d, s.h1], ["l2", s.l2, s.l2d, s.h2], ["l3", s.l3, s.l3d, s.h3]] as const;
  const now = items.find(([id]) => !ever.has(id));
  const allDone = items.every(([id]) => ever.has(id));
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const reset = () => {
    setStore("memory"); setBackup(false); setAway(false); setPending(null); setKept(null);
    setSawMem(false); setSawSaved(false); setSawRecents(false); setSawRestart(false); setSawNewOff(false); setSawNewOn(false);
  };
  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.store} value={store} options={[["memory", s.memory], ["saved", s.saved]]} onChange={(v) => { setStore(v); setKept(null); setAway(false); setPending(null); }} />
      <Segmented label={s.backup} value={backup ? "on" : "off"} options={[["on", s.on], ["off", s.off]]} onChange={(v) => { setBackup(v === "on"); setKept(null); }} />
      <div className="lb-row">
        <Button size="sm" onClick={startCall}>{s.call}</Button>
        <Button size="sm" variant="secondary" onClick={comeBack} disabled={!away}>{s.back}</Button>
      </div>
      <div className="lb-row">
        <Button size="sm" variant="secondary" onClick={() => run("recents")}>{s.recents}</Button>
        <Button size="sm" variant="secondary" onClick={() => run("restart")}>{s.restart}</Button>
        <Button size="sm" variant="secondary" onClick={() => run("newphone")}>{s.fresh}</Button>
      </div>
      {away && <p className="lb-note">{s.away}</p>}
      <Stats items={[
        { label: s.fields, value: kept ? s.ofN(ni.format(kept.fields), ni.format(FIELDS)) : "—" },
        { label: s.sent, value: kept ? ni.format(kept.sent) : "—" },
        { label: s.server, value: kept ? (kept.onServer ? s.yes : s.no) : "—" },
      ]} />
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(ni.format(ever.size), ni.format(items.length))} items={items.map(([id, name, desc]) => ({ id, name, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
