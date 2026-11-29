import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../net-kit";
import type { LabProps } from "../../types";
import { LOSSES, PACKETS, RTTS, run, spans, type Loss, type Proto, type Result } from "./model";

const S = {
  en: {
    intro: "Ten packets of a message to Mariam cross a link that loses some of them. TCP numbers every packet and sends again what is missing. UDP sends and moves on. Send with each and compare what you get and how long it takes.",
    case: "Case", ten: "Ten packets", call: "Voice call", loss: "Loss", rtt: "Round trip", pct: (n: string) => `${n}%`, ms: (n: string) => `${n} ms`,
    sendTcp: "Send with TCP", sendUdp: "Send with UDP", tcp: "TCP", udp: "UDP",
    delivered: "Delivered", time: "Time", gapSound: "Gap or pause in the sound", none: "none", of: (a: string, b: string) => `${a} of ${b}`,
    timeline: "What happens", hello: "Hello (handshake)", back: "Hello back", ready: "Ready", send: (p: string) => `Packets ${p} are sent`, resend: (p: string) => `No acknowledgement: packets ${p} are sent again`, ack: (p: string) => `Acknowledged: ${p}`,
    udpNote: "UDP sends once and does not wait. What was lost stays lost.", lostIs: (p: string) => `Lost for good: ${p}`, nothing: "Press Send with TCP or Send with UDP.",
    callNote: "In a call each packet is 20 ms of sound: UDP leaves a tiny gap, while TCP stops the sound until the lost packet comes again.",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Send with TCP", l1d: "Send ten packets with TCP at 10% loss: watch the handshake and the second try for packet 4.",
    l2: "Send with UDP", l2d: "Send them with UDP at 10% loss: one packet is gone and nothing waits.",
    l3: "Make the link worse", l3d: "Set the loss to 30% and send with both.",
    l4: "Choose for a call", l4d: "Switch to Voice call and compare the gap with the pause.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Case: Ten packets, Loss: 10%, Round trip: 50 ms, then Send with TCP.", h2: "Leave the settings and press Send with UDP.", h3: "Press 30% under Loss, then send with TCP and with UDP.", h4: "Press Voice call, then send with both and read the last row.",
    win: "You can tell which apps wait and which race on.", winBody: "TCP waits for every piece and costs time; UDP is fast but lets go of what is lost. Pages and files need all of it; calls and live games prefer now.",
    try1: "Send with TCP at 10% loss and 50 ms: three handshake steps, then packet 4 has no acknowledgement and is sent again. Delivered 10 of 10 in 150 ms.",
    try2: "Send with UDP: 9 of 10 in 25 ms, because nothing waits and packet 4 is skipped. Then set the loss to 30% and send with both: TCP needs 200 ms, UDP delivers only 7.",
    try3: "Choose Voice call and send with both: UDP leaves a 20 ms gap, TCP makes the sound pause for the lost packet to come again.",
    takeaway: "TCP waits for every piece and sends again what is lost; UDP races on without it. Pages, files and email need every piece, so they use TCP. Calls, live games and small DNS questions use UDP, because late is worse than lost.",
  },
  ar: {
    intro: "تعبر عشر حزم من رسالة إلى مريم وصلةً تفقد بعضها. يرقّم TCP كل حزمة ويعيد إرسال الناقص، أما UDP فيرسل ويمضي. أرسل بكلٍّ منهما وقارن ما يصل وكم يستغرق.",
    case: "الحالة", ten: "عشر حزم", call: "مكالمة صوتية", loss: "الفقد", rtt: "الذهاب والعودة", pct: (n: string) => `${n}٪`, ms: (n: string) => `${n} مللي ثانية`,
    sendTcp: "أرسل بـ TCP", sendUdp: "أرسل بـ UDP", tcp: "TCP", udp: "UDP",
    delivered: "ما وصل", time: "الزمن", gapSound: "فجوة أو توقف في الصوت", none: "لا شيء", of: (a: string, b: string) => `${a} من ${b}`,
    timeline: "ما يحدث", hello: "مرحبًا (المصافحة)", back: "مرحبًا بك أيضًا", ready: "جاهز", send: (p: string) => `تُرسَل الحزم ${p}`, resend: (p: string) => `لا إشعار بالحزم ${p}: يُعاد إرسالها`, ack: (p: string) => `وصل إشعار بالاستلام: ${p}`,
    udpNote: "يرسل UDP مرة واحدة ولا ينتظر. ما ضاع يبقى ضائعًا.", lostIs: (p: string) => `ضاعت نهائيًا: ${p}`, nothing: "اضغط «أرسل بـ TCP» أو «أرسل بـ UDP».",
    callNote: "في المكالمة تحمل كل حزمة ٢٠ مللي ثانية من الصوت: يترك UDP فجوة صغيرة، أما TCP فيوقف الصوت حتى تصل الحزمة الضائعة من جديد.",
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "أرسل بـ TCP", l1d: "أرسل عشر حزم بـ TCP عند فقد ١٠٪: شاهد المصافحة والمحاولة الثانية للحزمة ٤.",
    l2: "أرسل بـ UDP", l2d: "أرسلها بـ UDP عند فقد ١٠٪: تضيع حزمة واحدة ولا شيء ينتظر.",
    l3: "اجعل الوصلة أسوأ", l3d: "اضبط الفقد على ٣٠٪ وأرسل بكليهما.",
    l4: "اختر للمكالمة", l4d: "انتقل إلى «مكالمة صوتية» وقارن الفجوة بالتوقف.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "الحالة: عشر حزم، الفقد: ١٠٪، الذهاب والعودة: ٥٠ مللي ثانية، ثم «أرسل بـ TCP».", h2: "اترك الإعدادات واضغط «أرسل بـ UDP».", h3: "اضغط ٣٠٪ تحت «الفقد»، ثم أرسل بـ TCP وبـ UDP.", h4: "اضغط «مكالمة صوتية»، ثم أرسل بكليهما واقرأ الصف الأخير.",
    win: "صرت تعرف أي التطبيقات تنتظر وأيها يمضي.", winBody: "ينتظر TCP كل قطعة ويكلّف وقتًا، أما UDP فسريع لكنه يترك ما ضاع. الصفحات والملفات تحتاج كل شيء، والمكالمات والألعاب المباشرة تفضّل الآن.",
    try1: "أرسل بـ TCP عند فقد ١٠٪ و٥٠ مللي ثانية: ثلاث خطوات للمصافحة، ثم لا يصل إشعار بالحزمة ٤ فتُرسَل من جديد. يصل ١٠ من ١٠ في ١٥٠ مللي ثانية.",
    try2: "أرسل بـ UDP: يصل ٩ من ١٠ في ٢٥ مللي ثانية، فلا شيء ينتظر وتُتجاوَز الحزمة ٤. ثم اضبط الفقد على ٣٠٪ وأرسل بكليهما: يحتاج TCP إلى ٢٠٠ مللي ثانية، ولا يوصل UDP إلا ٧.",
    try3: "اختر «مكالمة صوتية» وأرسل بكليهما: يترك UDP فجوة ٢٠ مللي ثانية، ويجعل TCP الصوت يتوقف حتى تصل الحزمة الضائعة من جديد.",
    takeaway: "ينتظر TCP كل قطعة ويعيد إرسال الضائع، ويمضي UDP بلا ذلك. تحتاج الصفحات والملفات والبريد كل قطعة فتستخدم TCP. وتستخدم المكالمات والألعاب المباشرة وأسئلة DNS الصغيرة UDP، لأن التأخر أسوأ من الضياع.",
  },
} satisfies Strings<Record<string, unknown>>;

