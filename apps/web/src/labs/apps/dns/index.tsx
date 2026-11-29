import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented, Slider } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Hint, Levels, numberFormat, timeFormat, useEver, Win } from "../../net-kit";
import type { LabProps } from "../../types";
import { expires, fresh, lookup, NAMES, NEW, saved, trueAddr, TTLS, type Answer, type Name, type Who } from "./model";

const S = {
  en: {
    intro: "Aunt Hoda's bakery moved its website at 20:00. Your phone asks a resolver for the address behind the name, and the resolver saves what it learns for the TTL. Look up as yourself and as a friend, and see who still has the old address.",
    case: "Case", bakery: "Aunt Hoda's bakery", alike: "Look-alike names", who: "Who asks", you: "You", friend: "Friend", name: "Name", ttl: "TTL (how long an answer is saved)",
    t5: "5 minutes", t60: "1 hour", t1d: "1 day", clock: "Clock", lookup: "Look up", change: "Change address",
    root: "Root server: who handles .example?", tld: "The .example servers: who handles the bakery?", nameServer: "The bakery's own name server: what is the address?", savedStep: "Saved answer in the resolver's memory",
    result: "Answer", source: "Where it came from", savedUntil: "Saved until", address: "Address", took: "Time taken", fromSaved: "From the resolver's memory", fromAsked: "Asked again", ms: (n: string) => `${n} ms`,
    stale: "This is the old address: the site moved, but the saved answer is still allowed.", fine: "This is the site's real address now.",
    nothing: "Press Look up to ask for the address.", real: "Real address now", changed: (t: string) => `Changed at ${t}`, notChanged: "Not changed yet",
    memory: "Resolver memory", empty: "empty", until: (a: string, t: string) => `${a}, until ${t}`,
    alikeNote: "DNS answers whatever you ask: the look-alike name, with a zero for the o, gets an address too. Read a name before you tap it.",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Ask the question", l1d: "Set the Clock to 19:40 and press Look up as You.",
    l2: "Meet the saved answer", l2d: "Change the address at 20:00, then look up as You at 20:10 and get the old one.",
    l3: "Find the new address", l3d: "Look up as You at the first minute you get the new address.",
    l4: "Spot the look-alike", l4d: "Choose Look-alike names and look up the name with the zero.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Case: Aunt Hoda's bakery, Who asks: You, Clock 19:40, then Look up.", h2: "Move the Clock to 20:00 and press Change address, then set 20:10 and Look up as You.", h3: "The saved answer runs out when its TTL does: 19:40 plus one hour. Try the minutes after 20:40.", h4: "Switch the Case to Look-alike names, choose bakery-h0da.example and press Look up.",
    win: "You have followed a name to its number and back.", winBody: "Names turn into numbers through the resolver, and a saved answer lasts for its TTL, even when the site has moved.",
    try1: "Set the Clock to 19:40 and look up as You: three questions go out, 110 ms, and the answer is saved until 20:40.",
    try2: "Change the address at 20:00, then look up as You at 20:10 (old address, 5 ms) and as Friend (new address, 110 ms): two phones, two answers.",
    try3: "Choose a TTL of 5 minutes and repeat: the old address disappears much sooner, but the resolver has to ask more often.",
    takeaway: "DNS turns names into numbers, and a resolver saves each answer for its TTL, so a change takes that long to reach everyone. A look-alike name gets an address too: read the name before you trust it.",
  },
  ar: {
    intro: "نقلت مخبز الخالة هدى موقعها عند الثامنة مساءً. يسأل هاتفك المُحلِّل عن العنوان الذي يقف وراء الاسم، ويحفظ المُحلِّل ما يعرفه طوال مدة الصلاحية. ابحث بصفتك أنت وبصفة صديق، وانظر من ما زال يملك العنوان القديم.",
    case: "الحالة", bakery: "مخبز الخالة هدى", alike: "أسماء متشابهة", who: "مَن يسأل", you: "أنت", friend: "صديق", name: "الاسم", ttl: "مدة الصلاحية (كم تُحفَظ الإجابة)",
    t5: "٥ دقائق", t60: "ساعة", t1d: "يوم", clock: "الساعة", lookup: "ابحث", change: "غيّر العنوان",
    root: "الخادم الجذر: من يتولى النطاق .example؟", tld: "خوادم .example: من يتولى المخبز؟", nameServer: "خادم أسماء المخبز نفسه: ما العنوان؟", savedStep: "إجابة محفوظة في ذاكرة المُحلِّل",
    result: "الإجابة", source: "مصدرها", savedUntil: "محفوظة حتى", address: "العنوان", took: "الوقت المستغرق", fromSaved: "من ذاكرة المُحلِّل", fromAsked: "سؤال جديد", ms: (n: string) => `${n} مللي ثانية`,
    stale: "هذا هو العنوان القديم: انتقل الموقع لكن الإجابة المحفوظة ما زالت صالحة.", fine: "هذا هو العنوان الحقيقي للموقع الآن.",
    nothing: "اضغط «ابحث» لتسأل عن العنوان.", real: "العنوان الحقيقي الآن", changed: (t: string) => `تغيّر عند ${t}`, notChanged: "لم يتغيّر بعد",
    memory: "ذاكرة المُحلِّل", empty: "فارغة", until: (a: string, t: string) => `${a}، حتى ${t}`,
    alikeNote: "يجيب DNS عن أي اسم تسأل عنه: حتى الاسم المشابه، وفيه صفر بدل حرف o، يحصل على عنوان. اقرأ الاسم قبل أن تضغط عليه.",
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "اطرح السؤال", l1d: "اضبط الساعة على ١٩:٤٠ واضغط «ابحث» بصفتك أنت.",
    l2: "قابل الإجابة المحفوظة", l2d: "غيّر العنوان عند ٢٠:٠٠، ثم ابحث بصفتك أنت عند ٢٠:١٠ لتحصل على القديم.",
    l3: "اعثر على العنوان الجديد", l3d: "ابحث بصفتك أنت في أول دقيقة تحصل فيها على العنوان الجديد.",
    l4: "اكتشف الاسم المشابه", l4d: "اختر «أسماء متشابهة» وابحث عن الاسم الذي فيه الصفر.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "الحالة: مخبز الخالة هدى، مَن يسأل: أنت، الساعة ١٩:٤٠، ثم «ابحث».", h2: "حرّك الساعة إلى ٢٠:٠٠ واضغط «غيّر العنوان»، ثم اضبطها على ٢٠:١٠ وابحث بصفتك أنت.", h3: "تنتهي الإجابة المحفوظة حين تنتهي مدة صلاحيتها: ١٩:٤٠ زائد ساعة. جرّب الدقائق بعد ٢٠:٤٠.", h4: "بدّل الحالة إلى «أسماء متشابهة»، واختر bakery-h0da.example واضغط «ابحث».",
    win: "تتبّعت اسمًا حتى رقمه، ثم عدت.", winBody: "تتحول الأسماء إلى أرقام عبر المُحلِّل، وتبقى الإجابة المحفوظة طوال مدة صلاحيتها حتى لو انتقل الموقع.",
    try1: "اضبط الساعة على ١٩:٤٠ وابحث بصفتك أنت: تنطلق ثلاثة أسئلة في ١١٠ مللي ثانية، وتُحفَظ الإجابة حتى ٢٠:٤٠.",
    try2: "غيّر العنوان عند ٢٠:٠٠، ثم ابحث بصفتك أنت عند ٢٠:١٠ (العنوان القديم، ٥ مللي ثانية) وبصفة صديق (العنوان الجديد، ١١٠ مللي ثانية): هاتفان وإجابتان.",
    try3: "اختر مدة صلاحية ٥ دقائق وكرّر: يختفي العنوان القديم أسرع بكثير، لكن على المُحلِّل أن يسأل أكثر.",
    takeaway: "يحوّل DNS الأسماء إلى أرقام، ويحفظ المُحلِّل كل إجابة طوال مدة صلاحيتها، فيستغرق وصول التغيير إلى الجميع هذه المدة. والاسم المشابه يحصل على عنوان أيضًا: اقرأ الاسم قبل أن تثق به.",
  },
} satisfies Strings<Record<string, unknown>>;

