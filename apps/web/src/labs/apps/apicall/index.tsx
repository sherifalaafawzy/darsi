import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented, Stats } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../app-kit";
import type { LabProps } from "../../types";
import {
  DEFAULT_FLAGS, type Flags, type Network, isFixedMetro, isWhiteThenEmpty, outcome,
} from "./model";

const S = {
  en: {
    intro: "A request takes time, and a quiet failure looks like an empty list. Load today's deliveries on 3G and 2G, then see what a hidden retry does on the metro.",
    net: "Network", n3g: "3G", n2g: "2G", metro: "Metro (no signal)",
    hide: "Hide loading", empty: "Errors as an empty list", retry: "Silent retry",
    on: "On", off: "Off",
    load: "Load",
    state: "State", time: "Time",
    idle: "Idle", loading: "Loading", data: "Data", emptyList: "No deliveries",
    error: "No connection. Showing nothing new. Retry", white: "white",
    sec: (n: string) => `${n} s`,
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "A 3G load", l1d: "Choose 3G and press Load. The state strip should go from Loading to Data at 0.95 s.",
    l2: "A slower 2G load", l2d: "Choose 2G and press Load: Data at 2.62 s.",
    l3: "Don't hide a failure", l3d: "On Metro (no signal), turn Hide loading, Errors as an empty list and Silent retry on: 20 s of white, then No deliveries. Switch them off and Load again.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Choose 3G and press Load. Three round trips plus the server and the 12 KB download add up to 0.95 s, then the strip shows Data.",
    h2: "Choose 2G and press Load. The same work takes 2.62 s; the round trips are most of it.",
    h3: "On the metro, a 10 s timeout plus a silent retry is 20 s of white if loading is hidden, then Errors as an empty list paints No deliveries. Turn the three switches off: Loading at 0 s, and at 10 s No connection. Showing nothing new. Retry.",
    win: "The screen tells the truth about the request.",
    winBody: "An empty screen is not proof of no data. Show loading while you wait, and an error with a retry when the call fails.",
    try1: "Choose 3G and press Load, and watch the state strip go from Loading to Data at 0.95 s.",
    try2: "Choose 2G (2.62 s) and press Load.",
    try3: "Choose Metro (no signal) with Hide loading, Errors as an empty list and Silent retry on: 20 s of white, then No deliveries. Switch them off and press Load again.",
    takeaway: "Show the user what is really happening. Hide loading and treat an error as an empty list, and twenty seconds of white can look like there is nothing to deliver.",
  },
  ar: {
    intro: "الطلب يستغرق وقتًا، والفشل الصامت يبدو كقائمة فارغة. حمّل توصيلات اليوم على 3G و2G، ثم انظر ماذا تفعل إعادة المحاولة المخفية في المترو.",
    net: "الشبكة", n3g: "3G", n2g: "2G", metro: "المترو (لا إشارة)",
    hide: "أخفِ التحميل", empty: "الأخطاء كقائمة فارغة", retry: "إعادة محاولة صامتة",
    on: "تشغيل", off: "إيقاف",
    load: "حمّل",
    state: "الحالة", time: "الوقت",
    idle: "لم يُحمَّل بعد", loading: "تحميل", data: "بيانات", emptyList: "لا توجد توصيلات",
    error: "لا اتصال. لا جديد للعرض. أعد المحاولة", white: "أبيض",
    sec: (n: string) => `${n} ث`,
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "تحميل على 3G", l1d: "اختر 3G واضغط «حمّل». ينبغي أن تنتقل شريط الحالة من «تحميل» إلى «بيانات» عند ٠٫٩٥ ث.",
    l2: "تحميل أبطأ على 2G", l2d: "اختر 2G واضغط «حمّل»: البيانات عند ٢٫٦٢ ث.",
    l3: "لا تُخفِ الفشل", l3d: "على المترو، شغّل «أخفِ التحميل» و«الأخطاء كقائمة فارغة» و«إعادة محاولة صامتة»: ٢٠ ث من البياض ثم «لا توجد توصيلات». أوقفها وحمّل مجددًا.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "اختر 3G واضغط «حمّل». ثلاث دورات إضافة إلى الخادم وتنزيل ١٢ ك.بايت تصل إلى ٠٫٩٥ ث، ثم يظهر الشريط «بيانات».",
    h2: "اختر 2G واضغط «حمّل». العمل نفسه يستغرق ٢٫٦٢ ث؛ ومعظمه في الدورات.",
    h3: "في المترو، مهلة ١٠ ث مع إعادة محاولة صامتة تعني ٢٠ ث من البياض إذا أُخفي التحميل، ثم «الأخطاء كقائمة فارغة» ترسم «لا توجد توصيلات». أوقف المفاتيح الثلاثة: «تحميل» عند ٠ ث، وعند ١٠ ث «لا اتصال. لا جديد للعرض. أعد المحاولة».",
    win: "الشاشة تصدق عن الطلب.",
    winBody: "الشاشة الفارغة ليست دليلًا على عدم وجود بيانات. أظهر التحميل أثناء الانتظار، وخطأً مع إعادة المحاولة عندما يفشل الطلب.",
    try1: "اختر 3G واضغط «حمّل»، وشاهد شريط الحالة ينتقل من «تحميل» إلى «بيانات» عند ٠٫٩٥ ث.",
    try2: "اختر 2G (٢٫٦٢ ث) واضغط «حمّل» بعد ذلك.",
    try3: "اختر «المترو (لا إشارة)» مع تشغيل «أخفِ التحميل» و«الأخطاء كقائمة فارغة» و«إعادة محاولة صامتة»: ٢٠ ث من البياض، ثم «لا توجد توصيلات». أوقفها واضغط «حمّل» مجددًا.",
    takeaway: "أظهر للمستخدم ما يحدث فعلًا. إذا أخفيت التحميل وعاملت الخطأ كقائمة فارغة، فقد يبدو عشرون ثانية من البياض كأنه لا شيء للتوصيل.",
  },
} satisfies Strings<Record<string, unknown>>;

