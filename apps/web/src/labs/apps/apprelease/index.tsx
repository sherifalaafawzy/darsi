import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented, Stats } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../app-kit";
import type { LabProps } from "../../types";
import {
  type Build, closedTestingBlocked, formHonest, freeAfterInstall, meetsGoal,
  startupS, uploadSize, youssefDownload,
} from "./model";

const S = {
  en: {
    intro: "Youssef has 120 MB free. A fat APK is 87 MB; an app bundle can send his phone 32 MB, and the first useful frame can drop from 4.8 s to 1.3 s. Then tell the truth on the Data safety form before closed testing.",
    case: "Ready to ship?",
    tab: "Section", buildTab: "Build", startTab: "Start-up", dataTab: "Data safety",
    build: "Build", apk: "Fat APK", bundle: "App bundle",
    defer: "Defer model", photos: "Photos", fonts: "Fonts",
    mb6: "6 MB", mb3: "3 MB", mb2: "2 MB",
    on: "On", off: "Off",
    upload: "Upload size", download: "Youssef's download", free: "Free after install",
    loadModel: "Load model first", decode: "Decode full photos", frame: "First useful frame",
    addresses: "Delivery addresses", phones: "Phone numbers", crash: "Crash reporter", listed: "Listed on the form",
    noData: "No data collected", closed: "Closed testing",
    blocked: "Closed testing is blocked: the form does not match what the app sends.",
    allowed: "Closed testing can start.",
    mb: (n: string) => `${n} MB`,
    sec: (n: string) => `${n} s`,
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Read the fat APK", l1d: "Set Build to Fat APK and read Upload size, Youssef's download and Free after install on a 120 MB phone.",
    l2: "Shrink the download and start-up", l2d: "Switch to App bundle, defer the model, set Photos and Fonts to 2 MB, then turn off Load model first and Decode full photos.",
    l3: "An honest form", l3d: "List addresses, phone numbers and the crash reporter, then press Closed testing. “No data collected” while the crash reporter is on is blocked.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "A fat APK is 22 × 3 + 6 + 6 + 3 + 6 = 87 MB. Youssef has 120 MB free, so only 33 MB would remain, and upload and download are the same file.",
    h2: "An app bundle still uploads 87 MB, but Play sends Youssef 43 MB (22 + 15 + 6). Defer the model and shrink photos and fonts to 2 MB: 32 MB. Start-up is 1.3 + 1.9 + 1.6 = 4.8 s before, and 1.3 s when the first screen is the list from the local database.",
    h3: "Closed, open and production tracks need a Data safety form. List addresses, phone numbers and the crash reporter. Ticking “No data collected” while the crash reporter is on blocks Closed testing.",
    win: "Small enough to install, fast enough to open, and honest on the form.",
    winBody: "Youssef downloads 32 MB, sees the list in 1.3 s, and the form matches what the app really sends.",
    try1: "Set Build to Fat APK and read Upload size, Youssef's download and Free after install on a 120 MB phone.",
    try2: "Switch to App bundle, then turn on Defer model, set Photos to 2 MB and Fonts to 2 MB, and watch the download fall to 32 MB. Open Start-up and turn off Load model first and Decode full photos: first useful frame should drop from 4.8 s to 1.3 s.",
    try3: "Open Data safety, list addresses, phone numbers and the crash reporter, and only then press Closed testing. Notice that ticking No data collected while the crash reporter is on blocks closed testing.",
    takeaway: "People download a slice of the bundle, not the file you upload. Ship small, start on a useful frame, and say honestly what you collect — including what your crash reporter sends.",
  },
  ar: {
    intro: "يوسف لديه ١٢٠ ميغابايت فارغة. الـ APK السمين ٨٧ ميغابايت؛ وحزمة التطبيق يمكن أن ترسل إلى هاتفه ٣٢ ميغابايت، ويمكن أن ينخفض أول إطار مفيد من ٤٫٨ ث إلى ١٫٣ ث. ثم اصدق في نموذج أمان البيانات قبل الاختبار المغلق.",
    case: "جاهز للنشر؟",
    tab: "القسم", buildTab: "البناء", startTab: "بدء التشغيل", dataTab: "أمان البيانات",
    build: "البناء", apk: "APK سمين", bundle: "حزمة تطبيق",
    defer: "أجّل النموذج", photos: "الصور", fonts: "الخطوط",
    mb6: "٦ ميغابايت", mb3: "٣ ميغابايت", mb2: "٢ ميغابايت",
    on: "تشغيل", off: "إيقاف",
    upload: "حجم الرفع", download: "تنزيل يوسف", free: "المتبقي بعد التثبيت",
    loadModel: "حمّل النموذج أولًا", decode: "فك الصور الكاملة", frame: "أول إطار مفيد",
    addresses: "عناوين التوصيل", phones: "أرقام الهواتف", crash: "مبلّغ الأعطال", listed: "مذكور في النموذج",
    noData: "لا تُجمع بيانات", closed: "اختبار مغلق",
    blocked: "الاختبار المغلق ممنوع: النموذج لا يطابق ما يرسله التطبيق.",
    allowed: "يمكن بدء الاختبار المغلق.",
    mb: (n: string) => `${n} ميغابايت`,
    sec: (n: string) => `${n} ث`,
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "اقرأ الـ APK السمين", l1d: "اضبط «البناء» على «APK سمين» واقرأ حجم الرفع وتنزيل يوسف والمتبقي بعد التثبيت على هاتف بـ١٢٠ ميغابايت.",
    l2: "صغّر التنزيل وبدء التشغيل", l2d: "انتقل إلى «حزمة تطبيق»، وأجّل النموذج، واضبط الصور والخطوط على ٢ ميغابايت، ثم أوقف «حمّل النموذج أولًا» و«فك الصور الكاملة».",
    l3: "نموذج صادق", l3d: "اذكر العناوين وأرقام الهواتف ومبلّغ الأعطال، ثم اضغط «اختبار مغلق». تعليم «لا تُجمع بيانات» ومبلّغ الأعطال شغال يمنع الاختبار.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "الـ APK السمين هو ٢٢ × ٣ + ٦ + ٦ + ٣ + ٦ = ٨٧ ميغابايت. لدى يوسف ١٢٠ ميغابايت فارغة، فيتبقى ٣٣ فقط، والرفع والتنزيل الملف نفسه.",
    h2: "حزمة التطبيق ما زالت تُرفع بـ٨٧ ميغابايت، لكن المتجر يرسل ليوسف ٤٣ ميغابايت (٢٢ + ١٥ + ٦). أجّل النموذج وصغّر الصور والخطوط إلى ٢ ميغابايت: ٣٢ ميغابايت. بدء التشغيل ١٫٣ + ١٫٩ + ١٫٦ = ٤٫٨ ث قبلًا، و١٫٣ ث عندما تكون الشاشة الأولى القائمة من قاعدة البيانات المحلية.",
    h3: "مسارات الاختبار المغلق والمفتوح والإنتاج تحتاج نموذج أمان البيانات. اذكر العناوين وأرقام الهواتف ومبلّغ الأعطال. تعليم «لا تُجمع بيانات» ومبلّغ الأعطال شغال يمنع الاختبار المغلق.",
    win: "صغير بما يكفي للتثبيت، وسريع بما يكفي للفتح، وصادق في النموذج.",
    winBody: "يوسف ينزّل ٣٢ ميغابايت، ويرى القائمة في ١٫٣ ث، والنموذج يطابق ما يرسله التطبيق فعلًا.",
    try1: "اضبط «البناء» على «APK سمين» واقرأ «حجم الرفع» و«تنزيل يوسف» و«المتبقي بعد التثبيت» على هاتف بـ١٢٠ ميغابايت.",
    try2: "انتقل إلى «حزمة تطبيق»، ثم شغّل «أجّل النموذج»، واضبط «الصور» على ٢ ميغابايت و«الخطوط» على ٢ ميغابايت، وراقب التنزيل وهو ينخفض إلى ٣٢ ميغابايت. افتح «بدء التشغيل» وأوقف «حمّل النموذج أولًا» و«فك الصور الكاملة»: ينبغي أن ينخفض أول إطار مفيد من ٤٫٨ ث إلى ١٫٣ ث.",
    try3: "افتح «أمان البيانات»، واذكر العناوين وأرقام الهواتف ومبلّغ الأعطال، وبعد ذلك فقط اضغط «اختبار مغلق». لاحظ أن تعليم «لا تُجمع بيانات» بينما مبلّغ الأعطال شغال يمنع الاختبار المغلق.",
    takeaway: "الناس ينزّلون شريحة من الحزمة، لا الملف الذي ترفعه. أصدر صغيرًا، وابدأ بإطار مفيد، وقل بصدق ما تجمعه — بما فيه ما يرسله مبلّغ الأعطال.",
  },
} satisfies Strings<Record<string, unknown>>;