export default function Dns({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf = useMemo(() => numberFormat(lang), [lang]);
  const tf = useMemo(() => timeFormat(lang), [lang]);
  const [caseId, setCase] = useState<"bakery" | "alike">("bakery");
  const [who, setWho] = useState<Who>("you");
  const [name, setName] = useState<Name>("bakery-hoda.example");
  const [ttl, setTtl] = useState<number>(3600);
  const [clock, setClock] = useState(19 * 60 + 40);
  const [world, setWorld] = useState(fresh);
  const [log, setLog] = useState<{ who: Who; name: Name; t: number; answer: Answer }[]>([]);
  const answer = log[log.length - 1]?.answer;
  const bakery = caseId === "bakery" ? "bakery-hoda.example" as Name : name;
  const ever = useEver({
    l1: log.some((l) => l.who === "you" && !l.answer.fromSaved && l.name === "bakery-hoda.example"),
    l2: log.some((l) => l.who === "you" && l.answer.fromSaved && l.answer.stale),
    l3: log.some((l) => l.who === "you" && l.name === "bakery-hoda.example" && l.answer.addr === NEW && log.some((m) => m.who === "you" && m.answer.stale && m.t < l.t)),
    l4: log.some((l) => l.name === "bakery-h0da.example"),
  });
  const items = [["l1", s.l1, s.l1d, s.h1], ["l2", s.l2, s.l2d, s.h2], ["l3", s.l3, s.l3d, s.h3], ["l4", s.l4, s.l4d, s.h4]] as const;
  const now = items.find(([id]) => !ever.has(id));
  useEffect(() => { if (ever.size === items.length) onDone?.(); }, [ever.size, items.length, onDone]);
  const go = () => { const r = lookup(world, who, bakery, clock, ttl); setWorld(r.world); setLog([...log, { who, name: bakery, t: clock, answer: r.answer }]); };
  const reset = () => { setWorld(fresh()); setLog([]); setClock(19 * 60 + 40); };
  const stepText = { saved: s.savedStep, root: s.root, tld: s.tld, name: s.nameServer };
  const mem = (w: Who) => { const e = saved(world, w, bakery, clock); return e ? s.until(e.addr, tf(expires(e))) : s.empty; };
  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.case} value={caseId} options={[["bakery", s.bakery], ["alike", s.alike]]} onChange={setCase} />
      {caseId === "alike" && <Segmented label={s.name} value={name} options={NAMES.map((n) => [n, n] as const)} onChange={setName} />}
      <Segmented label={s.who} value={who} options={[["you", s.you], ["friend", s.friend]]} onChange={setWho} />
      <Segmented label={s.ttl} value={ttl} options={[[TTLS[0], s.t5], [TTLS[1], s.t60], [TTLS[2], s.t1d]]} onChange={setTtl} />
      <Slider label={s.clock} value={clock} min={19 * 60 + 30} max={21 * 60 + 30} step={1} format={tf} dir="ltr" onChange={setClock} />
      <div className="lb-row">
        <Button size="sm" onClick={go}>{s.lookup}</Button>
        {caseId === "bakery" && <Button size="sm" variant="secondary" disabled={world.changedAt !== null} onClick={() => setWorld({ ...world, changedAt: clock })}>{s.change}</Button>}
      </div>
      <div className="lb-panel" aria-live="polite">
        <strong>{s.result}</strong>
        {answer ? (
          <>
            <ol className="lb-note">{answer.steps.map((k) => <li key={k}>{stepText[k]}</li>)}</ol>
            <table className="nk-table"><tbody>
              <tr><th>{s.address}</th><td className="is-num">{answer.addr}</td></tr>
              <tr><th>{s.took}</th><td className="is-num">{s.ms(nf.format(answer.ms))}</td></tr>
              <tr><th>{s.source}</th><td>{answer.fromSaved ? s.fromSaved : s.fromAsked}</td></tr>
              <tr><th>{s.savedUntil}</th><td className="is-num">{tf(answer.expires)}</td></tr>
            </tbody></table>
            <p className="lb-note">{answer.stale ? s.stale : s.fine}</p>
          </>
        ) : <p className="lb-note">{s.nothing}</p>}
      </div>
      <table className="nk-table"><tbody>
        <tr><th>{s.real}</th><td className="is-num">{trueAddr(bakery, world, clock)}</td><td>{world.changedAt === null ? s.notChanged : s.changed(tf(world.changedAt))}</td></tr>
        <tr><th>{s.memory}: {s.you}</th><td colSpan={2} className="is-num">{mem("you")}</td></tr>
        <tr><th>{s.memory}: {s.friend}</th><td colSpan={2} className="is-num">{mem("friend")}</td></tr>
      </tbody></table>
      {caseId === "alike" && <p className="lb-note">{s.alikeNote}</p>}
      {ever.size === items.length && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(nf.format(ever.size), nf.format(items.length))} items={items.map(([id, name, desc]) => ({ id, name, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
