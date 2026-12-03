import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented, Stats } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../app-kit";
import type { LabProps } from "../../types";
import {
  arrivesAt, batteryShare, dataKb, fmtTime, joules, meetsGoal, type Notices, type Phone, type Plan, wakeupsADay,
} from "./model";

const S = {
  en: {
    intro: "The club's delivery-day reminder should arrive near 8:00 without draining the battery. Try polling, push and a local reminder, then find a plan that still works on a phone in Doze.",
    case: "Delivery-day reminder", plan: "Plan",
    poll5: "Check every 5 min", push2: "Push when there's news", local8: "Local reminder at 8:00", priority755: "High-priority push at 7:55",
    phone: "Phone", awake: "Awake", dozing: "Dozing since 1:00",
    notices: "Notifications allowed", yes: "Yes", no: "No",
    run: "Run the day", runs: "Runs", wakeups: "Wake-ups a day", battery: "Battery a day", data: "Data a day", arrived: "Arrived",
    never: "never", notYet: "Press Run the day to see when it arrives.",
    pct: (n: string) => `${n}%`, kb: (n: string) => `${n} KB`,
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "See polling's cost", l1d: "Choose Check every 5 min and read the wake-ups, battery and data.",
    l2: "Doze and permission", l2d: "Run a local reminder on a dozing phone, then set Notifications allowed to No.",
    l3: "Arrive on time, cheaply", l3d: "Find a plan that arrives within 5 minutes of 8:00 on a dozing phone for under 0.1% of the battery.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Choose Check every 5 min. The system raises 5 minutes to 15, so you get 96 wake-ups and 1.04% of the battery.",
    h2: "Choose Local reminder at 8:00, set the phone to Dozing since 1:00, and press Run the day: it lands at 8:47. Then set Notifications allowed to No.",
    h3: "A high-priority push at 7:55 is delivered at once, even in Doze, and costs far less than 0.1% of the battery. Notifications must be allowed.",
    win: "The reminder arrived on time, cheaply.",
    winBody: "A high-priority push at 7:55 gets through Doze. Most of a wake-up's energy is the radio's tail, after the data has gone.",
    try1: "Choose Check every 5 min and read Runs, Wake-ups a day, Battery a day and Data a day: 96 wake-ups, 1.04% of the battery, 192 KB.",
    try2: "Choose Local reminder at 8:00, set Phone to Dozing since 1:00, and press Run the day: the reminder lands at 8:47. Set Notifications allowed to No and it never arrives.",
    try3: "Choose High-priority push at 7:55 on a dozing phone with notifications allowed: it arrives at 7:55, within five minutes of 8:00, for under 0.1% of the battery.",
    takeaway: "The system decides when background work runs. Polling pays for every wake-up, a local reminder may wait for Doze, and a high-priority push can arrive on time without draining the battery — if the user has allowed notifications.",
  },
  ar: {
    intro: "ينبغي أن يصل تذكير يوم التوصيل في النادي قرب الساعة ٨:٠٠ دون أن يفرغ البطارية. جرّب الفحص الدوري والإشعار الفوري والتذكير المحلي، ثم جد خطة تعمل على هاتف في وضع Doze.",
    case: "تذكير يوم التوصيل", plan: "الخطة",
    poll5: "افحص كل ٥ دقائق", push2: "إشعار فوري عند وجود جديد", local8: "تذكير محلي الساعة ٨:٠٠", priority755: "إشعار فوري عالي الأولوية الساعة ٧:٥٥",
    phone: "الهاتف", awake: "مستيقظ", dozing: "في وضع Doze منذ ١:٠٠",
    notices: "الإشعارات مسموحة", yes: "نعم", no: "لا",
    run: "شغّل اليوم", runs: "مرات التشغيل", wakeups: "مرات الإيقاظ في اليوم", battery: "البطارية في اليوم", data: "البيانات في اليوم", arrived: "وصل",
    never: "لا يصل", notYet: "اضغط «شغّل اليوم» لترى متى يصل.",
    pct: (n: string) => `${n}٪`, kb: (n: string) => `${n} ك.بايت`,
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "تكلفة الفحص الدوري", l1d: "اختر «افحص كل ٥ دقائق» واقرأ مرات الإيقاظ والبطارية والبيانات.",
    l2: "وضع Doze والإذن", l2d: "شغّل تذكيرًا محليًا على هاتف في وضع Doze، ثم اضبط «الإشعارات مسموحة» على «لا».",
    l3: "الوصول في الوقت بتكلفة قليلة", l3d: "جد خطة تصل خلال ٥ دقائق من الساعة ٨:٠٠ على هاتف في وضع Doze، بأقل من ٠٫١٪ من البطارية.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "اختر «افحص كل ٥ دقائق». يرفع النظام ٥ دقائق إلى ١٥، فتحصل على ٩٦ مرة إيقاظ و١٫٠٤٪ من البطارية.",
    h2: "اختر «تذكير محلي الساعة ٨:٠٠»، واضبط الهاتف على «في وضع Doze منذ ١:٠٠»، واضغط «شغّل اليوم»: يصل الساعة ٨:٤٧. ثم اضبط «الإشعارات مسموحة» على «لا».",
    h3: "إشعار فوري عالي الأولوية الساعة ٧:٥٥ يُسلَّم فورًا حتى في وضع Doze، وتكلفته أقل كثيرًا من ٠٫١٪ من البطارية. يجب أن تكون الإشعارات مسموحة.",
    win: "وصل التذكير في الوقت، بتكلفة قليلة.",
    winBody: "الإشعار الفوري عالي الأولوية الساعة ٧:٥٥ يخترق وضع Doze. معظم طاقة كل مرة إيقاظ تذهب في بقاء الراديو نشطًا بعد انتهاء البيانات.",
    try1: "اختر «افحص كل ٥ دقائق» واقرأ «مرات التشغيل» و«مرات الإيقاظ في اليوم» و«البطارية في اليوم» و«البيانات في اليوم»: ٩٦ مرة إيقاظ، و١٫٠٤٪ من البطارية، و١٩٢ ك.بايت.",
    try2: "اختر «تذكير محلي الساعة ٨:٠٠»، واضبط «الهاتف» على «في وضع Doze منذ ١:٠٠»، واضغط «شغّل اليوم»: يصل التذكير الساعة ٨:٤٧. اضبط «الإشعارات مسموحة» على «لا» فلا يصل أبدًا.",
    try3: "اختر «إشعار فوري عالي الأولوية الساعة ٧:٥٥» على هاتف في وضع Doze مع الإشعارات مسموحة: يصل الساعة ٧:٥٥، خلال خمس دقائق من الساعة ٨:٠٠، بأقل من ٠٫١٪ من البطارية.",
    takeaway: "النظام هو من يقرر متى يجري العمل في الخلفية. الفحص الدوري يدفع ثمن كل مرة إيقاظ، وقد ينتظر التذكير المحلي وضع Doze، أما الإشعار الفوري عالي الأولوية فيصل في الوقت دون إفراغ البطارية — إذا كان المستخدم قد سمح بالإشعارات.",
  },
} satisfies Strings<Record<string, unknown>>;

