import { useEffect, useMemo, useState } from "react";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../edge-kit";
import type { LabProps } from "../../types";
import {
  type CaseId, type Network, type Where,
  daysFromHours, factors, kb, levels, mb,
} from "./model";

const S = {
  en: {
    intro: "Where should the model run? Compare the cloud and the device on delay, data, battery, privacy and working offline, with the numbers from the lessons, and see which one keeps deciding when the network is down.",
    case: "Case", wake: "Listen for one word", hard: "Answer a hard question", reading: "Reading app (10 minutes)", motor: "Water motor",
    where: "Where it runs", cloud: "Cloud", device: "Device", chip: "Chip",
    network: "Network", n4g: "4G", n3g: "3G", n2g: "2G", nlora: "LoRa", none: "None",
    pupils: "Pupils", p1: "1", p40: "40",
    squeeze: "Squeeze the sound", squeezeOn: "On (10×)", squeezeOff: "Off",
    factors: "Five factors", delay: "Delay", data: "Data per day", battery: "Battery", leaves: "What leaves the phone", offline: "Works offline",
    knowledge: "What the model knows", big: "A model far too big for a phone: the cloud wins this row", small: "A tiny model is enough",
    never: "Never answers", yes: "Yes", no: "No",
    leavesSound: "The raw sound (or every reading)", leavesPictures: "The pictures", leavesResult: "Only a short result or a score", leavesNothing: "Almost nothing",
    hours: (n: string) => `${n} h`, days: (n: string) => `${n} days`, seconds: (n: string) => `${n} s`,
    mb: (n: string) => `${n} MB`, kb: (n: string) => `${n} KB`, bytes: (n: string) => `${n} bytes`,
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "A wake word", l1d: "Set Listen for one word, Cloud and 3G, then switch to Device and watch Works offline.",
    l2: "A class of readers", l2d: "Choose the reading app, compare 1 and 40 pupils, then try 2G and None.",
    l3: "A motor with no signal", l3d: "Choose Water motor with Cloud and 4G, then Chip and LoRa, then turn the network off.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Case: Listen for one word, Where it runs: Cloud, Network: 3G. Read Data per day and Delay, tick Squeeze the sound, then switch to Device.",
    h2: "Case: Reading app (10 minutes). Set Pupils to 1, then 40, and read Data per day. Set Network to 2G, then None, and watch Delay and Works offline.",
    h3: "Case: Water motor, Cloud and 4G, then Device (Chip) and LoRa. Read Data per day, Delay and Battery, then set Network to None.",
    win: "You have compared the cloud and the device with numbers.",
    winBody: "Small, fast, private jobs suit the device; a hard question still needs the cloud. When the network is down, only the device keeps deciding.",
    try1: "Choose Listen for one word, set Where it runs to Cloud and Network to 3G, and read Data per day and Delay. Tick Squeeze the sound, then switch to Device and watch Works offline. Then choose Answer a hard question and find the one row the cloud wins.",
    try2: "Choose Reading app (10 minutes). Set Pupils to 1 and compare Cloud with Device, then set Pupils to 40 and read Data per day. Set Network to 2G and read Delay, then None and read Works offline. Watch What leaves the phone.",
    try3: "Choose Water motor with Cloud and 4G, then switch to Chip and LoRa. Watch Data per day, Delay and Battery, then turn on Network down (None) and see which one keeps deciding.",
    takeaway: "Compare five factors with numbers: delay, data per day, battery, what leaves the device, and whether it works offline. The cloud wins when the model is too big for a chip. With no signal, only the device still answers.",
  },
  ar: {
    intro: "أين ينبغي أن يعمل النموذج؟ قارن السحابة والجهاز في التأخير والبيانات والبطارية والخصوصية والعمل دون اتصال، بأرقام الدروس، وشاهد أيّهما يواصل القرار عندما تنقطع الشبكة.",
    case: "الحالة", wake: "الاستماع لكلمة واحدة", hard: "الإجابة عن سؤال صعب", reading: "تطبيق القراءة (10 دقائق)", motor: "محرّك الماء",
    where: "أين يعمل", cloud: "السحابة", device: "الجهاز", chip: "الشريحة",
    network: "الشبكة", n4g: "4G", n3g: "3G", n2g: "2G", nlora: "LoRa", none: "لا شيء",
    pupils: "التلاميذ", p1: "1", p40: "40",
    squeeze: "ضغط الصوت", squeezeOn: "تشغيل (10×)", squeezeOff: "إيقاف",
    factors: "خمسة عوامل", delay: "التأخير", data: "البيانات في اليوم", battery: "البطارية", leaves: "ما يغادر الهاتف", offline: "يعمل دون اتصال",
    knowledge: "ما يعرفه النموذج", big: "نموذج أكبر بكثير من أن يتسع له هاتف: السحابة تربح هذا الصف", small: "نموذج صغير يكفي",
    never: "لا يجيب أبدًا", yes: "نعم", no: "لا",
    leavesSound: "الصوت الخام (أو كل قراءة)", leavesPictures: "الصور", leavesResult: "نتيجة قصيرة أو درجة فقط", leavesNothing: "لا شيء تقريبًا",
    hours: (n: string) => `${n} س`, days: (n: string) => `${n} أيام`, seconds: (n: string) => `${n} ث`,
    mb: (n: string) => `${n} MB`, kb: (n: string) => `${n} KB`, bytes: (n: string) => `${n} بايت`,
    levels: "المستويات", progress: (a: string, b: string) => `${a} من ${b} أُنجز`,
    l1: "كلمة إيقاظ", l1d: "اختر الاستماع لكلمة واحدة والسحابة و3G، ثم انتقل إلى الجهاز وراقب «يعمل دون اتصال».",
    l2: "فصل من القرّاء", l2d: "اختر تطبيق القراءة، قارن تلميذًا واحدًا و40، ثم جرّب 2G و«لا شيء».",
    l3: "محرّك بلا إشارة", l3d: "اختر محرّك الماء مع السحابة و4G، ثم الشريحة وLoRa، ثم اقطع الشبكة.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "الحالة: الاستماع لكلمة واحدة، أين يعمل: السحابة، الشبكة: 3G. اقرأ البيانات في اليوم والتأخير، شغّل ضغط الصوت، ثم انتقل إلى الجهاز.",
    h2: "الحالة: تطبيق القراءة (10 دقائق). ضع التلاميذ على 1 ثم 40، واقرأ البيانات في اليوم. ضع الشبكة على 2G ثم «لا شيء»، وراقب التأخير والعمل دون اتصال.",
    h3: "الحالة: محرّك الماء، السحابة و4G، ثم الجهاز (الشريحة) وLoRa. اقرأ البيانات في اليوم والتأخير والبطارية، ثم ضع الشبكة على «لا شيء».",
    win: "لقد قارنت السحابة والجهاز بالأرقام.",
    winBody: "المهام الصغيرة والسريعة والخاصة تناسب الجهاز؛ والسؤال الصعب ما زال يحتاج إلى السحابة. وعندما تنقطع الشبكة، الجهاز وحده يواصل القرار.",
    try1: "اختر الاستماع لكلمة واحدة، واضبط «أين يعمل» على السحابة والشبكة على 3G، واقرأ البيانات في اليوم والتأخير. شغّل ضغط الصوت، ثم انتقل إلى الجهاز وراقب «يعمل دون اتصال». ثم اختر الإجابة عن سؤال صعب وابحث عن الصف الوحيد الذي تربحه السحابة.",
    try2: "اختر تطبيق القراءة (10 دقائق). ضع التلاميذ على 1 وقارن السحابة بالجهاز، ثم ضع التلاميذ على 40 واقرأ البيانات في اليوم. ضع الشبكة على 2G واقرأ التأخير، ثم «لا شيء» واقرأ «يعمل دون اتصال». راقب ما يغادر الهاتف.",
    try3: "اختر محرّك الماء مع السحابة و4G، ثم انتقل إلى الشريحة وLoRa. راقب البيانات في اليوم والتأخير والبطارية، ثم اقطع الشبكة (لا شيء) وشاهد أيّهما يواصل القرار.",
    takeaway: "قارن خمسة عوامل بالأرقام: التأخير، والبيانات في اليوم، والبطارية، وما يغادر الجهاز، وهل يعمل دون اتصال. السحابة تربح عندما يكون النموذج أكبر من أن تتسع له شريحة. ومن دون إشارة، الجهاز وحده ما زال يجيب.",
  },
};

