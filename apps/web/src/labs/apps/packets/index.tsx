import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented, Stats } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Figure, Hint, Levels, numberFormat, useEver, Win } from "../../net-kit";
import type { LabProps } from "../../types";
import { ask, bestRoute, CASES, complete, hops, LINKS, linkId, missing, send, shuffled, start, type NodeId } from "./model";

const S = {
  en: {
    intro: "Your voice note to Mariam in Jeddah is cut into numbered packets. Send the first part, cut a cable, send the rest, and watch the receiver put the pieces back in order.",
    figure: "Map of the routes from Cairo to Jeddah. The short way goes Cairo, Suez, Jeddah. The long way goes Cairo, Alexandria, a hub in Europe, Riyadh, Jeddah. Cut links are dashed.",
    case: "Case", voice: "Voice note to Jeddah", photo: "Photo, 5 packets",
    send: "Send", rest: "Send the rest", ask: "Ask again", cut: "Cut a link", mend: "Mend all links", pick: "Which link breaks?",
    cairo: "Cairo", suez: "Suez", jeddah: "Jeddah", alex: "Alexandria", hub: "Hub in Europe", riyadh: "Riyadh",
    route: "Route", hopsN: "Hops", none: "none", arrived: "Arrived, in the order they came", missing: "Missing", receiver: "Receiver",
    idle: "Nothing sent yet.", noRoute: "No route: nothing gets through. Mend a link.",
    inOrder: (a: string, b: string) => `In order: ${a} of ${b}`,
    waiting: (a: string, b: string) => `Waiting: ${a} of ${b} packets so far`,
    late: "Out of order: the receiver sorts them by number.",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Send it", l1d: "Press Send: the first eight packets cross in two hops.",
    l2: "Cut the sea link", l2d: "Cut the Suez–Jeddah link, then send the rest the long way round.",
    l3: "Get it all back", l3d: "Press Ask again until the receiver says it is in order.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Press Send once. Packets 1 to 8 go first.", h2: "Press Cut a link, choose Suez to Jeddah, then press Send the rest.", h3: "The receiver knows which number is missing. Press Ask again: only that packet is sent once more.",
    win: "Every packet is here, in order.", winBody: "Only the lost packet was sent again. The numbers told the receiver exactly what was missing.",
    try1: "Press Send, then Send the rest without cutting anything: all twenty packets arrive in order, two hops each.",
    try2: "Cut the Suez–Jeddah link before Send the rest: the long way takes four hops, 10 arrives before 9 and 15 never comes.",
    try3: "Press Ask again: only packet 15 is sent once more, and the receiver can play the note. Then cut both ways and see what happens.",
    takeaway: "A message crosses the internet as numbered packets. Routers send each one the best way they know, a cut link only slows things down while a spare route exists, and the numbers let the receiver ask for just what is missing.",
  },
  ar: {
    intro: "تُقطَّع رسالتك الصوتية إلى مريم في جدة إلى حزم مرقّمة. أرسل الجزء الأول، ثم اقطع كابلًا، ثم أرسل الباقي، وراقب المستقبِل وهو يعيد ترتيب القطع.",
    figure: "خريطة الطرق من القاهرة إلى جدة. الطريق القصير: القاهرة ثم السويس ثم جدة. والطريق الطويل: القاهرة ثم الإسكندرية ثم مركز في أوروبا ثم الرياض ثم جدة. الوصلات المقطوعة بخط متقطع.",
    case: "الحالة", voice: "رسالة صوتية إلى جدة", photo: "صورة من ٥ حزم",
    send: "أرسل", rest: "أرسل الباقي", ask: "اطلب مرة أخرى", cut: "اقطع وصلة", mend: "أصلح كل الوصلات", pick: "أي وصلة تنقطع؟",
    cairo: "القاهرة", suez: "السويس", jeddah: "جدة", alex: "الإسكندرية", hub: "مركز في أوروبا", riyadh: "الرياض",
    route: "المسار", hopsN: "القفزات", none: "لا شيء", arrived: "ما وصل، بترتيب وصوله", missing: "الناقص", receiver: "المستقبِل",
    idle: "لم يُرسَل شيء بعد.", noRoute: "لا يوجد مسار: لا شيء يصل. أصلح وصلة.",
    inOrder: (a: string, b: string) => `بالترتيب: ${a} من ${b}`,
    waiting: (a: string, b: string) => `في الانتظار: وصلت ${a} من ${b} حزمة حتى الآن`,
    late: "وصلت مختلطة: يرتّبها المستقبِل بحسب أرقامها.",
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "أرسلها", l1d: "اضغط «أرسل»: تعبر الحزم الثماني الأولى في قفزتين.",
    l2: "اقطع وصلة البحر", l2d: "اقطع وصلة السويس وجدة، ثم أرسل الباقي من الطريق الأطول.",
    l3: "استرجع كل شيء", l3d: "اضغط «اطلب مرة أخرى» حتى يقول المستقبِل إن كل شيء بالترتيب.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "اضغط «أرسل» مرة واحدة. تنطلق الحزم من ١ إلى ٨ أولًا.", h2: "اضغط «اقطع وصلة»، واختر السويس إلى جدة، ثم اضغط «أرسل الباقي».", h3: "يعرف المستقبِل أي رقم ناقص. اضغط «اطلب مرة أخرى»: تُرسَل تلك الحزمة وحدها مرة أخرى.",
    win: "وصلت كل الحزم، بالترتيب.", winBody: "أُعيد إرسال الحزمة الضائعة فقط. فقد دلّت الأرقام المستقبِل على الناقص بالضبط.",
    try1: "اضغط «أرسل» ثم «أرسل الباقي» دون قطع شيء: تصل الحزم العشرون كلها بالترتيب، في قفزتين لكل حزمة.",
    try2: "اقطع وصلة السويس وجدة قبل «أرسل الباقي»: يستغرق الطريق الطويل أربع قفزات، وتصل الحزمة ١٠ قبل ٩، ولا تصل ١٥ أبدًا.",
    try3: "اضغط «اطلب مرة أخرى»: تُرسَل الحزمة ١٥ وحدها مرة أخرى، ويستطيع المستقبِل تشغيل الرسالة. ثم اقطع الطريقين وانظر ماذا يحدث.",
    takeaway: "تعبر الرسالة الإنترنت في حزم مرقّمة. يرسل كل موجّه الحزمة بأفضل طريق يعرفه، ولا تُبطئ الوصلة المقطوعة الأمور إلا ما دام هناك طريق احتياطي، وتتيح الأرقام للمستقبِل أن يطلب الناقص فقط.",
  },
} satisfies Strings<Record<string, unknown>>;

