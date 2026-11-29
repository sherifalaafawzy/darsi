import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../net-kit";
import type { LabProps } from "../../types";
import { firstJump, HOPS, ROUTER_PING, SERVER_PING, stats, type Case, type PingStats, type Time } from "./model";

const S = {
  en: {
    intro: "Your Thursday online lesson keeps freezing. Before anyone buys a new router, find out where the delay really starts: ping the router and the server, then trace the path hop by hop.",
    case: "Case", thursday: "Thursday lesson", spike: "Lonely spike", time: "Time", evening: "Evening", morning: "Morning",
    pingRouter: "Ping router", pingServer: "Ping server", trace: "Trace",
    routerReplies: "Replies from the router", serverReplies: "Replies from the server", lostChip: "lost",
    lostL: "Lost", avgL: "Average", lowL: "Lowest", highL: "Highest", jitterL: "Jitter",
    lostVal: (a: string, b: string) => `${a} of ${b}`, ms: (n: string) => `${n} ms`,
    hopH: "Hop", whoH: "Router", delayH: "Delay",
    h1n: "Home router", h2n: "Internet company, first router", h3n: "Internet company, core", h4n: "Internet company, international link", h5n: "Lesson server",
    tap: "Tap the first hop where the delay jumps and stays high.", none: "No hop: the delay never stays high",
    right: (n: string) => `Yes: the delay jumps at hop ${n} and stays high. Everything before it is healthy, so the problem starts outside your home.`,
    rightNone: "Yes: the 210 ms at hop 3 is a lonely spike. The hops after it are fast again, so that router is just slow to answer tests. It is not a problem on your path.",
    wrongSpike: "Hop 3 reads 210 ms, but look at the hops after it: they are fast again. Choose the no-hop answer.",
    wrong: (n: string) => `Not quite: hop ${n} is not where the delay jumps and stays high. Look for the first big step that the later hops share.`,
    wrongNone: "Not quite: in this trace the delay does jump and stays high. Find the first hop where it happens.",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Test the router", l1d: "Ping the router in the Thursday lesson and see how fast it answers.",
    l2: "Read the server's numbers", l2d: "Ping the server and read Lost, Average, Lowest, Highest and Jitter.",
    l3: "Find the jump", l3d: "Press Trace and tap the first hop where the delay jumps and stays high.",
    l4: "Compare the morning", l4d: "Switch Time to Morning, trace again and find the jump.",
    l5: "Spot the lonely spike", l5d: "Choose Lonely spike and decide whether hop 3 is a problem.",
    hint: "Show a hint", hideHint: "Hide the hint",
    k1: "Choose Case: Thursday lesson, then press Ping router.", k2: "Press Ping server, then read the five numbers under the replies.", k3: "Set Time to Evening, press Trace and tap hop 4.", k4: "Set Time to Morning, press Trace and tap the hop where the delay jumps.", k5: "Choose Case: Lonely spike, press Trace and look at the hops after hop 3.",
    win: "You can find where a slow connection really slows down.", winBody: "Ping the router first, then trace the path: the problem starts at the first hop where the delay jumps and stays high.",
    try1: "Choose Thursday lesson and Evening. Ping the router: ten of ten come back in about 4 ms, so home is healthy. Then ping the server: one is lost and the average is 130 ms.",
    try2: "Press Trace and tap hop 4: the delay jumps from 12 to 118 ms and stays high. Switch to Morning and trace again: hop 4 reads 55, so the problem is the evening, outside your home.",
    try3: "Choose Lonely spike: hop 3 reads 210 ms, but the hops after it are fast again, so it is a router slow to answer tests, not a problem on your path.",
    takeaway: "Ping the router first, then trace: a slowdown starts at the first hop where the delay jumps and stays high. A lonely spike is not a problem, and loss and jitter matter as much as megabits.",
  },
  ar: {
    intro: "درس الخميس عبر الإنترنت يتجمّد باستمرار. قبل أن يشتري أحد موجّهًا جديدًا، اعرف من أين يبدأ التأخير فعلًا: افحص الموجّه والخادم بـ ping، ثم تتبّع المسار قفزة قفزة.",
    case: "الحالة", thursday: "درس الخميس", spike: "ارتفاع منفرد", time: "الوقت", evening: "المساء", morning: "الصباح",
    pingRouter: "ping الموجّه", pingServer: "ping الخادم", trace: "تتبّع",
    routerReplies: "ردود الموجّه", serverReplies: "ردود الخادم", lostChip: "مفقود",
    lostL: "المفقود", avgL: "المتوسط", lowL: "الأدنى", highL: "الأعلى", jitterL: "تذبذب التأخير",
    lostVal: (a: string, b: string) => `${a} من ${b}`, ms: (n: string) => `${n} مللي ثانية`,
    hopH: "القفزة", whoH: "الموجّه", delayH: "التأخير",
    h1n: "موجّه البيت", h2n: "أول موجّه عند شركة الإنترنت", h3n: "قلب شبكة الشركة", h4n: "الوصلة الدولية للشركة", h5n: "خادم الدرس",
    tap: "انقر أول قفزة يرتفع عندها التأخير ويبقى مرتفعًا.", none: "لا قفزة: التأخير لا يبقى مرتفعًا",
    right: (n: string) => `صحيح: يرتفع التأخير فجأة عند القفزة ${n} ويبقى مرتفعًا. كل ما قبلها سليم، فالمشكلة تبدأ خارج بيتك.`,
    rightNone: "صحيح: الـ ٢١٠ مللي ثانية عند القفزة ٣ ارتفاع منفرد. القفزات بعدها سريعة من جديد، فذلك الموجّه بطيء في الرد على الاختبارات فقط، وليس مشكلة في مسارك.",
    wrongSpike: "تقرأ القفزة ٣ ٢١٠ مللي ثانية، لكن انظر إلى القفزات بعدها: إنها سريعة من جديد. اختر إجابة «لا قفزة».",
    wrong: (n: string) => `ليس تمامًا: القفزة ${n} ليست حيث يرتفع التأخير ويبقى مرتفعًا. ابحث عن أول ارتفاع كبير تشترك فيه القفزات التالية.`,
    wrongNone: "ليس تمامًا: في هذا التتبّع يرتفع التأخير ويبقى مرتفعًا فعلًا. اعثر على أول قفزة يحدث عندها ذلك.",
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "اختبر الموجّه", l1d: "افحص الموجّه بـ ping في درس الخميس وانظر ما أسرع رده.",
    l2: "اقرأ أرقام الخادم", l2d: "افحص الخادم بـ ping واقرأ «المفقود» و«المتوسط» و«الأدنى» و«الأعلى» و«تذبذب التأخير».",
    l3: "اعثر على الارتفاع", l3d: "اضغط «تتبّع» وانقر أول قفزة يرتفع عندها التأخير ويبقى مرتفعًا.",
    l4: "قارن بالصباح", l4d: "غيّر «الوقت» إلى «الصباح»، وتتبّع من جديد، واعثر على الارتفاع.",
    l5: "اكتشف الارتفاع المنفرد", l5d: "اختر «ارتفاع منفرد» وقرّر: هل القفزة ٣ مشكلة؟",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    k1: "اختر «الحالة: درس الخميس» ثم اضغط «ping الموجّه».", k2: "اضغط «ping الخادم» ثم اقرأ الأرقام الخمسة تحت الردود.", k3: "اضبط «الوقت» على «المساء»، واضغط «تتبّع»، وانقر القفزة ٤.", k4: "اضبط «الوقت» على «الصباح»، واضغط «تتبّع»، وانقر القفزة التي يرتفع عندها التأخير.", k5: "اختر «الحالة: ارتفاع منفرد»، واضغط «تتبّع»، وانظر إلى القفزات بعد القفزة ٣.",
    win: "صرت تعرف أين يبطؤ الاتصال البطيء فعلًا.", winBody: "افحص الموجّه أولًا، ثم تتبّع المسار: تبدأ المشكلة عند أول قفزة يرتفع عندها التأخير ويبقى مرتفعًا.",
    try1: "اختر «درس الخميس» و«المساء». افحص الموجّه: تعود ١٠ من ١٠ في نحو ٤ مللي ثانية، فالبيت سليم. ثم افحص الخادم: يضيع رد واحد والمتوسط ١٣٠ مللي ثانية.",
    try2: "اضغط «تتبّع» وانقر القفزة ٤: يقفز التأخير من ١٢ إلى ١١٨ مللي ثانية ويبقى مرتفعًا. غيّر الوقت إلى «الصباح» وتتبّع من جديد: تقرأ القفزة ٤ ٥٥، فالمشكلة في المساء، خارج بيتك.",
    try3: "اختر «ارتفاع منفرد»: تقرأ القفزة ٣ ٢١٠ مللي ثانية، لكن القفزات بعدها سريعة من جديد، فهو موجّه بطيء في الرد على الاختبارات وليس مشكلة في مسارك.",
    takeaway: "افحص الموجّه أولًا ثم تتبّع: يبدأ البطء عند أول قفزة يرتفع عندها التأخير ويبقى مرتفعًا. الارتفاع المنفرد ليس مشكلة، والفقد وتذبذب التأخير يهمّان بقدر الميغابت.",
  },
} satisfies Strings<Record<string, unknown>>;