const pct = (share: number, nf: Intl.NumberFormat) => nf.format(Math.round(share * 10000) / 100);

export default function AppWork({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf = useMemo(() => numberFormat(lang, 2), [lang]);
  const ni = useMemo(() => numberFormat(lang), [lang]);
  const [plan, setPlan] = useState<Plan>("poll5");
  const [phone, setPhone] = useState<Phone>("awake");
  const [notices, setNotices] = useState<Notices>("yes");
  const [ran, setRan] = useState(false);
  const [sawPoll, setSawPoll] = useState(false);
  const [sawDoze, setSawDoze] = useState(false);
  const [sawNo, setSawNo] = useState(false);
  const [sawGoal, setSawGoal] = useState(false);
  const wakes = wakeupsADay(plan);
  const j = joules(wakes);
  const at = arrivesAt(plan, phone, notices);
  const goal = meetsGoal(plan, phone, notices);
  useEffect(() => { if (plan === "poll5") setSawPoll(true); }, [plan]);
  useEffect(() => {
    if (ran && plan === "local8" && phone === "dozing" && notices === "yes") setSawDoze(true);
    if (ran && plan === "local8" && phone === "dozing" && notices === "no") setSawNo(true);
    if (ran && goal) setSawGoal(true);
  }, [ran, plan, phone, notices, goal]);
  const ever = useEver({ l1: sawPoll, l2: sawDoze && sawNo, l3: sawGoal });
  const items = [["l1", s.l1, s.l1d, s.h1], ["l2", s.l2, s.l2d, s.h2], ["l3", s.l3, s.l3d, s.h3]] as const;
  const now = items.find(([id]) => !ever.has(id));
  const allDone = items.every(([id]) => ever.has(id));
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const reset = () => { setPlan("poll5"); setPhone("awake"); setNotices("yes"); setRan(false); setSawPoll(false); setSawDoze(false); setSawNo(false); setSawGoal(false); };
  const arrived = !ran ? s.notYet : fmtTime(at) === null ? s.never : fmtTime(at)!;
  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.plan} value={plan} options={[["poll5", s.poll5], ["push2", s.push2], ["local8", s.local8], ["priority755", s.priority755]]} onChange={(v) => { setPlan(v); setRan(false); }} />
      <div className="lb-row">
        <Segmented label={s.phone} value={phone} options={[["awake", s.awake], ["dozing", s.dozing]]} onChange={(v) => { setPhone(v); setRan(false); }} />
        <Segmented label={s.notices} value={notices} options={[["yes", s.yes], ["no", s.no]]} onChange={(v) => { setNotices(v); setRan(false); }} />
      </div>
      <div className="lb-row"><Button size="sm" icon="play" onClick={() => setRan(true)}>{s.run}</Button></div>
      <Stats items={[
        { label: s.runs, value: ni.format(wakes) },
        { label: s.wakeups, value: ni.format(wakes) },
        { label: s.battery, value: s.pct(pct(batteryShare(j), nf)) },
        { label: s.data, value: s.kb(ni.format(dataKb(wakes))) },
        { label: s.arrived, value: arrived },
      ]} />
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(ni.format(ever.size), ni.format(items.length))} items={items.map(([id, name, desc]) => ({ id, name, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