export default function AppReleaseLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const ni = useMemo(() => numberFormat(lang), [lang]);
  const n1 = useMemo(() => numberFormat(lang, 1), [lang]);
  const [tab, setTab] = useState<"build" | "start" | "data">("build");
  const [build, setBuild] = useState<Build>("apk");
  const [defer, setDefer] = useState(false);
  const [photoMb, setPhotoMb] = useState(6);
  const [fontMb, setFontMb] = useState(3);
  const [loadModel, setLoadModel] = useState(true);
  const [decodePhotos, setDecodePhotos] = useState(true);
  const [addresses, setAddresses] = useState(false);
  const [phones, setPhones] = useState(false);
  const [crashReporter] = useState(true);
  const [crashListed, setCrashListed] = useState(false);
  const [noData, setNoData] = useState(false);
  const [closedPressed, setClosedPressed] = useState(false);
  const [sawBlocked, setSawBlocked] = useState(false);
  const download = youssefDownload(build, defer, photoMb, fontMb);
  const upload = uploadSize(build);
  const free = freeAfterInstall(download);
  const start = startupS(loadModel, decodePhotos);
  const honest = formHonest({ addresses, phones, crashReporter, crashListed, noData });
  const blocked = closedTestingBlocked({ crashReporter, noData, honest });
  const goalOpts = { build, modelDeferred: defer, photoMb, fontMb, loadModel, decodePhotos, addresses, phones, crashReporter, crashListed, noData, closedPressed };
  const goal = meetsGoal(goalOpts);
  const ever = useEver({
    l1: build === "apk",
    l2: build === "bundle" && defer && photoMb === 2 && fontMb === 2 && !loadModel && !decodePhotos,
    l3: goal && sawBlocked,
  });
  const items = [["l1", s.l1, s.l1d, s.h1], ["l2", s.l2, s.l2d, s.h2], ["l3", s.l3, s.l3d, s.h3]] as const;
  const now = items.find(([id]) => !ever.has(id));
  const allDone = items.every(([id]) => ever.has(id));
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const reset = () => {
    setTab("build"); setBuild("apk"); setDefer(false); setPhotoMb(6); setFontMb(3);
    setLoadModel(true); setDecodePhotos(true); setAddresses(false); setPhones(false);
    setCrashListed(false); setNoData(false); setClosedPressed(false); setSawBlocked(false);
  };
  const tryClosed = () => {
    if (blocked) { setSawBlocked(true); setClosedPressed(false); }
    else { setClosedPressed(true); }
  };
  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <p className="lb-note">{s.case}</p>
      <Segmented label={s.tab} value={tab} options={[["build", s.buildTab], ["start", s.startTab], ["data", s.dataTab]]} onChange={setTab} />
      {tab === "build" && (
        <>
          <Segmented label={s.build} value={build} options={[["apk", s.apk], ["bundle", s.bundle]]} onChange={setBuild} />
          <Segmented label={s.defer} value={defer ? "on" : "off"} options={[["on", s.on], ["off", s.off]]} onChange={(v) => setDefer(v === "on")} />
          <div className="lb-row">
            <Segmented label={s.photos} value={String(photoMb)} options={[["6", s.mb6], ["2", s.mb2]]} onChange={(v) => setPhotoMb(Number(v))} />
            <Segmented label={s.fonts} value={String(fontMb)} options={[["3", s.mb3], ["2", s.mb2]]} onChange={(v) => setFontMb(Number(v))} />
          </div>
        </>
      )}
      {tab === "start" && (
        <div className="lb-row">
          <Segmented label={s.loadModel} value={loadModel ? "on" : "off"} options={[["on", s.on], ["off", s.off]]} onChange={(v) => setLoadModel(v === "on")} />
          <Segmented label={s.decode} value={decodePhotos ? "on" : "off"} options={[["on", s.on], ["off", s.off]]} onChange={(v) => setDecodePhotos(v === "on")} />
        </div>
      )}
      {tab === "data" && (
        <ul className="ak-form">
          <li><label><input type="checkbox" checked={addresses} onChange={() => setAddresses((x) => !x)} /> {s.addresses}</label></li>
          <li><label><input type="checkbox" checked={phones} onChange={() => setPhones((x) => !x)} /> {s.phones}</label></li>
          <li><label><input type="checkbox" checked={crashListed} onChange={() => setCrashListed((x) => !x)} /> {s.crash}: {s.listed}</label></li>
          <li><label><input type="checkbox" checked={noData} onChange={() => setNoData((x) => !x)} /> {s.noData}</label></li>
        </ul>
      )}
      <Stats items={[
        { label: s.upload, value: s.mb(ni.format(upload)) },
        { label: s.download, value: s.mb(ni.format(download)) },
        { label: s.free, value: s.mb(ni.format(free)) },
        { label: s.frame, value: s.sec(n1.format(start)) },
      ]} />
      {tab === "data" && (
        <>
          <Button size="sm" onClick={tryClosed}>{s.closed}</Button>
          <p className={`ak-result ${blocked ? "is-bad" : closedPressed ? "is-ok" : ""}`}>{blocked ? s.blocked : closedPressed ? s.allowed : s.crash}</p>
        </>
      )}
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(ni.format(ever.size), ni.format(items.length))} items={items.map(([id, name, desc]) => ({ id, name, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