type Pick = number | "none" | null;
const FRESH = { router: false, server: false, trace: false };

export default function Traceroute({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf = useMemo(() => numberFormat(lang), [lang]);
  const [kase, setCase] = useState<Case>("thursday");
  const [time, setTime] = useState<Time>("evening");
  const [ran, setRan] = useState(FRESH);
  const [pick, setPick] = useState<Pick>(null);
  const hops = HOPS[kase][time];
  const jump = firstJump(hops);
  const reset = (c: Case, t: Time) => { setCase(c); setTime(t); setRan(FRESH); setPick(null); };
  const ever = useEver({
    l1: kase === "thursday" && ran.router,
    l2: kase === "thursday" && ran.server,
    l3: kase === "thursday" && time === "evening" && ran.trace && pick === 4,
    l4: kase === "thursday" && time === "morning" && ran.trace && pick === 4,
    l5: kase === "spike" && ran.trace && pick === "none",
  });
  const items = [["l1", s.l1, s.l1d, s.k1], ["l2", s.l2, s.l2d, s.k2], ["l3", s.l3, s.l3d, s.k3], ["l4", s.l4, s.l4d, s.k4], ["l5", s.l5, s.l5d, s.k5]] as const;
  const now = items.find(([id]) => !ever.has(id));
  useEffect(() => { if (ever.size === items.length) onDone?.(); }, [ever.size, items.length, onDone]);
  const hopNames = [s.h1n, s.h2n, s.h3n, s.h4n, s.h5n];
  const ms = (n: number) => s.ms(nf.format(n));

  const chips = (label: string, times: readonly number[]) => (
    <div>
      <p className="lb-note">{label}</p>
      <ul className="nk-chips">{times.map((t, i) => <li key={i} className={`nk-chip${t < 0 ? " is-lost" : ""}`}>{t < 0 ? s.lostChip : ms(t)}</li>)}</ul>
    </div>
  );
  const table = (st: PingStats) => (
    <table className="nk-table"><tbody>
      <tr><th>{s.lostL}</th><td className="is-num">{s.lostVal(nf.format(st.lost), nf.format(st.sent))}</td></tr>
      <tr><th>{s.avgL}</th><td className="is-num">{ms(st.avg)}</td></tr>
      <tr><th>{s.lowL}</th><td className="is-num">{ms(st.min)}</td></tr>
      <tr><th>{s.highL}</th><td className="is-num">{ms(st.max)}</td></tr>
      <tr><th>{s.jitterL}</th><td className="is-num">{ms(st.jitter)}</td></tr>
    </tbody></table>
  );

  let feedback: string | null = null;
  if (ran.trace && pick !== null) {
    if (pick === "none") feedback = jump === null ? s.rightNone : s.wrongNone;
    else if (pick === jump) feedback = s.right(nf.format(pick));
    else feedback = jump === null && pick === 3 ? s.wrongSpike : s.wrong(nf.format(pick));
  }
  const ok = feedback !== null && (pick === "none" ? jump === null : pick === jump);

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={() => reset("thursday", "evening")}>
      <Segmented label={s.case} value={kase} options={[["thursday", s.thursday], ["spike", s.spike]]} onChange={(c) => reset(c, time)} />
      <Segmented label={s.time} value={time} options={[["evening", s.evening], ["morning", s.morning]]} onChange={(t) => reset(kase, t)} />
      <div className="lb-row">
        <Button size="sm" onClick={() => setRan({ ...ran, router: true })}>{s.pingRouter}</Button>
        <Button size="sm" onClick={() => setRan({ ...ran, server: true })}>{s.pingServer}</Button>
        <Button size="sm" onClick={() => { setRan({ ...ran, trace: true }); setPick(null); }}>{s.trace}</Button>
      </div>
      {ran.router && <div className="lb-panel">{chips(s.routerReplies, ROUTER_PING)}{table(stats(ROUTER_PING))}</div>}
      {ran.server && <div className="lb-panel">{chips(s.serverReplies, SERVER_PING[kase][time])}{table(stats(SERVER_PING[kase][time]))}</div>}
      {ran.trace && (
        <div className="lb-panel">
          <p>{s.tap}</p>
          <table className="nk-table"><thead><tr><th>{s.hopH}</th><th>{s.whoH}</th><th>{s.delayH}</th></tr></thead><tbody>
            {hops.map((h, i) => (
              <tr key={i} className={pick === i + 1 ? (ok ? "is-on" : "is-bad") : ""}>
                <td className="is-num"><Button size="sm" variant="ghost" aria-pressed={pick === i + 1} onClick={() => setPick(i + 1)}>{nf.format(i + 1)}</Button></td>
                <td>{hopNames[i]}</td><td className="is-num">{ms(h)}</td>
              </tr>
            ))}
          </tbody></table>
          <div className="lb-row"><Button size="sm" variant="ghost" aria-pressed={pick === "none"} onClick={() => setPick("none")}>{s.none}</Button></div>
          {feedback && <p role="status" aria-live="polite"><strong>{feedback}</strong></p>}
        </div>
      )}
      {ever.size === items.length && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(nf.format(ever.size), nf.format(items.length))} items={items.map(([id, name, desc]) => ({ id, name, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
