import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented, Stats } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../app-kit";
import type { LabProps } from "../../types";
import {
  addFamily, goOffline, goOnline, isBoxesConflict, isLessonOutbox, isLostUpdate, isMerged,
  nourBoxes, nourPhone, outboxCount, setBoxes, start, type Snapshot, type Strategy,
} from "./model";

const S = {
  en: {
    intro: "Queue deliveries while the phone is offline, then sync. Last write wins can lose Nour's phone update; versions and a field merge can keep both changes — or ask you to choose.",
    link: "Connection", offline: "Go offline", online: "Go online", reset: "Reset",
    f7: "Family 7: 5 boxes", f12: "Family 12: 4 boxes", add: "Add family 20",
    nourPhone: "Nour: family 7 phone → B", nourBoxes: "Nour: family 7 boxes → 4",
    strategy: "When both wrote", lww: "Last write wins (whole record)", merge: "Versions + merge fields",
    outbox: "Outbox", f7state: "Family 7", f12state: "Family 12", f20state: "Family 20",
    boxesPhone: (b: string, p: string, v: string) => `boxes ${b}, phone ${p}, v${v}`,
    none: "—", lost: "Lost update: Nour's phone change was overwritten.",
    conflict: (yours: string, theirs: string) => `Conflict: you wrote ${yours} boxes, Nour wrote ${theirs}. Keep one.`,
    keepYours: (n: string) => `Keep ${n}`, keepTheirs: (n: string) => `Keep ${n}`,
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Fill the outbox", l1d: "Press Go offline, then Family 7: 5 boxes, Family 12: 4 boxes and Add family 20, and watch Outbox: 3.",
    l2: "Last write wins", l2d: "Press Nour: family 7 phone → B, choose Last write wins (whole record) and press Go online: watch the lost-update flag.",
    l3: "Merge, then a real conflict", l3d: "Press Reset, choose Versions + merge fields and sync again; then add Nour: family 7 boxes → 4 and watch for the conflict card.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Press Go offline, then Family 7: 5 boxes, Family 12: 4 boxes and Add family 20. The outbox holds 3 changes the server has not seen.",
    h2: "Press Nour: family 7 phone → B — the server is now version 5 {boxes 3, phone B}. Last write wins writes your whole record {boxes 5, phone A}, so Nour's phone change is lost.",
    h3: "Reset, choose Versions + merge fields, repeat the three changes and Nour's phone update, then Go online: family 7 becomes {boxes 5, phone B} at version 6. Then go offline, keep your 5 boxes, add Nour: family 7 boxes → 4, and sync: both changed boxes, so a conflict card asks you to keep 5 or 4.",
    win: "The outbox synced, and a real conflict was caught.",
    winBody: "Last write wins can drop a field nobody meant to overwrite. Versions plus a field merge keep changes that do not clash, and ask a person when they do.",
    try1: "Press Go offline, then Family 7: 5 boxes, Family 12: 4 boxes and Add family 20, and watch Outbox: 3.",
    try2: "Press Nour: family 7 phone → B, choose Last write wins (whole record) and press Go online: watch the lost-update flag.",
    try3: "Press Reset, choose Versions + merge fields and sync again; then add Nour: family 7 boxes → 4 and watch for the conflict card.",
    takeaway: "Queue offline changes in an outbox and send them with the version they were made on. Merge fields that only one person changed, and ask when both changed the same field.",
  },
  ar: {
    intro: "ضع التوصيلات في قائمة الانتظار عندما يكون الهاتف دون اتصال، ثم زامن. «آخر كتابة تنتصر» قد تفقد تحديث هاتف نور؛ والإصدارات ودمج الحقول يمكن أن يُبقيا التغييرين — أو يطلبا منك الاختيار.",
    link: "الاتصال", offline: "انتقل إلى دون اتصال", online: "انتقل إلى متصل", reset: "إعادة ضبط",
    f7: "الأسرة ٧: ٥ صناديق", f12: "الأسرة ١٢: ٤ صناديق", add: "أضف الأسرة ٢٠",
    nourPhone: "نور: هاتف الأسرة ٧ ← B", nourBoxes: "نور: صناديق الأسرة ٧ ← ٤",
    strategy: "عندما كتب الاثنان", lww: "آخر كتابة تنتصر (السجل كاملًا)", merge: "إصدارات + دمج الحقول",
    outbox: "صندوق الإرسال", f7state: "الأسرة ٧", f12state: "الأسرة ١٢", f20state: "الأسرة ٢٠",
    boxesPhone: (b: string, p: string, v: string) => `صناديق ${b}، هاتف ${p}، إ${v}`,
    none: "—", lost: "تحديث مفقود: تم تجاوز تغيير هاتف نور.",
    conflict: (yours: string, theirs: string) => `تعارض: كتبت ${yours} صناديق، وكتبت نور ${theirs}. أبقِ واحدة.`,
    keepYours: (n: string) => `أبقِ ${n}`, keepTheirs: (n: string) => `أبقِ ${n}`,
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "املأ صندوق الإرسال", l1d: "اضغط «انتقل إلى دون اتصال»، ثم «الأسرة ٧: ٥ صناديق» و«الأسرة ١٢: ٤ صناديق» و«أضف الأسرة ٢٠»، وشاهد «صندوق الإرسال: ٣».",
    l2: "آخر كتابة تنتصر", l2d: "اضغط «نور: هاتف الأسرة ٧ ← B»، واختر «آخر كتابة تنتصر (السجل كاملًا)» واضغط «انتقل إلى متصل»: راقب علامة التحديث المفقود.",
    l3: "ادمج، ثم تعارض حقيقي", l3d: "اضغط «إعادة ضبط»، واختر «إصدارات + دمج الحقول» وزامن مجددًا؛ ثم أضف «نور: صناديق الأسرة ٧ ← ٤» وشاهد بطاقة التعارض.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "اضغط «انتقل إلى دون اتصال»، ثم «الأسرة ٧: ٥ صناديق» و«الأسرة ١٢: ٤ صناديق» و«أضف الأسرة ٢٠». صندوق الإرسال يحمل ٣ تغييرات لم يرها الخادم.",
    h2: "اضغط «نور: هاتف الأسرة ٧ ← B» — الخادم الآن الإصدار ٥ {صناديق ٣، هاتف B}. «آخر كتابة تنتصر» تكتب سجلك كاملًا {صناديق ٥، هاتف A}، فيُفقد تغيير هاتف نور.",
    h3: "أعد الضبط، واختر «إصدارات + دمج الحقول»، وكرر التغييرات الثلاثة وتحديث هاتف نور، ثم انتقل إلى متصل: تصبح الأسرة ٧ {صناديق ٥، هاتف B} بالإصدار ٦. ثم انتقل إلى دون اتصال، وأبقِ صناديقك ٥، وأضف «نور: صناديق الأسرة ٧ ← ٤»، وزامن: كلاكما غيّر الصناديق، فبطاقة التعارض تطلب الإبقاء على ٥ أو ٤.",
    win: "تمت مزامنة صندوق الإرسال، والتُقط تعارض حقيقي.",
    winBody: "«آخر كتابة تنتصر» قد تسقط حقلًا لم يقصد أحد تجاوزه. الإصدارات مع دمج الحقول تُبقي التغييرات التي لا تتعارض، وتسأل شخصًا عندما تتعارض.",
    try1: "اضغط «انتقل إلى دون اتصال»، ثم «الأسرة ٧: ٥ صناديق» و«الأسرة ١٢: ٤ صناديق» و«أضف الأسرة ٢٠»، وشاهد «صندوق الإرسال: ٣».",
    try2: "اضغط «نور: هاتف الأسرة ٧ ← B»، واختر «آخر كتابة تنتصر (السجل كاملًا)» واضغط «انتقل إلى متصل»: راقب علامة التحديث المفقود.",
    try3: "اضغط «إعادة ضبط»، واختر «إصدارات + دمج الحقول» وزامن مجددًا؛ ثم أضف «نور: صناديق الأسرة ٧ ← ٤» وشاهد بطاقة التعارض.",
    takeaway: "ضع التغييرات دون اتصال في صندوق إرسال وأرسلها مع الإصدار الذي أُجريت عليه. ادمج الحقول التي غيّرها شخص واحد، واسأل عندما غيّر الاثنان الحقل نفسه.",
  },
} satisfies Strings<Record<string, unknown>>;

