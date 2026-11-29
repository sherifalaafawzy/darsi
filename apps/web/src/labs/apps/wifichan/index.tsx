import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Figure, Hint, Levels, numberFormat, useEver, Win } from "../../net-kit";
import type { LabProps } from "../../types";
import { CHANNELS, NEIGHBOURS, overlaps, quality, SIGNAL, speed, TOP, type Place, type Room, type Time } from "./model";

const S = {
  en: {
    intro: "In the living room the Wi-Fi is perfect; in the bedroom, two walls away, videos stall, worst at nine in the evening. Move the phone, scan the neighbours and move the router to find out what is in the way.",
    plan: "Plan of the flat in Giza: living room, kitchen and bedroom along a hallway, with the router and the phone.",
    case: "Case", giza: "Flat in Giza", phone: "Phone in", living: "Living room", kitchen: "Kitchen", bedroom: "Bedroom", router: "Router place", hallway: "Hallway",
    time: "Time", morning: "10 am", evening: "9 pm", channel: "Your channel", dbm: (n: string) => `${n} dBm`,
    band24: "2.4 GHz", band5: "5 GHz", strength: "Signal strength", good: "good", fair: "fair", weak: "weak", drops: "drops",
    walls: "Walls weaken the signal: closer to zero is stronger.", channels: "Channels", scan: "Scan", scanned: "Networks around you",
    others: (n: string) => `Neighbours on channel ${n}`, overlap: "Networks it overlaps", yours: "yours",
    speedNow: "About how fast your 2.4 GHz network is", mbps: (a: string, b: string) => `${a} of ${b} Mbps`, share: (n: string) => `${n}% of the air time`,
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Walls weaken Wi-Fi", l1d: "Move the phone from the living room to the bedroom and read both bands.",
    l2: "Scan the neighbours", l2d: "Press Scan and find the channel that overlaps the fewest networks.",
    l3: "Beat the evening rush", l3d: "Set the time to 9 pm and move your network from channel 6 to the quietest one.",
    l4: "Move the router", l4d: "Put the router in the hallway and read the bedroom again: good on a band.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Case: Flat in Giza, Router place: Living room, then Phone in: Bedroom.", h2: "Press Scan, then compare how many networks each channel overlaps.", h3: "Set Time to 9 pm, then choose channel 11 under Your channel.", h4: "Set Router place to Hallway and keep the phone in the bedroom.",
    win: "You can measure Wi-Fi and pick settings that make it work.", winBody: "Walls weaken the signal, the evening crowds your channel, and a quieter channel or a better place for the router fixes what bars alone cannot show.",
    try1: "Move the phone from the living room to the bedroom: −45 and −51 become −69 and −79, two brick walls in the way. Press Scan: your network is on channel 6, which overlaps four neighbours.",
    try2: "Set the time to 9 pm and compare channels 6 and 11: about 14 Mbps on 6 and about 36 on 11, because 11 overlaps only one neighbour.",
    try3: "Put the router in the hallway and read the bedroom again: −55 and −63, good on both bands. A better place can beat a stronger router.",
    takeaway: "Walls weaken the signal, and in the evening neighbours on the same or an overlapping channel take turns with you. Measure in dBm in each room, scan the channels, and then pick a quieter channel, another band or a better place for the router.",
  },
  ar: {
    intro: "في الصالة يعمل الواي فاي بامتياز، وفي غرفة النوم، خلف جدارين، تتوقف الفيديوهات، وأسوأ ما يكون عند التاسعة مساءً. حرّك الهاتف، وافحص الجيران، وحرّك الموجّه لتعرف ما الذي يعترض الطريق.",
    plan: "مخطط الشقة في الجيزة: الصالة والمطبخ وغرفة النوم على امتداد ممر، مع الموجّه والهاتف.",
    case: "الحالة", giza: "شقة في الجيزة", phone: "الهاتف في", living: "الصالة", kitchen: "المطبخ", bedroom: "غرفة النوم", router: "مكان الموجّه", hallway: "الممر",
    time: "الوقت", morning: "١٠ صباحًا", evening: "٩ مساءً", channel: "قناتك", dbm: (n: string) => `${n} ديسيبل ملّي واط`,
    band24: "٢٫٤ جيجاهرتز", band5: "٥ جيجاهرتز", strength: "قوة الإشارة", good: "جيدة", fair: "مقبولة", weak: "ضعيفة", drops: "تنقطع",
    walls: "تُضعف الجدران الإشارة: كلما اقترب الرقم من الصفر كانت أقوى.", channels: "القنوات", scan: "مسح", scanned: "الشبكات حولك",
    others: (n: string) => `جيران على القناة ${n}`, overlap: "الشبكات التي تتداخل معها", yours: "قناتك",
    speedNow: "السرعة التقريبية لشبكتك على ٢٫٤ جيجاهرتز", mbps: (a: string, b: string) => `${a} من ${b} ميغابت/ث`, share: (n: string) => `${n}٪ من زمن البث`,
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "الجدران تُضعف الواي فاي", l1d: "انقل الهاتف من الصالة إلى غرفة النوم واقرأ النطاقين.",
    l2: "افحص الجيران", l2d: "اضغط «مسح» واعثر على القناة التي تتداخل مع أقل عدد من الشبكات.",
    l3: "اهزم زحمة المساء", l3d: "اضبط الوقت على ٩ مساءً وانقل شبكتك من القناة ٦ إلى الأهدأ.",
    l4: "حرّك الموجّه", l4d: "ضع الموجّه في الممر واقرأ غرفة النوم من جديد: جيدة في نطاق.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "الحالة: شقة في الجيزة، مكان الموجّه: الصالة، ثم الهاتف في: غرفة النوم.", h2: "اضغط «مسح» ثم قارن عدد الشبكات التي تتداخل معها كل قناة.", h3: "اضبط الوقت على ٩ مساءً، ثم اختر القناة ١١ تحت «قناتك».", h4: "اضبط «مكان الموجّه» على الممر وأبقِ الهاتف في غرفة النوم.",
    win: "صرت تقيس الواي فاي وتختار الإعدادات التي تجعله يعمل.", winBody: "تُضعف الجدران الإشارة، ويزدحم المساء على قناتك، وتصلح قناة أهدأ أو مكان أفضل للموجّه ما لا تُظهره الأعمدة وحدها.",
    try1: "انقل الهاتف من الصالة إلى غرفة النوم: يتحول ‎−٤٥ و‎−٥١ إلى ‎−٦٩ و‎−٧٩ بسبب جدارين من الطوب. اضغط «مسح»: شبكتك على القناة ٦ التي تتداخل مع أربعة جيران.",
    try2: "اضبط الوقت على ٩ مساءً وقارن القناتين ٦ و١١: نحو ١٤ ميغابت/ث على ٦ ونحو ٣٦ على ١١، لأن ١١ تتداخل مع جار واحد فقط.",
    try3: "ضع الموجّه في الممر واقرأ غرفة النوم من جديد: ‎−٥٥ و‎−٦٣، جيدة في النطاقين. قد يتفوق المكان الأفضل على موجّه أقوى.",
    takeaway: "تُضعف الجدران الإشارة، وفي المساء يتناوب معك الجيران على القناة نفسها أو المتداخلة. قِس بالديسيبل ملّي واط في كل غرفة، وافحص القنوات، ثم اختر قناة أهدأ أو نطاقًا آخر أو مكانًا أفضل للموجّه.",
  },
} satisfies Strings<Record<string, unknown>>;