const POS: Record<NodeId, [number, number]> = { cairo: [45, 120], suez: [115, 175], jeddah: [310, 150], alex: [95, 45], hub: [200, 25], riyadh: [335, 70] };

export default function Packets({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf = useMemo(() => numberFormat(lang), [lang]);
  const [caseId, setCase] = useState<"voice" | "photo">("voice");
  const c = CASES.find((x) => x.id === caseId)!;
  const [cut, setCut] = useState<ReadonlySet<string>>(new Set());
  const [picking, setPicking] = useState(false);
  const [run, setRun] = useState(start);
  const route = bestRoute(cut);
  const miss = missing(run), done = complete(c, run);
  const last = run.bursts[run.bursts.length - 1];
  const ever = useEver({
    l1: run.sent > 0,
    l2: run.bursts.some((b) => b.hops >= 3) && c.id === "voice",
    l3: done && run.bursts.some((b) => b.lost.length > 0),
  });
  const items = [["l1", s.l1, s.l1d, s.h1], ["l2", s.l2, s.l2d, s.h2], ["l3", s.l3, s.l3d, s.h3]] as const;
  const now = items.find(([id]) => !ever.has(id));
  useEffect(() => { if (ever.size === items.length) onDone?.(); }, [ever.size, items.length, onDone]);
  const reset = () => { setRun(start()); setCut(new Set()); setPicking(false); };
  const names: Record<NodeId, string> = { cairo: s.cairo, suez: s.suez, jeddah: s.jeddah, alex: s.alex, hub: s.hub, riyadh: s.riyadh };
  const onRoute = new Set(route?.slice(1).map((n, i) => linkId(route[i], n)));
  const toggle = (id: string) => { setCut((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; }); setPicking(false); };
  const status = run.sent === 0 ? s.idle : !route && !done ? s.noRoute : done ? s.inOrder(nf.format(run.got.length), nf.format(c.total)) : s.waiting(nf.format(run.got.length), nf.format(c.total));
  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.case} value={caseId} options={[["voice", s.voice], ["photo", s.photo]]} onChange={(v) => { setCase(v); setRun(start()); }} />
      <Figure label={s.figure} viewBox="0 0 380 200">
        {LINKS.map(([a, b]) => {
          const id = linkId(a, b), isCut = cut.has(id);
          return <line key={id} className={`nk-edge${isCut ? " is-cut" : onRoute.has(id) ? " is-route" : ""}`} x1={POS[a][0]} y1={POS[a][1]} x2={POS[b][0]} y2={POS[b][1]} />;
        })}
        {(Object.keys(POS) as NodeId[]).map((n) => (
          <g key={n}><circle className={`nk-node${route?.includes(n) ? " is-on" : ""}`} cx={POS[n][0]} cy={POS[n][1]} r="9" /><text x={POS[n][0]} y={POS[n][1] + 24} textAnchor="middle">{names[n]}</text></g>
        ))}
      </Figure>
      <div className="lb-row">
        <Button size="sm" icon="play" disabled={run.sent >= c.total} onClick={() => setRun(send(c, run, cut))}>{run.sent === 0 ? s.send : s.rest}</Button>
        <Button size="sm" variant="secondary" disabled={!miss.length} onClick={() => setRun(ask(c, run, cut))}>{s.ask}</Button>
        {c.id === "voice" && <Button size="sm" variant="secondary" aria-expanded={picking} onClick={() => setPicking(!picking)}>{s.cut}</Button>}
        {cut.size > 0 && <Button size="sm" variant="ghost" onClick={() => setCut(new Set())}>{s.mend}</Button>}
      </div>
      {picking && (
        <div className="lb-row" role="group" aria-label={s.pick}>
          {LINKS.map(([a, b]) => <Button key={linkId(a, b)} size="sm" variant="secondary" onClick={() => toggle(linkId(a, b))}>{`${names[a]} – ${names[b]}`}</Button>)}
        </div>
      )}
      <Stats items={[{ label: s.route, value: route ? route.map((n) => names[n]).join(" – ") : s.none }, { label: s.hopsN, value: route ? nf.format(hops(route)) : "–" }, { label: s.receiver, value: status }]} />
      <div aria-live="polite">
        <strong>{s.arrived}</strong>
        <ul className="nk-chips">{run.got.map((p, i) => <li key={`${p}-${i}`} className={`nk-chip${i > 0 && p < run.got[i - 1] ? " is-late" : ""}`}>{nf.format(p)}</li>)}</ul>
        {miss.length > 0 && <p className="lb-note"><strong>{s.missing}:</strong> <span className="nk-ltr">{miss.map((p) => nf.format(p)).join(", ")}</span></p>}
        {shuffled(run) && !done && <p className="lb-note">{s.late}</p>}
        {last && last.hops === 0 && <p className="lb-note">{s.noRoute}</p>}
      </div>
      {done && ever.has("l3") && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(nf.format(ever.size), nf.format(items.length))} items={items.map(([id, name, desc]) => ({ id, name, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