function rec(s: Snapshot, id: number, fmt: (b: string, p: string, v: string) => string, none: string, ni: Intl.NumberFormat): string {
  const f = s.local[id] ?? s.server[id];
  if (!f) return none;
  return fmt(ni.format(f.boxes), f.phone ?? none, ni.format(f.version));
}

export default function OfflineLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const ni = useMemo(() => numberFormat(lang), [lang]);
  const [snap, setSnap] = useState(start());
  const [strategy, setStrategy] = useState<Strategy>("lww");
  const [sawOut, setSawOut] = useState(false);
  const [sawLost, setSawLost] = useState(false);
  const [sawMerge, setSawMerge] = useState(false);
  const [sawConflict, setSawConflict] = useState(false);
  useEffect(() => { if (isLessonOutbox(snap)) setSawOut(true); }, [snap]);
  useEffect(() => { if (isLostUpdate(snap)) setSawLost(true); }, [snap]);
  useEffect(() => { if (isMerged(snap)) setSawMerge(true); }, [snap]);
  useEffect(() => { if (isBoxesConflict(snap)) setSawConflict(true); }, [snap]);
  const ever = useEver({ l1: sawOut, l2: sawLost, l3: sawMerge && sawConflict });
  const items = [["l1", s.l1, s.l1d, s.h1], ["l2", s.l2, s.l2d, s.h2], ["l3", s.l3, s.l3d, s.h3]] as const;
  const now = items.find(([id]) => !ever.has(id));
  const allDone = items.every(([id]) => ever.has(id));
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const resetPlay = () => setSnap(start());
  const reset = () => { setSnap(start()); setStrategy("lww"); setSawOut(false); setSawLost(false); setSawMerge(false); setSawConflict(false); };
  const resolve = (boxes: number) => {
    setSnap((x) => {
      if (!x.conflict) return x;
      const id = x.conflict.id;
      const remote = x.server[id];
      if (!remote) return { ...x, conflict: null, outbox: [] };
      const next = { ...remote, boxes, version: remote.version + 1 };
      return { ...x, server: { ...x.server, [id]: next }, local: { ...x.local, [id]: next }, conflict: null, outbox: [] };
    });
  };
  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <div className="lb-row">
        <Button size="sm" onClick={() => setSnap((x) => goOffline(x))} disabled={!snap.online}>{s.offline}</Button>
        <Button size="sm" onClick={() => setSnap((x) => goOnline(x, strategy))} disabled={snap.online}>{s.online}</Button>
        <Button size="sm" variant="ghost" onClick={resetPlay}>{s.reset}</Button>
      </div>
      <div className="lb-row">
        <Button size="sm" variant="secondary" onClick={() => setSnap((x) => setBoxes(x, 7, 5))} disabled={snap.online}>{s.f7}</Button>
        <Button size="sm" variant="secondary" onClick={() => setSnap((x) => setBoxes(x, 12, 4))} disabled={snap.online}>{s.f12}</Button>
        <Button size="sm" variant="secondary" onClick={() => setSnap((x) => addFamily(x, 20))} disabled={snap.online}>{s.add}</Button>
      </div>
      <div className="lb-row">
        <Button size="sm" variant="secondary" onClick={() => setSnap((x) => nourPhone(x))}>{s.nourPhone}</Button>
        <Button size="sm" variant="secondary" onClick={() => setSnap((x) => nourBoxes(x, 7, 4))}>{s.nourBoxes}</Button>
      </div>
      <Segmented label={s.strategy} value={strategy} options={[["lww", s.lww], ["merge", s.merge]]} onChange={setStrategy} />
      <Stats items={[
        { label: s.outbox, value: ni.format(outboxCount(snap)) },
        { label: s.f7state, value: rec(snap, 7, s.boxesPhone, s.none, ni) },
        { label: s.f12state, value: rec(snap, 12, s.boxesPhone, s.none, ni) },
        { label: s.f20state, value: rec(snap, 20, s.boxesPhone, s.none, ni) },
      ]} />
      {snap.lostUpdate && <p className="ak-flag">{s.lost}</p>}
      {snap.conflict && (
        <div className="ak-flag">
          <p>{s.conflict(ni.format(snap.conflict.yours), ni.format(snap.conflict.theirs))}</p>
          <div className="lb-row">
            <Button size="sm" onClick={() => resolve(snap.conflict!.yours)}>{s.keepYours(ni.format(snap.conflict.yours))}</Button>
            <Button size="sm" variant="secondary" onClick={() => resolve(snap.conflict!.theirs)}>{s.keepTheirs(ni.format(snap.conflict.theirs))}</Button>
          </div>
        </div>
      )}
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(ni.format(ever.size), ni.format(items.length))} items={items.map(([id, name, desc]) => ({ id, name, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