const POS: Record<Room, [number, number]> = { living: [50, 45], kitchen: [150, 45], bedroom: [250, 45] };

export default function Wifichan({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf = useMemo(() => numberFormat(lang), [lang]);
  const minus = (n: number) => `\u2212${nf.format(Math.abs(n))}`;
  const [room, setRoom] = useState<Room>("living");
  const [place, setPlace] = useState<Place>("living");
  const [time, setTime] = useState<Time>("morning");
  const [channel, setChannel] = useState(6);
  const [scanned, setScanned] = useState(false);
  const sig = SIGNAL[place][room];
  const sp = speed(channel, time);
  const ever = useEver({
    l1: place === "living" && room === "bedroom",
    l2: scanned,
    l3: time === "evening" && channel === 11,
    l4: place === "hallway" && room === "bedroom" && sig.some((d) => quality(d) === "good"),
  });
  const items = [["l1", s.l1, s.l1d, s.h1], ["l2", s.l2, s.l2d, s.h2], ["l3", s.l3, s.l3d, s.h3], ["l4", s.l4, s.l4d, s.h4]] as const;
  const now = items.find(([id]) => !ever.has(id));
  useEffect(() => { if (ever.size === items.length) onDone?.(); }, [ever.size, items.length, onDone]);
  const names: Record<Room, string> = { living: s.living, kitchen: s.kitchen, bedroom: s.bedroom };
  const q = { good: s.good, fair: s.fair, weak: s.weak, drops: s.drops };
  const routerAt: [number, number] = place === "living" ? [POS.living[0] - 22, 45] : [150, 112];
  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={() => { setRoom("living"); setPlace("living"); setTime("morning"); setChannel(6); setScanned(false); }}>
      <Segmented label={s.case} value={"giza"} options={[["giza", s.giza]]} onChange={() => undefined} />
      <Segmented label={s.phone} value={room} options={[["living", s.living], ["kitchen", s.kitchen], ["bedroom", s.bedroom]]} onChange={setRoom} />
      <Segmented label={s.router} value={place} options={[["living", s.living], ["hallway", s.hallway]]} onChange={setPlace} />
      <Figure label={s.plan} viewBox="0 0 300 140">
        {(["living", "kitchen", "bedroom"] as Room[]).map((r) => <g key={r}><rect x={POS[r][0] - 45} y="8" width="90" height="74" fill="none" stroke="var(--ink)" strokeWidth={r === "kitchen" ? 3 : 5} /><text x={POS[r][0]} y="22" textAnchor="middle">{names[r]}</text></g>)}
        <rect x="5" y="92" width="290" height="40" fill="none" stroke="var(--line-strong)" strokeWidth="2" /><text x="150" y="130" textAnchor="middle">{s.hallway}</text>
        <circle cx={routerAt[0]} cy={routerAt[1]} r="8" fill="var(--sunbird)" stroke="var(--ink)" strokeWidth="2" /><text x={routerAt[0]} y={routerAt[1] - 12} textAnchor="middle">{"Wi-Fi"}</text>
        <rect x={POS[room][0] + 10} y="50" width="14" height="22" rx="3" fill="var(--lb-tone, var(--kola))" stroke="var(--ink)" strokeWidth="2" />
      </Figure>
      <table className="nk-table"><thead><tr><th>{s.strength}</th><th>{s.band24}</th><th>{s.band5}</th></tr></thead><tbody>
        <tr><td>{names[room]}</td>{sig.map((d, i) => <td key={i} className="is-num">{s.dbm(minus(d))}: {q[quality(d)]}</td>)}</tr>
      </tbody></table>
      <p className="lb-note">{s.walls}</p>
      <div className="lb-panel">
        <strong>{s.channels}</strong>
        <div className="lb-row"><Button size="sm" onClick={() => { setScanned(true); }}>{s.scan}</Button></div>
        <Segmented label={s.channel} value={channel} options={CHANNELS.map((c) => [c, nf.format(c)] as const)} onChange={setChannel} />
        <Segmented label={s.time} value={time} options={[["morning", s.morning], ["evening", s.evening]]} onChange={setTime} />
        {scanned && (
          <table className="nk-table"><thead><tr><th>{s.scanned}</th><th>{s.overlap}</th></tr></thead><tbody>
            {CHANNELS.map((c) => <tr key={c} className={c === channel ? "is-on" : ""}><td>{s.others(nf.format(c))}: {nf.format(NEIGHBOURS.filter((n) => n === c).length)}{c === channel ? ` (${s.yours})` : ""}</td><td className="is-num">{nf.format(overlaps(c))}</td></tr>)}
          </tbody></table>
        )}
        <p aria-live="polite"><strong>{s.speedNow}:</strong> {s.mbps(nf.format(Math.round(sp)), nf.format(TOP))} ({s.share(nf.format(Math.round(100 * sp / TOP)))})</p>
      </div>
      {ever.size === items.length && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(nf.format(ever.size), nf.format(items.length))} items={items.map(([id, name, desc]) => ({ id, name, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
