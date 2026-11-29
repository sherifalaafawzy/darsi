import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../net-kit";
import type { LabProps } from "../../types";
import { afterPassword, DEVICES, DOORS, markRight, openDoors, START, type Door, type Security, type Settings } from "./model";

const S = {
  en: {
    intro: "Your family owns seven devices, but the router lists nine. This is a practice copy of a router: identify every device with the family first, then close the doors a stranger could use. On a real router, only its owner logs in.",
    devices: "Connected devices", family: "Family list", ours: "Ours", check: "Check", mark: "Mark",
    onList: "This name is on the family list.", notOnList: "This name is not on the family list.",
    marked: (a: string, b: string) => `${a} of ${b} marked right`, identifyFirst: "Mark every device right to unlock the settings.",
    settings: "Settings", security: "Wi-Fi security", pass: "Wi-Fi password", passWeak: "12345678", passWords: "Four random words",
    wps: "WPS", on: "On", off: "Off", admin: "Admin password", adminDefault: "As shipped", adminChange: "Change",
    firmware: "Firmware", fwOld: "2023", fwNew: "Update", remote: "Remote management", guest: "Guest network", apart: "Keep guests apart",
    tv: "Living-TV", mainNet: "Main network", hide: "Hide network name", hideNote: "Hiding the name does not change the count: phones and scanning apps can still find the network.",
    doorsOpen: "Doors left open", doorsGone: "None: every door is closed.",
    dSecurity: "Wi-Fi security is only WPA2", dPass: "Easy Wi-Fi password", dWps: "WPS is on", dAdmin: "Admin password as shipped", dFirmware: "Firmware is out of date", dRemote: "Remote management is on", dGuest: "No separate guest network",
    rejoin: "Join again with the new passphrase", dropped: "Dropped off, nobody gave them the passphrase",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Identify every device", l1d: "Mark each connected device Ours or Check using the family list.",
    l2: "Change the lock", l2d: "Set Wi-Fi security to WPA2/WPA3 and the Wi-Fi password to four random words.",
    l3: "Close the shortcuts", l3d: "Turn WPS off, change the admin password, update the firmware and turn remote management off.",
    l4: "Open a guest room", l4d: "Turn the guest network on, keep guests apart and move Living-TV there.",
    l5: "Hide the name", l5d: "Turn on Hide network name with every door closed: does the count move?",
    hint: "Show a hint", hideHint: "Hide the hint",
    k1: "Seven names are on the family list; android-8f3c and Galaxy-A12 are not, so mark those two Check.", k2: "Choose WPA2/WPA3 under Wi-Fi security and Four random words under Wi-Fi password.", k3: "Set WPS to Off, Admin password to Change, Firmware to Update and Remote management to Off.", k4: "Set Guest network to On, Keep guests apart to On, then choose Guest network under Living-TV.", k5: "Turn Hide network name On and read Doors left open.",
    win: "You can check a router's settings and fix the risky ones.", winBody: "Identify every device first, then change the lock, switch off the shortcuts and put guests and smart devices on the guest network.",
    try1: "Mark each device Ours or Check using the family list: seven are ours, and android-8f3c and Galaxy-A12 need checking. The settings unlock once all nine are right.",
    try2: "Set Wi-Fi security to WPA2/WPA3 and the Wi-Fi password to four random words: the family's devices join again, and the two unknown devices drop off.",
    try3: "Fix WPS, the admin password, the firmware, remote management and the guest network (move Living-TV there): Doors left open falls from 7 to 0. Hiding the network name does not move it.",
    takeaway: "Find out what each device is, then change the lock: a long passphrase with WPA2/WPA3, WPS off, a new admin password, updated firmware and remote management off. Put guests and smart devices on the guest network. Hiding the name changes nothing.",
  },
  ar: {
    intro: "تملك عائلتك سبعة أجهزة، لكن الموجّه يعرض تسعة. هذه نسخة تدريبية من موجّه: تعرّف على كل جهاز مع العائلة أولًا، ثم أغلق الأبواب التي قد يستعملها غريب. وفي الموجّه الحقيقي، لا يسجّل الدخول إلا صاحبه.",
    devices: "الأجهزة المتصلة", family: "قائمة العائلة", ours: "لنا", check: "تحقّق", mark: "العلامة",
    onList: "هذا الاسم في قائمة العائلة.", notOnList: "هذا الاسم ليس في قائمة العائلة.",
    marked: (a: string, b: string) => `${a} من ${b} عُلّمت بشكل صحيح`, identifyFirst: "علّم كل جهاز بشكل صحيح لتُفتح الإعدادات.",
    settings: "الإعدادات", security: "أمان الواي فاي", pass: "عبارة مرور الواي فاي", passWeak: "١٢٣٤٥٦٧٨", passWords: "أربع كلمات عشوائية",
    wps: "WPS", on: "تشغيل", off: "إيقاف", admin: "عبارة مرور الإدارة", adminDefault: "كما جاءت", adminChange: "تغيير",
    firmware: "البرنامج الثابت", fwOld: "٢٠٢٣", fwNew: "تحديث", remote: "الإدارة عن بُعد", guest: "شبكة الضيوف", apart: "افصل بين الضيوف",
    tv: "Living-TV", mainNet: "الشبكة الرئيسية", hide: "إخفاء اسم الشبكة", hideNote: "إخفاء الاسم لا يغيّر العدد: ما زال بوسع الهواتف وتطبيقات الفحص أن تجد الشبكة.",
    doorsOpen: "أبواب مفتوحة", doorsGone: "لا شيء: كل الأبواب مغلقة.",
    dSecurity: "أمان الواي فاي ⁦WPA2⁩ فقط", dPass: "عبارة مرور سهلة للواي فاي", dWps: "⁦WPS⁩ يعمل", dAdmin: "عبارة مرور الإدارة كما جاءت", dFirmware: "البرنامج الثابت قديم", dRemote: "الإدارة عن بُعد تعمل", dGuest: "لا شبكة ضيوف منفصلة",
    rejoin: "ينضمّون من جديد بالعبارة الجديدة", dropped: "انقطعوا لأن أحدًا لم يعطهم العبارة",
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "تعرّف على كل جهاز", l1d: "علّم كل جهاز متصل بـ«لنا» أو «تحقّق» بالاستعانة بقائمة العائلة.",
    l2: "غيّر القفل", l2d: "اضبط «أمان الواي فاي» على ⁦WPA2/WPA3⁩ و«عبارة مرور الواي فاي» على أربع كلمات عشوائية.",
    l3: "أغلق الطرق المختصرة", l3d: "أوقف ⁦WPS⁩، وغيّر عبارة مرور الإدارة، وحدّث البرنامج الثابت، وأوقف الإدارة عن بُعد.",
    l4: "افتح غرفة للضيوف", l4d: "شغّل شبكة الضيوف، وافصل بين الضيوف، وانقل Living-TV إليها.",
    l5: "أخفِ الاسم", l5d: "شغّل «إخفاء اسم الشبكة» وكل الأبواب مغلقة: هل يتغيّر العدد؟",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    k1: "سبعة أسماء في قائمة العائلة؛ أما android-8f3c وGalaxy-A12 فليسا فيها، فعلّمهما «تحقّق».", k2: "اختر ⁦WPA2/WPA3⁩ تحت «أمان الواي فاي» و«أربع كلمات عشوائية» تحت «عبارة مرور الواي فاي».", k3: "اضبط ⁦WPS⁩ على «إيقاف»، و«عبارة مرور الإدارة» على «تغيير»، و«البرنامج الثابت» على «تحديث»، و«الإدارة عن بُعد» على «إيقاف».", k4: "اضبط «شبكة الضيوف» على «تشغيل» و«افصل بين الضيوف» على «تشغيل»، ثم اختر «شبكة الضيوف» تحت Living-TV.", k5: "شغّل «إخفاء اسم الشبكة» واقرأ «أبواب مفتوحة».",
    win: "صرت تفحص إعدادات الموجّه وتصلح الخطِرة منها.", winBody: "تعرّف على كل جهاز أولًا، ثم غيّر القفل، وأوقف الطرق المختصرة، وضع الضيوف والأجهزة الذكية على شبكة الضيوف.",
    try1: "علّم كل جهاز بـ«لنا» أو «تحقّق» بالاستعانة بقائمة العائلة: سبعة منها لنا، وجهازا android-8f3c وGalaxy-A12 يحتاجان إلى تحقّق. تُفتح الإعدادات حين تصحّ الأجهزة التسعة.",
    try2: "اضبط «أمان الواي فاي» على ⁦WPA2/WPA3⁩ و«عبارة مرور الواي فاي» على أربع كلمات عشوائية: تنضم أجهزة العائلة من جديد، وينقطع الجهازان المجهولان.",
    try3: "أصلح ⁦WPS⁩ وعبارة مرور الإدارة والبرنامج الثابت والإدارة عن بُعد وشبكة الضيوف (وانقل Living-TV إليها): تنخفض «أبواب مفتوحة» من ٧ إلى ٠. أما إخفاء اسم الشبكة فلا يغيّرها.",
    takeaway: "اعرف ما كل جهاز، ثم غيّر القفل: عبارة مرور طويلة مع ⁦WPA2/WPA3⁩، وإيقاف ⁦WPS⁩، وعبارة مرور إدارة جديدة، وبرنامج ثابت محدَّث، وإيقاف الإدارة عن بُعد. وضع الضيوف والأجهزة الذكية على شبكة الضيوف. إخفاء الاسم لا يغيّر شيئًا.",
  },
} satisfies Strings<Record<string, unknown>>;