function formatData(s: { mb: (n: string) => string; kb: (n: string) => string; bytes: (n: string) => string }, bytes: number, nf0: Intl.NumberFormat, nf1: Intl.NumberFormat, nf2: Intl.NumberFormat): string {
  if (bytes >= 1_000_000) return s.mb((bytes / 1_000_000) % 1 === 0 ? nf0.format(bytes / 1_000_000) : bytes / 1_000_000 >= 100 ? nf1.format(mb(bytes, 1)) : nf2.format(mb(bytes, 2)));
  if (bytes >= 1_000) return s.kb(nf1.format(kb(bytes, 1)));
  return s.bytes(nf0.format(bytes));
}

export default function EdgeCloud({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf0 = useMemo(() => numberFormat(lang, 0), [lang]);
  const nf1 = useMemo(() => numberFormat(lang, 1), [lang]);
  const nf2 = useMemo(() => numberFormat(lang, 2), [lang]);
  const [caseId, setCaseId] = useState<CaseId>("wake");
  const [where, setWhere] = useState<Where>("cloud");
  const [network, setNetwork] = useState<Network>("3g");
  const [pupils, setPupils] = useState<1 | 40>(1);
  const [squeeze, setSqueeze] = useState(false);

  const nets: Network[] = caseId === "motor" ? ["4g", "2g", "lora", "none"] : ["4g", "3g", "2g", "none"];
  const net: Network = nets.includes(network) ? network : nets[0];
  const f = factors({ caseId, where, network: net, pupils, squeeze });

  const ever = useEver({
    seenWakeCloud3g: caseId === "wake" && where === "cloud" && net === "3g",
    seenWakeDeviceOffline: caseId === "wake" && where === "device",
    seenReading1: caseId === "reading" && pupils === 1,
    seenReading40: caseId === "reading" && pupils === 40,
    seenReading2g: caseId === "reading" && net === "2g",
    seenReadingNone: caseId === "reading" && net === "none",
    seenMotorCloud4g: caseId === "motor" && where === "cloud" && net === "4g",
    seenMotorChipLora: caseId === "motor" && where === "device",
    seenMotorDown: caseId === "motor" && net === "none",
  });
  const lv = levels({
    seenWakeCloud3g: ever.has("seenWakeCloud3g"),
    seenWakeDeviceOffline: ever.has("seenWakeDeviceOffline"),
    seenReading1: ever.has("seenReading1"),
    seenReading40: ever.has("seenReading40"),
    seenReading2g: ever.has("seenReading2g"),
    seenReadingNone: ever.has("seenReadingNone"),
    seenMotorCloud4g: ever.has("seenMotorCloud4g"),
    seenMotorChipLora: ever.has("seenMotorChipLora"),
    seenMotorDown: ever.has("seenMotorDown"),
  });
  const allDone = lv.l1 && lv.l2 && lv.l3;
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);

  const items = [
    ["l1", s.l1, s.l1d, s.h1, lv.l1],
    ["l2", s.l2, s.l2d, s.h2, lv.l2],
    ["l3", s.l3, s.l3d, s.h3, lv.l3],
  ] as const;
  const now = items.find((x) => !x[4]);

  const reset = () => {
    setCaseId("wake"); setWhere("cloud"); setNetwork("3g"); setPupils(1); setSqueeze(false);
  };

  const leave = f.leaves === "sound" ? s.leavesSound : f.leaves === "pictures" ? s.leavesPictures : f.leaves === "result" ? s.leavesResult : s.leavesNothing;
  const delay = f.delayS === null ? s.never : s.seconds(f.delayS >= 1 ? nf2.format(Math.round(f.delayS * 100) / 100) : nf2.format(f.delayS));
  let battery = "—";
  if (f.batteryHours != null) {
    battery = f.batteryHours >= 24 ? s.days(nf1.format(daysFromHours(f.batteryHours, 1))) : s.hours(nf1.format(Math.round(f.batteryHours * 10) / 10));
  }

  const onCase = (v: CaseId) => {
    setCaseId(v);
    if (v === "motor") { setNetwork(where === "device" ? "lora" : "4g"); }
    else if (network === "lora") setNetwork("3g");
  };

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.case} value={caseId} options={[["wake", s.wake], ["hard", s.hard], ["reading", s.reading], ["motor", s.motor]]} onChange={onCase} />
      <Segmented label={s.where} value={where} options={[["cloud", s.cloud], ["device", caseId === "motor" ? s.chip : s.device]]} onChange={setWhere} />
      <Segmented label={s.network} value={net} options={nets.map((n) => [n, n === "4g" ? s.n4g : n === "3g" ? s.n3g : n === "2g" ? s.n2g : n === "lora" ? s.nlora : s.none] as const)} onChange={setNetwork} />
      {caseId === "reading" && <Segmented label={s.pupils} value={String(pupils)} options={[["1", s.p1], ["40", s.p40]]} onChange={(v) => setPupils(v === "40" ? 40 : 1)} />}
      {(caseId === "wake" || caseId === "reading") && <Segmented label={s.squeeze} value={squeeze ? "on" : "off"} options={[["off", s.squeezeOff], ["on", s.squeezeOn]]} onChange={(v) => setSqueeze(v === "on")} />}
      <div className="lb-panel" aria-live="polite">
        <strong>{s.factors}</strong>
        <table className="ek-table"><tbody>
          <tr><th>{s.delay}</th><td className="is-num"><bdi>{delay}</bdi></td></tr>
          <tr><th>{s.data}</th><td className="is-num"><bdi>{formatData(s, f.dataBytes, nf0, nf1, nf2)}</bdi></td></tr>
          <tr><th>{s.battery}</th><td className="is-num"><bdi>{battery}</bdi></td></tr>
          <tr><th>{s.leaves}</th><td>{leave}</td></tr>
          <tr><th>{s.offline}</th><td>{f.worksOffline ? s.yes : s.no}</td></tr>
          {caseId === "hard" && <tr><th>{s.knowledge}</th><td>{s.big}</td></tr>}
        </tbody></table>
      </div>
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(nf0.format([lv.l1, lv.l2, lv.l3].filter(Boolean).length), nf0.format(3))} items={items.map(([id, name, desc,, done]) => ({ id, name, desc, done }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
