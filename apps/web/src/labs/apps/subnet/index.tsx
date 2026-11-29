import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../net-kit";
import type { LabProps } from "../../types";
import { address, empty, join, kindOf, LEASE_HOURS, MOBILE_ADDRESS, PLANS, PRIVATE_PORT, reply, visit } from "./model";

const S = {
  en: {
    intro: "One router, one public address, many devices. DHCP lends each device a private address when it joins, and NAT writes a row for every conversation so each reply finds its way back to the device that asked.",
    case: "Case", home: "Home network", school: "School network", join: "Join", joined: "Joined", visit: "Visit video.example", mobile: "Mobile data", stranger: "A stranger knocks",
    tv: "Living-room TV", laptop: "Your laptop", ziad: "Ziad's phone", tablet: "Grandfather's tablet", work: "Mother's work laptop", mine: "Your phone", father: "Father's phone",
    pc1: "Lab PC 1", pc2: "Lab PC 2", teacher: "Teacher's laptop", printer: "Printer",
    gateway: "Router and default gateway", publicAddr: "Public address", lease: (h: string) => `Lease: ${h} hours`, address: "Private address", device: "Device",
    kindPrivate: "private", kindShared: "shared by a mobile company", kindPublic: "public", kindLink: "self-assigned: no address was lent",
    nat: "NAT table", natEmpty: "No rows yet. Joined devices can visit video.example.", inside: "Inside: address and ticket", outside: "Outside: address and ticket", reply: (t: string) => `Reply on ticket ${t}`,
    landed: (d: string, a: string) => `The reply goes to ${d} at ${a}.`, dropped: "No row has that ticket, so the router drops it: a stranger cannot start a conversation.", seen: (a: string) => `The site sees ${a} for every device.`,
    mobileNote: (a: string) => `On mobile data your phone gets ${a}, from the space the mobile company shares (100.64.0.0 to 100.127.255.255), behind the company's own NAT.`,
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Join three devices", l1d: "Press Join for the TV, your laptop and Ziad's phone and read their addresses.",
    l2: "One public address", l2d: "Let your laptop and Ziad's phone visit video.example and read the NAT table.",
    l3: "Send the reply home", l3d: "Press Reply on ticket 62002 and see which device gets it.",
    l4: "Leave the house", l4d: "Press Mobile data for your phone and read its new address.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Case: Home network. Press Join on the first three rows of the list.", h2: "Press Visit video.example for your laptop and then for Ziad's phone.", h3: "Under the NAT table, press Reply on ticket 62002.", h4: "Press Mobile data, then look at the address your phone shows.",
    win: "You can explain how one address is shared by the whole family.", winBody: "DHCP lends private addresses, the gateway is the router's own address, and NAT's table matches each reply to the device that asked.",
    try1: "Press Join for the TV, your laptop and Ziad's phone: they get .100, .101 and .102, each lent for 24 hours, and every one uses the gateway 192.168.1.1.",
    try2: "Let your laptop and Ziad's phone visit video.example: two rows, the same public address 203.0.113.50, tickets 62001 and 62002. Press Reply on ticket 62002 and watch it land on Ziad's phone.",
    try3: "Press A stranger knocks, then Mobile data for your phone: a ticket nobody asked for is dropped, and on mobile data your phone sits behind the company's NAT with an address starting 100.",
    takeaway: "Private addresses work only inside one home or school, and millions of homes reuse them. The router's DHCP lends them, the gateway is the router's own address, and NAT sends everyone out under one public address, keeping a table so each reply goes back to the device that asked.",
  },
  ar: {
    intro: "موجّه واحد، وعنوان عام واحد، وأجهزة كثيرة. يعير DHCP كل جهاز عنوانًا خاصًا حين ينضم، ويكتب NAT صفًّا لكل محادثة ليجد كل ردّ طريقه إلى الجهاز الذي سأل.",
    case: "الحالة", home: "شبكة البيت", school: "شبكة المدرسة", join: "انضم", joined: "منضم", visit: "افتح video.example", mobile: "بيانات الجوال", stranger: "غريب يطرق الباب",
    tv: "تلفزيون الصالة", laptop: "حاسوبك المحمول", ziad: "هاتف زياد", tablet: "لوحي الجد", work: "حاسوب أمك للعمل", mine: "هاتفك", father: "هاتف أبيك",
    pc1: "حاسوب المعمل ١", pc2: "حاسوب المعمل ٢", teacher: "حاسوب المعلّم", printer: "الطابعة",
    gateway: "الموجّه والبوابة الافتراضية", publicAddr: "العنوان العام", lease: (h: string) => `مدة الإعارة: ${h} ساعة`, address: "العنوان الخاص", device: "الجهاز",
    kindPrivate: "خاص", kindShared: "مشترك بين عملاء شركة الجوال", kindPublic: "عام", kindLink: "ذاتي: لم يُعَر أي عنوان",
    nat: "جدول NAT", natEmpty: "لا صفوف بعد. يمكن للأجهزة المنضمة أن تفتح video.example.", inside: "الداخل: العنوان والتذكرة", outside: "الخارج: العنوان والتذكرة", reply: (t: string) => `ردّ على التذكرة ${t}`,
    landed: (d: string, a: string) => `يذهب الردّ إلى ${d} على العنوان ${a}.`, dropped: "لا صف بهذه التذكرة، فيسقطها الموجّه: لا يستطيع غريب أن يبدأ محادثة.", seen: (a: string) => `يرى الموقع العنوان ${a} لكل جهاز.`,
    mobileNote: (a: string) => `على بيانات الجوال يحصل هاتفك على ${a}، من المساحة التي تتشاركها شركة الجوال (من 100.64.0.0 إلى 100.127.255.255)، خلف NAT الخاص بالشركة.`,
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "ضمّ ثلاثة أجهزة", l1d: "اضغط «انضم» للتلفزيون وحاسوبك وهاتف زياد، واقرأ عناوينها.",
    l2: "عنوان عام واحد", l2d: "دع حاسوبك وهاتف زياد يفتحان video.example واقرأ جدول NAT.",
    l3: "أرسل الردّ إلى البيت", l3d: "اضغط «ردّ على التذكرة ٦٢٠٠٢» وانظر أي جهاز يستلمه.",
    l4: "اخرج من البيت", l4d: "اضغط «بيانات الجوال» لهاتفك واقرأ عنوانه الجديد.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "الحالة: شبكة البيت. اضغط «انضم» في الصفوف الثلاثة الأولى من القائمة.", h2: "اضغط «افتح video.example» لحاسوبك ثم لهاتف زياد.", h3: "تحت جدول NAT اضغط «ردّ على التذكرة ٦٢٠٠٢».", h4: "اضغط «بيانات الجوال» ثم انظر إلى العنوان الذي يعرضه هاتفك.",
    win: "صرت تستطيع شرح كيف تتشارك الأسرة كلها عنوانًا واحدًا.", winBody: "يعير DHCP عناوين خاصة، والبوابة هي عنوان الموجّه نفسه، ويطابق جدول NAT كل ردّ بالجهاز الذي سأل.",
    try1: "اضغط «انضم» للتلفزيون وحاسوبك وهاتف زياد: تحصل على ‎.١٠٠ و‎.١٠١ و‎.١٠٢، وكلٌّ منها معار ٢٤ ساعة، ويستخدم الجميع البوابة 192.168.1.1.",
    try2: "دع حاسوبك وهاتف زياد يفتحان video.example: صفّان، والعنوان العام نفسه 203.0.113.50، والتذكرتان ٦٢٠٠١ و٦٢٠٠٢. اضغط «ردّ على التذكرة ٦٢٠٠٢» وشاهده يصل إلى هاتف زياد.",
    try3: "اضغط «غريب يطرق الباب» ثم «بيانات الجوال» لهاتفك: تُسقَط تذكرة لم يطلبها أحد، وعلى بيانات الجوال يقف هاتفك خلف NAT الشركة بعنوان يبدأ بـ ١٠٠.",
    takeaway: "لا تعمل العناوين الخاصة إلا داخل بيت واحد أو مدرسة واحدة، وتعيد استخدامها ملايين البيوت. يعيرها DHCP في الموجّه، والبوابة هي عنوان الموجّه نفسه، ويخرج NAT الجميع بعنوان عام واحد محتفظًا بجدول ليعود كل ردّ إلى الجهاز الذي سأل.",
  },
} satisfies Strings<Record<string, unknown>>;

