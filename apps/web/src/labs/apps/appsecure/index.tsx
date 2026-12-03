import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented, Stats } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../app-kit";
import type { LabProps } from "../../types";
import {
  FINDINGS, GROUPS, START, TESTED_GROUPS,
  type FindingId, type Group, type SecureState,
  allAudited, applyOfficialFix, checklistMatches, hiddenKeyFailsCode, meetsGoal,
  nextOfficialFix, openFindings, zeroOpen,
} from "./model";

const S = {
  en: {
    intro: "The club's first build leaks an API key, a backup token, a phone number in a log, an http:// login and a receipt on the recents screen. Audit them, take the secret out of the app, and tick only the MASVS groups you actually tested.",
    case: "The club's first build",
    view: "View", audit: "Audit", masvs: "MASVS checklist",
    found: "Found", open: "Open", fixed: "Fixed",
    fKey: "API key in source", fToken: "token in backup", fPhone: "phone number in the log",
    fHttp: "http:// login", fReceipt: "receipt on the recents screen",
    fix: "Fix", hide: "Hide the key in a different file",
    openN: "Open findings", ticks: "Checklist",
    match: "Matches the tests", yes: "yes", no: "no",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Open Audit", l1d: "Tick every finding: the key, the token, the phone number, the http:// login and the receipt.",
    l2: "Fix in order", l2d: "Press Fix: move the key to the server, force HTTPS, exclude the token from backup, strip numbers from logs, and mark the receipt screen secure.",
    l3: "A matching checklist", l3d: "Tick CODE, STORAGE, NETWORK, PLATFORM and PRIVACY only. Notice that hiding the key in a different file still fails CODE.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Open Audit and tick all five findings. Until they are ticked, you have not actually run those checks, so the MASVS boxes must stay empty.",
    h2: "Press Fix in this official order: move the key to the server, force HTTPS, exclude the token from backup, strip numbers from logs, and mark the receipt screen secure. Hiding the key in a different file still leaves CODE open.",
    h3: "Tick CODE, STORAGE, NETWORK, PLATFORM and PRIVACY — the groups you ran. CRYPTO, AUTH and RESILIENCE were not tested, so leave them off. A checklist that matches the tests is the goal, not a list of assumptions.",
    win: "Zero open findings, and the checklist matches the tests.",
    winBody: "The key left the app. Tokens stay out of backups, numbers out of logs, logins on HTTPS, and the receipt screen is marked secure.",
    try1: "In The club's first build, open Audit and tick every finding: the API key in source, the token in backup, the phone number in the log, the http:// login, and the receipt on the recents screen.",
    try2: "Press Fix in this order: move the key to the server, force HTTPS, exclude the token from backup, strip numbers from logs, and mark the receipt screen secure.",
    try3: "Open the MASVS checklist and tick CODE, STORAGE, NETWORK, PLATFORM and PRIVACY only for the checks you ran. Aim for zero open findings. Notice that hiding the key in a different file still fails the CODE check.",
    takeaway: "If the app can use a secret, someone can extract it. Take secrets out of the app, and tick a checklist only for the checks you actually ran.",
  },
  ar: {
    intro: "البناء الأول للنادي يسرّب مفتاح واجهة، ورمزًا في النسخ الاحتياطي، ورقم هاتف في السجل، ودخولًا عبر http://، وإيصالًا في شاشة التطبيقات الأخيرة. دقّقها، وأخرج السر من التطبيق، وعلّم مجموعات MASVS التي اختبرتها فعلًا فقط.",
    case: "البناء الأول للنادي",
    view: "العرض", audit: "التدقيق", masvs: "قائمة MASVS",
    found: "موجودة", open: "مفتوحة", fixed: "أُصلحت",
    fKey: "مفتاح الواجهة في المصدر", fToken: "الرمز في النسخ الاحتياطي", fPhone: "رقم الهاتف في السجل",
    fHttp: "الدخول عبر http://", fReceipt: "الإيصال في شاشة التطبيقات الأخيرة",
    fix: "أصلح", hide: "أخفِ المفتاح في ملف آخر",
    openN: "نتائج مفتوحة", ticks: "القائمة",
    match: "تطابق الاختبارات", yes: "نعم", no: "لا",
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "افتح التدقيق", l1d: "علّم كل نتيجة: المفتاح، والرمز، ورقم الهاتف، والدخول عبر http://، والإيصال.",
    l2: "أصلح بالترتيب", l2d: "اضغط «أصلح»: انقل المفتاح إلى الخادم، وافرض HTTPS، واستثنِ الرمز من النسخ الاحتياطي، واحذف الأرقام من السجلات، وعلّم شاشة الإيصال آمنة.",
    l3: "قائمة مطابقة", l3d: "علّم CODE وSTORAGE وNETWORK وPLATFORM وPRIVACY فقط. لاحظ أن إخفاء المفتاح في ملف آخر ما زال يفشل فحص CODE.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "افتح «التدقيق» وعلّم النتائج الخمس كلها. وما دامت غير معلَّمة فأنت لم تُجرِ تلك الفحوص، لذا يجب أن تبقى مربعات MASVS فارغة.",
    h2: "اضغط «أصلح» بهذا الترتيب الرسمي: انقل المفتاح إلى الخادم، وافرض HTTPS، واستثنِ الرمز من النسخ الاحتياطي، واحذف الأرقام من السجلات، وعلّم شاشة الإيصال آمنة. إخفاء المفتاح في ملف آخر يترك فحص CODE مفتوحًا.",
    h3: "علّم CODE وSTORAGE وNETWORK وPLATFORM وPRIVACY — المجموعات التي أجريتها. CRYPTO وAUTH وRESILIENCE لم تُختبر، فاتركها. الهدف قائمة تطابق الاختبارات، لا الافتراضات.",
    win: "صفر نتائج مفتوحة، والقائمة تطابق الاختبارات.",
    winBody: "غادر المفتاح التطبيق. الرموز خارج النسخ الاحتياطي، والأرقام خارج السجلات، والدخول عبر HTTPS، وشاشة الإيصال معلَّمة آمنة.",
    try1: "في «البناء الأول للنادي»، افتح «التدقيق» وعلّم كل نتيجة: مفتاح الواجهة في المصدر، والرمز في النسخ الاحتياطي، ورقم الهاتف في السجل، والدخول عبر http://، والإيصال في شاشة التطبيقات الأخيرة.",
    try2: "اضغط «أصلح» بهذا الترتيب: انقل المفتاح إلى الخادم، وافرض HTTPS، واستثنِ الرمز من النسخ الاحتياطي، واحذف الأرقام من السجلات، وعلّم شاشة الإيصال آمنة.",
    try3: "افتح قائمة MASVS وعلّم CODE وSTORAGE وNETWORK وPLATFORM وPRIVACY فقط للفحوص التي أجريتها. اهدف إلى صفر نتائج مفتوحة. لاحظ أن إخفاء المفتاح في ملف آخر يظل يفشل فحص CODE.",
    takeaway: "إذا كان التطبيق يستطيع استخدام سرّ، يستطيع أحد أن يستخرجه. أخرج الأسرار من التطبيق، وعلّم في القائمة فقط ما اختبرته فعلًا.",
  },
} satisfies Strings<Record<string, unknown>>;