export default function Transport({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf = useMemo(() => numberFormat(lang), [lang]);
  const [caseId, setCase] = useState<"ten" | "call">("ten");
  const [loss, setLoss] = useState<Loss>(10);
  const [rtt, setRtt] = useState<number>(50);
  const [last, setLast] = useState<Record<Proto, (Result & { loss: Loss; rtt: number; caseId: string }) | undefined>>({ tcp: undefined, udp: undefined });
  const [shown, setShown] = useState<Proto | null>(null);
  const go = (p: Proto) => { setLast({ ...last, [p]: { ...run(p, loss, rtt), loss, rtt, caseId } }); setShown(p); };
  const ever = useEver({
    l1: !!last.tcp && last.tcp.loss === 10,
    l2: !!last.udp && last.udp.loss === 10,
    l3: !!last.tcp && !!last.udp && last.tcp.loss === 30 && last.udp.loss === 30,
    l4: !!last.tcp && !!last.udp && last.tcp.caseId === "call" && last.udp.caseId === "call",
  });
  const items = [["l1", s.l1, s.l1d, s.h1], ["l2", s.l2, s.l2d, s.h2], ["l3", s.l3, s.l3d, s.h3], ["l4", s.l4, s.l4d, s.h4]] as const;
  const now = items.find(([id]) => !ever.has(id));
  useEffect(() => { if (ever.size === items.length) onDone?.(); }, [ever.size, items.length, onDone]);
  const cur = shown ? last[shown] : undefined;
  const ms = (n: number) => s.ms(nf.format(n));
  const nums = (p: number[]) => spans(p).replace(/\d+/g, (d) => nf.format(+d));
  const evText = (e: Result["events"][number], i: number) =>
    e.kind === "hello" ? s.hello : e.kind === "back" ? s.back : e.kind === "ready" ? s.ready : e.kind === "send" ? (i > 3 ? s.resend(nums(e.packets)) : s.send(nums(e.packets))) : s.ack(nums(e.packets));
  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={() => { setLast({ tcp: undefined, udp: undefined }); setShown(null); }}>
      <Segmented label={s.case} value={caseId} options={[["ten", s.ten], ["call", s.call]]} onChange={setCase} />
      <Segmented label={s.loss} value={loss} options={LOSSES.map((l) => [l, s.pct(nf.format(l))] as const)} onChange={setLoss} />
      <Segmented label={s.rtt} value={rtt} options={RTTS.map((r) => [r, ms(r)] as const)} onChange={setRtt} />
      <div className="lb-row">
        <Button size="sm" onClick={() => go("tcp")}>{s.sendTcp}</Button>
        <Button size="sm" variant="secondary" onClick={() => go("udp")}>{s.sendUdp}</Button>
      </div>
      <div className="lb-panel" aria-live="polite">
        {cur ? (
          <>
            <strong>{s.timeline}: {cur.proto === "tcp" ? s.tcp : s.udp}</strong>
            <ul className="lb-note">
              {cur.events.map((e, i) => <li key={i}><span className="nk-ltr">{ms(e.t)}</span> {evText(e, i)}</li>)}
            </ul>
            {cur.proto === "udp" && <p className="lb-note">{s.udpNote}{cur.lost.length > 0 && ` ${s.lostIs(cur.lost.map((p) => nf.format(p)).join(", "))}`}</p>}
          </>
        ) : <p className="lb-note">{s.nothing}</p>}
      </div>
      <table className="nk-table"><thead><tr><th />{(["tcp", "udp"] as Proto[]).map((p) => <th key={p}>{p === "tcp" ? s.tcp : s.udp}</th>)}</tr></thead><tbody>
        <tr><th>{s.delivered}</th>{(["tcp", "udp"] as Proto[]).map((p) => <td key={p} className="is-num">{last[p] ? s.of(nf.format(last[p]!.delivered), nf.format(PACKETS)) : "–"}</td>)}</tr>
        <tr><th>{s.time}</th>{(["tcp", "udp"] as Proto[]).map((p) => <td key={p} className="is-num">{last[p] ? ms(last[p]!.time) : "–"}</td>)}</tr>
        {caseId === "call" && <tr><th>{s.gapSound}</th>{(["tcp", "udp"] as Proto[]).map((p) => <td key={p} className="is-num">{last[p] ? ms(last[p]!.gap) : "–"}</td>)}</tr>}
      </tbody></table>
      {caseId === "call" && <p className="lb-note">{s.callNote}</p>}
      {ever.size === items.length && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(nf.format(ever.size), nf.format(items.length))} items={items.map(([id, name, desc]) => ({ id, name, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