export default function Subnet({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf = useMemo(() => numberFormat(lang), [lang]);
  const [planId, setPlanId] = useState<"home" | "school">("home");
  const plan = PLANS.find((p) => p.id === planId)!;
  const [net, setNet] = useState(empty);
  const [selected, setSelected] = useState("laptop");
  const [out, setOut] = useState<"" | "landed" | "dropped">("");
  const [landed, setLanded] = useState({ device: "", ip: "" });
  const [mobile, setMobile] = useState(false);
  const name = (id: string) => (s as unknown as Record<string, string>)[id];
  const kinds = { private: s.kindPrivate, shared: s.kindShared, public: s.kindPublic, linklocal: s.kindLink };
  const ever = useEver({
    l1: ["tv", "laptop", "ziad"].every((d) => net.joined.includes(d)),
    l2: net.rows.some((r) => r.device === "laptop") && net.rows.some((r) => r.device === "ziad"),
    l3: out === "landed" && landed.device === "ziad",
    l4: mobile,
  });
  const items = [["l1", s.l1, s.l1d, s.h1], ["l2", s.l2, s.l2d, s.h2], ["l3", s.l3, s.l3d, s.h3], ["l4", s.l4, s.l4d, s.h4]] as const;
  const now = items.find(([id]) => !ever.has(id));
  useEffect(() => { if (ever.size === items.length) onDone?.(); }, [ever.size, items.length, onDone]);
  const changePlan = (p: "home" | "school") => { setPlanId(p); setNet(empty()); setOut(""); setSelected(PLANS.find((x) => x.id === p)!.devices[1]); };
  const doReply = (ticket: number) => { const d = reply(net, ticket); if (d) { setLanded({ device: d, ip: address(plan, net, d)! }); setOut("landed"); } else setOut("dropped"); };
  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={() => { setNet(empty()); setOut(""); setMobile(false); }}>
      <Segmented label={s.case} value={planId} options={[["home", s.home], ["school", s.school]]} onChange={changePlan} />
      <table className="nk-table"><thead><tr><th>{s.device}</th><th>{s.address}</th><th /></tr></thead><tbody>
        <tr><th>{s.gateway}</th><td className="is-num">{plan.gateway}</td><td>{s.publicAddr}: <span className="nk-ltr">{plan.pub}</span></td></tr>
        {plan.devices.map((d) => {
          const ip = address(plan, net, d);
          return (
            <tr key={d} className={selected === d ? "is-on" : ""}>
              <td><button type="button" className="lb-seg-btn" aria-pressed={selected === d} onClick={() => setSelected(d)}>{name(d)}</button></td>
              <td className="is-num">{ip ? <>{ip} <span className="lb-note">{kinds[kindOf(ip)]}, {s.lease(nf.format(LEASE_HOURS))}</span></> : "–"}</td>
              <td><Button size="sm" variant="secondary" disabled={!!ip} onClick={() => setNet(join(net, d))}>{ip ? s.joined : s.join}</Button></td>
            </tr>
          );
        })}
      </tbody></table>
      <div className="lb-row">
        <Button size="sm" disabled={!address(plan, net, selected)} onClick={() => setNet(visit(net, selected))}>{`${s.visit}: ${name(selected)}`}</Button>
        {planId === "home" && <Button size="sm" variant="secondary" aria-pressed={mobile} onClick={() => setMobile(!mobile)}>{s.mobile}</Button>}
        <Button size="sm" variant="ghost" onClick={() => setOut("dropped")}>{s.stranger}</Button>
      </div>
      <div className="lb-panel" aria-live="polite">
        <strong>{s.nat}</strong>
        {net.rows.length === 0 ? <p className="lb-note">{s.natEmpty}</p> : (
          <table className="nk-table"><thead><tr><th>{s.device}</th><th>{s.inside}</th><th>{s.outside}</th><th /></tr></thead><tbody>
            {net.rows.map((r) => (
              <tr key={r.ticket} className={out === "landed" && landed.device === r.device ? "is-on" : ""}>
                <td>{name(r.device)}</td>
                <td className="is-num">{address(plan, net, r.device)}:{PRIVATE_PORT}</td>
                <td className="is-num">{plan.pub}:{r.ticket}</td>
                <td><Button size="sm" variant="secondary" onClick={() => doReply(r.ticket)}>{s.reply(String(r.ticket).replace(/\d/g, (d) => nf.format(+d)))}</Button></td>
              </tr>
            ))}
          </tbody></table>
        )}
        {net.rows.length > 1 && <p className="lb-note">{s.seen(plan.pub)}</p>}
        {out === "landed" && <p>{s.landed(name(landed.device), landed.ip)}</p>}
        {out === "dropped" && <p>{s.dropped}</p>}
      </div>
      {mobile && <p className="lb-note">{s.mobileNote(MOBILE_ADDRESS)}</p>}
      {ever.size === items.length && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(nf.format(ever.size), nf.format(items.length))} items={items.map(([id, name2, desc]) => ({ id, name: name2, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
