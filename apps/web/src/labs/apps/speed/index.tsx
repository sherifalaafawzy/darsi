import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../net-kit";
import type { LabProps } from "../../types";
import { BANDWIDTHS, latency, shown, time, unit, type Job, type Server, type Timing } from "./model";

const S = {
  en: {
    intro: "A line has two numbers: bandwidth, how much it carries each second, and latency, how long one trip there and back takes. Send three kinds of job and see which number each one cares about.",
    bandwidth: "Bandwidth", mbps: (n: string) => `${n} Mbps`, server: "Server", frankfurt: "Frankfurt (60 ms)", cairo: "Cairo copy (10 ms)", job: "Job",
    update: "Game update (300 MB)", move: "Game move (100 bytes)", page: "Web page (30 requests, 600 KB)", send: "Send", cutCable: "Cut the Red Sea cable", mend: "Mend the cable",
    frankfurtCut: "Frankfurt (100 ms)",
    sec: (n: string) => `${n} s`, msec: (n: string) => `${n} ms`, latencyNow: "Latency now",
    log: "What you sent", total: "Time", data: "Sending the data (bandwidth)", travel: "Travelling, request after request (latency)", empty: "Press Send to start.",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Send the update", l1d: "At 20 Mbps from Frankfurt, send the game update: 120 s.",
    l2: "A faster line, the same lag", l2d: "Raise the bandwidth to 100 Mbps and send the game move: still 60 ms.",
    l3: "Move the server closer", l3d: "Choose the Cairo copy and send the game move: 10 ms.",
    l4: "Cut the cable", l4d: "Send the web page from Frankfurt, then cut the Red Sea cable and send it again.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Bandwidth 20, Server Frankfurt, Job Game update, then Send.", h2: "Press 100 under Bandwidth, choose Game move and press Send.", h3: "Under Server choose Cairo copy, keep Game move and press Send.", h4: "Send Web page with Frankfurt, press Cut the Red Sea cable, then send again.",
    win: "You can tell what a faster line fixes and what it does not.", winBody: "More bandwidth shortens big downloads. A shorter trip shortens every small step. A cut cable adds distance, and a page made of thirty requests feels all of it.",
    try1: "At 20 Mbps and Frankfurt, send the update (120 s) and then the game move (60 ms). Raise the bandwidth to 100: the update takes 24 s, the move still 60 ms.",
    try2: "Choose the Cairo copy and send the game move: 10 ms. Then send the web page: 0.5 s instead of 2.0 s from Frankfurt, and the update still takes as long as the line allows.",
    try3: "Cut the Red Sea cable and send the page from Frankfurt: its latency becomes 100 ms and the page takes 3.2 s. The Cairo copy does not notice.",
    takeaway: "Bandwidth is the width of the pipe and latency is the length of the road. Big files care about the first; games, calls and pages of many small requests care about the second, and a faster plan cannot shorten the road.",
  },
  ar: {
    intro: "للخط رقمان: سعة النقل، أي ما يحمله كل ثانية، وزمن الاستجابة، أي كم تستغرق رحلة واحدة ذهابًا وإيابًا. أرسل ثلاثة أنواع من المهام وانظر أي رقم يهمّ كلًّا منها.",
    bandwidth: "سعة النقل", mbps: (n: string) => `${n} ميغابت/ث`, server: "الخادم", frankfurt: "فرانكفورت (٦٠ مللي ثانية)", cairo: "نسخة في القاهرة (١٠ مللي ثانية)", job: "المهمة",
    update: "تحديث لعبة (٣٠٠ ميغابايت)", move: "حركة في لعبة (١٠٠ بايت)", page: "صفحة ويب (٣٠ طلبًا، ٦٠٠ كيلوبايت)", send: "أرسل", cutCable: "اقطع كابل البحر الأحمر", mend: "أصلح الكابل",
    frankfurtCut: "فرانكفورت (١٠٠ مللي ثانية)",
    sec: (n: string) => `${n} ث`, msec: (n: string) => `${n} مللي ثانية`, latencyNow: "زمن الاستجابة الآن",
    log: "ما أرسلته", total: "الزمن", data: "إرسال البيانات (سعة النقل)", travel: "السفر، طلبًا بعد طلب (زمن الاستجابة)", empty: "اضغط «أرسل» لتبدأ.",
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "أرسل التحديث", l1d: "عند ٢٠ ميغابت/ث من فرانكفورت، أرسل تحديث اللعبة: ١٢٠ ثانية.",
    l2: "خط أسرع، والتأخر نفسه", l2d: "ارفع السعة إلى ١٠٠ ميغابت/ث وأرسل حركة اللعبة: ما زالت ٦٠ مللي ثانية.",
    l3: "قرّب الخادم", l3d: "اختر النسخة في القاهرة وأرسل حركة اللعبة: ١٠ مللي ثانية.",
    l4: "اقطع الكابل", l4d: "أرسل صفحة الويب من فرانكفورت، ثم اقطع كابل البحر الأحمر وأرسلها مرة أخرى.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "السعة ٢٠، الخادم فرانكفورت، المهمة تحديث لعبة، ثم «أرسل».", h2: "اضغط ١٠٠ تحت «سعة النقل»، واختر «حركة في لعبة» واضغط «أرسل».", h3: "تحت «الخادم» اختر «نسخة في القاهرة»، وأبقِ «حركة في لعبة» واضغط «أرسل».", h4: "أرسل «صفحة ويب» من فرانكفورت، واضغط «اقطع كابل البحر الأحمر»، ثم أرسل مرة أخرى.",
    win: "صرت تعرف ما يصلحه الخط الأسرع وما لا يصلحه.", winBody: "تقصّر السعة الأكبر زمن التنزيلات الكبيرة. وتقصّر الرحلة الأقصر كل خطوة صغيرة. ويزيد الكابل المقطوع المسافة، وتشعر بها الصفحة المكوّنة من ثلاثين طلبًا كلها.",
    try1: "عند ٢٠ ميغابت/ث وفرانكفورت، أرسل التحديث (١٢٠ ثانية) ثم حركة اللعبة (٦٠ مللي ثانية). ارفع السعة إلى ١٠٠: يستغرق التحديث ٢٤ ثانية، وتبقى الحركة ٦٠ مللي ثانية.",
    try2: "اختر النسخة في القاهرة وأرسل حركة اللعبة: ١٠ مللي ثانية. ثم أرسل صفحة الويب: ٠٫٥ ثانية بدل ٢٫٠ من فرانكفورت، ويستغرق التحديث ما يتيحه الخط.",
    try3: "اقطع كابل البحر الأحمر وأرسل الصفحة من فرانكفورت: يصبح زمن الاستجابة ١٠٠ مللي ثانية وتستغرق الصفحة ٣٫٢ ثانية. أما النسخة في القاهرة فلا تتأثر.",
    takeaway: "سعة النقل هي عرض الأنبوب، وزمن الاستجابة هو طول الطريق. تهتم الملفات الكبيرة بالأولى، وتهتم الألعاب والمكالمات والصفحات ذات الطلبات الصغيرة الكثيرة بالثاني، ولا تستطيع باقة أسرع أن تقصّر الطريق.",
  },
} satisfies Strings<Record<string, unknown>>;