type Mark = "ours" | "check";

export default function Netrouter({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf = useMemo(() => numberFormat(lang), [lang]);
  const [marks, setMarks] = useState<Record<string, Mark>>({});
  const [set, setSet] = useState<Settings>(START);
  const up = (p: Partial<Settings>) => setSet((x) => ({ ...x, ...p }));
  const right = DEVICES.filter((d) => markRight(d, marks[d.id])).length;
  const allRight = right === DEVICES.length;
  const open = openDoors(set);
  const after = afterPassword(set);
  const ever = useEver({
    l1: allRight,
    l2: allRight && set.security !== "wpa2" && set.wifiPass === "words",
    l3: allRight && !set.wps && set.admin === "changed" && set.firmware === "new" && !set.remote,
    l4: allRight && set.guest && set.apart && set.tvOnGuest,
    l5: allRight && set.hideName && open.length === 0,
  });
  const items = [["l1", s.l1, s.l1d, s.k1], ["l2", s.l2, s.l2d, s.k2], ["l3", s.l3, s.l3d, s.k3], ["l4", s.l4, s.l4d, s.k4], ["l5", s.l5, s.l5d, s.k5]] as const;
  const now = items.find(([id]) => !ever.has(id));
  useEffect(() => { if (ever.size === items.length) onDone?.(); }, [ever.size, items.length, onDone]);
  const onOff = [["off", s.off], ["on", s.on]] as const;
  const yn = (b: boolean) => (b ? "on" : "off");
  const doorText: Record<Door, string> = { security: s.dSecurity, pass: s.dPass, wps: s.dWps, admin: s.dAdmin, firmware: s.dFirmware, remote: s.dRemote, guest: s.dGuest };
  const reset = () => { setMarks({}); setSet(START); };
  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <div className="lb-panel">
        <strong>{s.devices}</strong>
        <p className="lb-note">{s.family}: <bdi>{DEVICES.filter((d) => d.ours).map((d) => d.name).join(", ")}</bdi></p>
        <table className="nk-table"><thead><tr><th>{s.devices}</th><th>{s.mark}</th></tr></thead><tbody>
          {DEVICES.map((d) => {
            const m = marks[d.id];
            const ok = markRight(d, m);
            return (
              <tr key={d.id} className={m ? (ok ? "is-on" : "is-bad") : ""}>
                <td className="nk-ltr">{d.name}</td>
                <td>
                  <div className="lb-row">
                    <Button size="sm" variant="ghost" aria-pressed={m === "ours"} onClick={() => setMarks({ ...marks, [d.id]: "ours" })}>{s.ours}</Button>
                    <Button size="sm" variant="ghost" aria-pressed={m === "check"} onClick={() => setMarks({ ...marks, [d.id]: "check" })}>{s.check}</Button>
                  </div>
                  {m && <span className="lb-note" role="status">{d.ours ? s.onList : s.notOnList}</span>}
                </td>
              </tr>
            );
          })}
        </tbody></table>
        <p className="lb-note">{s.marked(nf.format(right), nf.format(DEVICES.length))}</p>
      </div>
      <fieldset className="lb-panel" disabled={!allRight}>
        <legend><strong>{s.settings}</strong></legend>
        {!allRight && <p className="lb-note">{s.identifyFirst}</p>}
        <Segmented label={s.security} value={set.security} options={[["wpa2", "WPA2"], ["mixed", "WPA2/WPA3"], ["wpa3", "WPA3"]] as readonly (readonly [Security, string])[]} onChange={(v) => up({ security: v })} />
        <Segmented label={s.pass} value={set.wifiPass} options={[["weak", s.passWeak], ["words", s.passWords]]} onChange={(v) => up({ wifiPass: v })} />
        <Segmented label={s.wps} value={yn(set.wps)} options={onOff} onChange={(v) => up({ wps: v === "on" })} />
        <Segmented label={s.admin} value={set.admin} options={[["default", s.adminDefault], ["changed", s.adminChange]]} onChange={(v) => up({ admin: v })} />
        <Segmented label={s.firmware} value={set.firmware} options={[["old", s.fwOld], ["new", s.fwNew]]} onChange={(v) => up({ firmware: v })} />
        <Segmented label={s.remote} value={yn(set.remote)} options={onOff} onChange={(v) => up({ remote: v === "on" })} />
        <Segmented label={s.guest} value={yn(set.guest)} options={onOff} onChange={(v) => up(v === "on" ? { guest: true } : { guest: false, apart: false, tvOnGuest: false })} />
        {set.guest && <Segmented label={s.apart} value={yn(set.apart)} options={onOff} onChange={(v) => up({ apart: v === "on" })} />}
        {set.guest && <Segmented label={s.tv} value={set.tvOnGuest ? "guest" : "main"} options={[["main", s.mainNet], ["guest", s.guest]]} onChange={(v) => up({ tvOnGuest: v === "guest" })} />}
        <Segmented label={s.hide} value={yn(set.hideName)} options={onOff} onChange={(v) => up({ hideName: v === "on" })} />
        {set.hideName && <p className="lb-note">{s.hideNote}</p>}
      </fieldset>
      <div className="lb-panel" aria-live="polite">
        <p><strong>{s.doorsOpen}: <span className="nk-ltr">{nf.format(open.length)}</span></strong></p>
        {open.length === 0 ? <p>{s.doorsGone}</p> : <ul className="nk-legend">{DOORS.filter((d) => open.includes(d)).map((d) => <li key={d}>{doorText[d]}</li>)}</ul>}
        {after.rejoin.length > 0 && <p><strong>{s.rejoin}:</strong> <bdi className="nk-ltr">{after.rejoin.join(", ")}</bdi></p>}
        {after.dropped.length > 0 && <p><strong>{s.dropped}:</strong> <bdi className="nk-ltr">{after.dropped.join(", ")}</bdi></p>}
      </div>
      {ever.size === items.length && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(nf.format(ever.size), nf.format(items.length))} items={items.map(([id, name, desc]) => ({ id, name, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