function fmtSec(s: number, nf: Intl.NumberFormat, n2: Intl.NumberFormat): string {
  return s % 1 === 0 ? nf.format(s) : n2.format(s);
}

export default function ApiCallLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const ni = useMemo(() => numberFormat(lang), [lang]);
  const n2 = useMemo(() => numberFormat(lang, 2), [lang]);
  const [net, setNet] = useState<Network>("3g");
  const [flags, setFlags] = useState<Flags>(DEFAULT_FLAGS);
  const [ran, setRan] = useState(false);
  const [saw3g, setSaw3g] = useState(false);
  const [saw2g, setSaw2g] = useState(false);
  const [sawBad, setSawBad] = useState(false);
  const [sawFixed, setSawFixed] = useState(false);
  const end = outcome(net, flags);
  const phase = ran ? end.phase : "idle";
  const label = phase === "loading" ? s.loading : phase === "data" ? s.data : phase === "empty" ? s.emptyList : phase === "error" ? s.error : phase === "white" ? s.white : s.idle;
  useEffect(() => {
    if (!ran) return;
    if (net === "3g" && end.phase === "data" && end.at === 0.95) setSaw3g(true);
    if (net === "2g" && end.phase === "data" && end.at === 2.62) setSaw2g(true);
    if (isWhiteThenEmpty(net, flags)) setSawBad(true);
    if (isFixedMetro(net, flags)) setSawFixed(true);
  }, [ran, net, flags, end]);
  const ever = useEver({ l1: saw3g, l2: saw2g, l3: sawBad && sawFixed });
  const items = [["l1", s.l1, s.l1d, s.h1], ["l2", s.l2, s.l2d, s.h2], ["l3", s.l3, s.l3d, s.h3]] as const;
  const now = items.find(([id]) => !ever.has(id));
  const allDone = items.every(([id]) => ever.has(id));
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const setFlag = (k: keyof Flags, v: boolean) => { setFlags((f) => ({ ...f, [k]: v })); setRan(false); };
  const reset = () => { setNet("3g"); setFlags(DEFAULT_FLAGS); setRan(false); setSaw3g(false); setSaw2g(false); setSawBad(false); setSawFixed(false); };
  const barClass = end.phase === "data" ? "is-data" : end.phase === "empty" ? "is-empty" : end.phase === "error" ? "is-error" : flags.hideLoading ? "is-white" : "is-load";
  const waitClass = flags.hideLoading && net === "metro" ? "is-white" : "is-load";
  const waitLabel = flags.hideLoading && net === "metro" ? s.white : s.loading;
  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.net} value={net} options={[["3g", s.n3g], ["2g", s.n2g], ["metro", s.metro]]} onChange={(v) => { setNet(v); setRan(false); }} />
      <div className="lb-row">
        <Segmented label={s.hide} value={flags.hideLoading ? "on" : "off"} options={[["on", s.on], ["off", s.off]]} onChange={(v) => setFlag("hideLoading", v === "on")} />
        <Segmented label={s.empty} value={flags.emptyOnError ? "on" : "off"} options={[["on", s.on], ["off", s.off]]} onChange={(v) => setFlag("emptyOnError", v === "on")} />
      </div>
      <Segmented label={s.retry} value={flags.silentRetry ? "on" : "off"} options={[["on", s.on], ["off", s.off]]} onChange={(v) => setFlag("silentRetry", v === "on")} />
      <div className="lb-row"><Button size="sm" icon="play" onClick={() => setRan(true)}>{s.load}</Button></div>
      <div className="ak-strip">
        <div className="ak-strip-bar" role="img" aria-label={s.state}>
          <span className={waitClass} style={{ flex: Math.max(end.at, 0.5) }}>{ran ? waitLabel : ""}</span>
          {ran && <span className={barClass} style={{ flex: 1 }}>{phase === "idle" ? "" : label}</span>}
        </div>
      </div>
      <Stats items={[
        { label: s.state, value: ran ? label : s.idle },
        { label: s.time, value: ran ? s.sec(fmtSec(end.at, ni, n2)) : s.sec(fmtSec(0, ni, n2)) },
      ]} />
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(ni.format(ever.size), ni.format(items.length))} items={items.map(([id, name, desc]) => ({ id, name, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