interface Row { job: Job; mbps: number; server: Server; cut: boolean; t: Timing }

export default function Speed({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const [mbps, setMbps] = useState<number>(20);
  const [server, setServer] = useState<Server>("frankfurt");
  const [job, setJob] = useState<Job>("update");
  const [cut, setCut] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const nf = useMemo(() => numberFormat(lang), [lang]);
  const nf1 = useMemo(() => numberFormat(lang, 1), [lang]);
  const ms = latency(server, cut);
  const fmt = (j: Job, seconds: number) => (unit(j) === "ms" ? s.msec(nf.format(shown(j, seconds))) : s.sec((j === "page" ? nf1 : nf).format(shown(j, seconds))));
  const last = rows[rows.length - 1];
  const ever = useEver({
    l1: rows.some((r) => r.job === "update" && r.mbps === 20 && r.server === "frankfurt"),
    l2: rows.some((r) => r.job === "move" && r.mbps === 100 && r.server === "frankfurt"),
    l3: rows.some((r) => r.job === "move" && r.server === "cairo"),
    l4: rows.some((r) => r.job === "page" && r.server === "frankfurt" && r.cut) && rows.some((r) => r.job === "page" && r.server === "frankfurt" && !r.cut),
  });
  const items = [["l1", s.l1, s.l1d, s.h1], ["l2", s.l2, s.l2d, s.h2], ["l3", s.l3, s.l3d, s.h3], ["l4", s.l4, s.l4d, s.h4]] as const;
  const now = items.find(([id]) => !ever.has(id));
  useEffect(() => { if (ever.size === items.length) onDone?.(); }, [ever.size, items.length, onDone]);
  const send = () => setRows([...rows, { job, mbps, server, cut, t: time(job, mbps, ms) }].slice(-8));
  const jobName = { update: s.update, move: s.move, page: s.page };
  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={() => { setRows([]); setCut(false); }}>
      <Segmented label={s.bandwidth} value={mbps} options={BANDWIDTHS.map((b) => [b, s.mbps(nf.format(b))] as const)} onChange={setMbps} />
      <Segmented label={s.server} value={server} options={[["frankfurt", cut ? s.frankfurtCut : s.frankfurt], ["cairo", s.cairo]]} onChange={setServer} />
      <Segmented label={s.job} value={job} options={[["update", s.update], ["move", s.move], ["page", s.page]]} onChange={setJob} />
      <div className="lb-row">
        <Button size="sm" onClick={send}>{s.send}</Button>
        <Button size="sm" variant="secondary" aria-pressed={cut} onClick={() => setCut(!cut)}>{cut ? s.mend : s.cutCable}</Button>
      </div>
      <div className="lb-panel" aria-live="polite">
        {last ? (
          <>
            <strong>{jobName[last.job]}: {fmt(last.job, last.t.total)}</strong>
            <div className="nk-split" aria-hidden><span className="is-a" style={{ flexGrow: last.t.travel }} /><span className="is-b" style={{ flexGrow: last.t.data }} /></div>
            <ul className="nk-legend"><li className="is-a">{s.travel}: {fmt(last.job, last.t.travel)}</li><li>{s.data}: {fmt(last.job, last.t.data)}</li></ul>
          </>
        ) : <p className="lb-note">{s.empty}</p>}
      </div>
      {rows.length > 0 && (
        <table className="nk-table"><thead><tr><th>{s.log}</th><th>{s.bandwidth}</th><th>{s.latencyNow}</th><th>{s.total}</th></tr></thead><tbody>
          {rows.map((r, i) => <tr key={i} className={i === rows.length - 1 ? "is-on" : ""}><td>{jobName[r.job]}</td><td className="is-num">{s.mbps(nf.format(r.mbps))}</td><td className="is-num">{s.msec(nf.format(latency(r.server, r.cut)))}</td><td className="is-num">{fmt(r.job, r.t.total)}</td></tr>)}
        </tbody></table>
      )}
      {ever.size === items.length && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(nf.format(ever.size), nf.format(items.length))} items={items.map(([id, name, desc]) => ({ id, name, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