export default function AppSecureLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const ni = useMemo(() => numberFormat(lang), [lang]);
  const [state, setState] = useState<SecureState>(START);
  const [view, setView] = useState<"audit" | "masvs">("audit");
  const [sawHide, setSawHide] = useState(false);
  const open = openFindings(state);
  const next = nextOfficialFix(state);
  const goal = meetsGoal(state);
  const ever = useEver({
    l1: allAudited(state),
    l2: allAudited(state) && zeroOpen(state),
    l3: goal && sawHide,
  });
  const items = [["l1", s.l1, s.l1d, s.h1], ["l2", s.l2, s.l2d, s.h2], ["l3", s.l3, s.l3d, s.h3]] as const;
  const now = items.find(([id]) => !ever.has(id));
  const allDone = items.every(([id]) => ever.has(id));
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  useEffect(() => { if (hiddenKeyFailsCode(state)) setSawHide(true); }, [state]);
  const reset = () => { setState(START); setView("audit"); setSawHide(false); };
  const toggleFound = (id: FindingId) => setState((prev) => ({ ...prev, audited: { ...prev.audited, [id]: !prev.audited[id] } }));
  const toggleGroup = (g: Group) => setState((prev) => ({ ...prev, ticked: prev.ticked.includes(g) ? prev.ticked.filter((x) => x !== g) : [...prev.ticked, g] }));
  const names: Record<FindingId, string> = { key: s.fKey, token: s.fToken, phone: s.fPhone, http: s.fHttp, receipt: s.fReceipt };
  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <p className="lb-note">{s.case}</p>
      <Segmented label={s.view} value={view} options={[["audit", s.audit], ["masvs", s.masvs]]} onChange={setView} />
      {view === "audit" && (
        <>
          <table className="ak-table">
            <thead><tr><th>{s.found}</th><th></th><th></th></tr></thead>
            <tbody>
              {FINDINGS.map((f) => {
                const isOpen = open.includes(f.id);
                return (
                  <tr key={f.id} className={isOpen ? "is-bad" : "is-on"}>
                    <td>
                      <label className="lb-row" style={{ gap: 8 }}>
                        <input type="checkbox" checked={state.audited[f.id]} onChange={() => toggleFound(f.id)} />
                        {names[f.id]}
                      </label>
                    </td>
                    <td>{f.group}</td>
                    <td>{isOpen ? s.open : s.fixed}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="lb-row">
            <Button size="sm" onClick={() => next && setState((prev) => applyOfficialFix(prev, next))} disabled={!next}>{s.fix}</Button>
            <Button size="sm" variant="ghost" onClick={() => { setState((prev) => ({ ...prev, keyFix: "hide" })); setSawHide(true); }}>{s.hide}</Button>
          </div>
        </>
      )}
      {view === "masvs" && (
        <ul className="ak-form">
          {GROUPS.map((g) => (
            <li key={g}>
              <label>
                <input type="checkbox" checked={state.ticked.includes(g)} onChange={() => toggleGroup(g)} />
                {" "}{g}{TESTED_GROUPS.includes(g) && allAudited(state) ? "" : ""}
              </label>
            </li>
          ))}
        </ul>
      )}
      <Stats items={[
        { label: s.openN, value: ni.format(open.length) },
        { label: s.ticks, value: ni.format(state.ticked.length) },
        { label: s.match, value: checklistMatches(state) ? s.yes : s.no },
      ]} />
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(ni.format(ever.size), ni.format(items.length))} items={items.map(([id, name, desc]) => ({ id, name, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
