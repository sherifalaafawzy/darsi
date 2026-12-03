import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented, Slider, Stats } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../app-kit";
import type { LabProps } from "../../types";
import {
  ANDROID_DEFAULT, BUNDLE_DEFAULT, IPHONE_DEFAULT, SIZE_MB, MBPS_DOWN, type Build, type CameraMp,
  type Network, type ResizeTo, bundleShare, codebases, downloadSec, fileBytes, fileKb,
  meetsBuildGoal, meetsPhotoGoal, memoryMb, photoSize, reached, remindersOnIphone, totalPhones,
  uploadSec3g,
} from "./model";

const S = {
  en: {
    intro: "The club needs one app for 35 Android phones and 5 iPhones, then a receipt photo that is small enough to send. Compare three ways to build, and shrink a 12 MP photo without losing the details that matter.",
    tab: "Case", ways: "Three ways to build", photo: "A photo",
    android: "Android phones", iphone: "iPhones", network: "Network", net2g: "2G", net3g: "3G", net4g: "4G",
    bundle: "Bundle", bundleMb: (n: string) => `${n} MB`,
    offline: "Works offline", reminders: "Reminders when closed", yes: "On", no: "Off",
    build: "Build", native: "Native Android", flutter: "Flutter", web: "Web app",
    download: "Download on 3G", share: "Share of bundle", codebases: "Codebases", reached: "Reached",
    of: (a: string, b: string) => `${a} of ${b}`,
    sec: (n: string) => `${n} s`, pct: (n: string) => `${n}%`,
    reminderOk: "Reminders on every phone", reminderWeb: "Reminders on Android only",
    camera: "Camera", mp2: "2 MP", mp8: "8 MP", mp12: "12 MP",
    resize: "Resize", original: "Original", r1280: "1280", r640: "640", r320: "320",
    quality: "Quality", keepLoc: "Keep location",
    memory: "Memory to show it", file: "File size", upload: "Upload on 3G",
    mb: (n: string) => `${n} MB`, kb: (n: string) => `${n} KB`,
    pick: "Try a photo from this phone", picked: "The photo stays on this phone.",
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "Compare the three builds", l1d: "Set 35 Android phones, 5 iPhones, 3G and a 1,000 MB bundle, then press Native Android, Flutter and Web app in turn.",
    l2: "Offline and reminders", l2d: "Switch on Works offline and Reminders when closed, and see which build reaches every phone.",
    l3: "A photo that fits", l3d: "On A photo, resize a 12 MP shot to 1280 at quality 80, and turn Keep location off.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "Native Android is 3 MB, 12 s and 0.30% of the bundle, but it reaches only 35 phones. Flutter is 7 MB; the web app is 0.5 MB. Both reach all 40 from one codebase.",
    h2: "Flutter can remind every phone and works offline from one codebase. Native Android misses the five iPhones. A web app cannot reliably remind on iPhone when it is closed.",
    h3: "A 12 MP original needs 48 MB to show and 32 s to send. 1280 on the long side at quality 80 is about 154 KB, 1.2 s and 4.9 MB, with the location removed.",
    win: "The club can ship, and the receipt is light enough.",
    winBody: "Size was never the problem on a 1,000 MB bundle. Reach, reminders, and a photo that is small enough in memory and on the wire, are.",
    try1: "In Three ways to build, set Android phones to 35, iPhones to 5, Network to 3G and Bundle to 1,000 MB, switch on Works offline and Reminders when closed, then press Native Android, Flutter and Web app in turn and watch Download on 3G, Share of bundle, Codebases and Reached.",
    try2: "On the A photo tab, set Camera to 12 MP and Resize to Original; read Memory to show it, File size and Upload on 3G.",
    try3: "Set Resize to 1280 and Quality to 80, then turn Keep location off. Aim for under 200 KB, under 2 s on 3G and under 5 MB in memory, with the location removed.",
    takeaway: "Count what your users pay, not only what you pay. One Flutter codebase can reach every phone; a photo's memory depends only on the pixels, never on the quality setting, so resize first and strip the location before it leaves the phone.",
  },
  ar: {
    intro: "يحتاج النادي إلى تطبيق واحد لـ ٣٥ هاتف أندرويد و٥ هواتف آيفون، ثم إلى صورة إيصال صغيرة بما يكفي لإرسالها. قارن ثلاث طرق للبناء، وصغّر صورة بدقة ١٢ ميغابكسل دون أن تفقد التفاصيل المهمة.",
    tab: "الحالة", ways: "ثلاث طرق للبناء", photo: "صورة",
    android: "هواتف أندرويد", iphone: "هواتف آيفون", network: "الشبكة", net2g: "2G", net3g: "3G", net4g: "4G",
    bundle: "الباقة", bundleMb: (n: string) => `${n} ميغابايت`,
    offline: "يعمل دون إنترنت", reminders: "تذكيرات والتطبيق مغلق", yes: "تشغيل", no: "إيقاف",
    build: "البناء", native: "أندرويد أصلي", flutter: "Flutter", web: "تطبيق ويب",
    download: "التنزيل على 3G", share: "نسبة الباقة", codebases: "قواعد الكود", reached: "من يصل إليهم",
    of: (a: string, b: string) => `${a} من ${b}`,
    sec: (n: string) => `${n} ث`, pct: (n: string) => `${n}٪`,
    reminderOk: "التذكيرات على كل الهواتف", reminderWeb: "التذكيرات على أندرويد فقط",
    camera: "الكاميرا", mp2: "٢ ميغابكسل", mp8: "٨ ميغابكسل", mp12: "١٢ ميغابكسل",
    resize: "تغيير الحجم", original: "الأصلي", r1280: "١٢٨٠", r640: "٦٤٠", r320: "٣٢٠",
    quality: "الجودة", keepLoc: "احتفظ بالمكان",
    memory: "الذاكرة لعرضها", file: "حجم الملف", upload: "الرفع على الجيل الثالث",
    mb: (n: string) => `${n} ميغابايت`, kb: (n: string) => `${n} كيلوبايت`,
    pick: "جرّب صورة من هذا الهاتف", picked: "تبقى الصورة على هذا الهاتف.",
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "قارن البناءات الثلاثة", l1d: "اضبط ٣٥ هاتف أندرويد و٥ هواتف آيفون و3G وباقة ١٬٠٠٠ ميغابايت، ثم اضغط «أندرويد أصلي» و«Flutter» و«تطبيق ويب» بالتتابع.",
    l2: "دون إنترنت والتذكيرات", l2d: "شغّل «يعمل دون إنترنت» و«تذكيرات والتطبيق مغلق»، وانظر أي بناء يصل إلى كل الهواتف.",
    l3: "صورة بحجم مناسب", l3d: "في «صورة»، صغّر لقطة ١٢ ميغابكسل إلى ١٢٨٠ بجودة ٨٠، وأوقف «احتفظ بالمكان».",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "أندرويد الأصلي ٣ ميغابايت، ١٢ ث و٠٫٣٠٪ من الباقة، لكنه يصل إلى ٣٥ هاتفًا فقط. Flutter ٧ ميغابايت، وتطبيق الويب ٠٫٥ ميغابايت. وكلاهما يصل إلى الأربعين من قاعدة كود واحدة.",
    h2: "يستطيع Flutter تذكير كل الهواتف والعمل دون إنترنت من قاعدة كود واحدة. أندرويد الأصلي يُفوت هواتف الآيفون الخمسة. ولا يستطيع تطبيق الويب تذكير الآيفون بموثوقية عندما يكون مغلقًا.",
    h3: "الصورة الأصلية بدقة ١٢ ميغابكسل تحتاج ٤٨ ميغابايت للعرض و٣٢ ث للإرسال. ١٢٨٠ على الجانب الطويل بجودة ٨٠ نحو ١٥٤ كيلوبايت، و١٫٢ ث و٤٫٩ ميغابايت، مع حذف المكان.",
    win: "يمكن للنادي أن ينشر، والإيصال خفيف بما يكفي.",
    winBody: "الحجم لم يكن المشكلة على باقة ١٬٠٠٠ ميغابايت. الوصول والتذكيرات، وصورة خفيفة في الذاكرة وعلى الشبكة، هي ما يهم.",
    try1: "في «ثلاث طرق للبناء»، اضبط «هواتف أندرويد» على ٣٥ و«هواتف آيفون» على ٥ و«الشبكة» على 3G و«الباقة» على ١٬٠٠٠ ميغابايت، وشغّل «يعمل دون إنترنت» و«تذكيرات والتطبيق مغلق»، ثم اضغط «أندرويد أصلي» و«Flutter» و«تطبيق ويب» بالتتابع، وراقب «التنزيل على 3G» و«نسبة الباقة» و«قواعد الكود» و«من يصل إليهم».",
    try2: "في تبويب «صورة» اضبط «الكاميرا» على «١٢ ميغابكسل» و«تغيير الحجم» على «الأصلي»، واقرأ «الذاكرة لعرضها» و«حجم الملف» و«الرفع على الجيل الثالث».",
    try3: "اضبط «تغيير الحجم» على «١٢٨٠» و«الجودة» على «٨٠»، ثم أوقف «احتفظ بالمكان». هدفك أقل من ٢٠٠ كيلوبايت، وأقل من ثانيتين على الجيل الثالث، وأقل من ٥ ميغابايت في الذاكرة، مع حذف المكان.",
    takeaway: "احسب ما يدفعه مستخدموك، لا ما تدفعه أنت فقط. قاعدة Flutter واحدة تصل إلى كل الهواتف؛ وذاكرة الصورة تتوقف على البكسلات وحدها، لا على إعداد الجودة، فصغّر أولاً واحذف المكان قبل أن تغادر الصورة الهاتف.",
  },
} satisfies Strings<Record<string, unknown>>;

const pct = (share: number, nf: Intl.NumberFormat) => nf.format(Math.round(share * 10000) / 100);

export default function AppSize({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const nf = useMemo(() => numberFormat(lang, 2), [lang]);
  const n1 = useMemo(() => numberFormat(lang, 1), [lang]);
  const ni = useMemo(() => numberFormat(lang), [lang]);
  const [tab, setTab] = useState<"ways" | "photo">("ways");
  const [android, setAndroid] = useState(ANDROID_DEFAULT);
  const [iphone, setIphone] = useState(IPHONE_DEFAULT);
  const [network, setNetwork] = useState<Network>("3g");
  const [bundle, setBundle] = useState(BUNDLE_DEFAULT);
  const [offline, setOffline] = useState(false);
  const [reminders, setReminders] = useState(false);
  const [build, setBuild] = useState<Build>("native");
  const [saw, setSaw] = useState<Record<Build, boolean>>({ native: false, flutter: false, web: false });
  const [camera, setCamera] = useState<CameraMp>(12);
  const [resize, setResize] = useState<ResizeTo>("original");
  const [quality, setQuality] = useState(80);
  const [keepLoc, setKeepLoc] = useState(true);
  const [picked, setPicked] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const press = (b: Build) => { setBuild(b); setSaw((x) => ({ ...x, [b]: true })); };
  const official = android === ANDROID_DEFAULT && iphone === IPHONE_DEFAULT && network === "3g" && bundle === BUNDLE_DEFAULT;
  const size = SIZE_MB[build];
  const down = downloadSec(size, MBPS_DOWN[network]);
  const share = bundleShare(size, bundle);
  const who = reached(build, android, iphone);
  const all = totalPhones(android, iphone);
  const dim = photoSize(camera, resize);
  const mem = memoryMb(dim.w, dim.h);
  const bytes = fileBytes(dim.w, dim.h, quality, resize !== "original", camera);
  const kb = fileKb(bytes);
  const up = uploadSec3g(bytes);
  const photoOk = meetsPhotoGoal(mem, kb, up, keepLoc);
  const ever = useEver({
    l1: official && saw.native && saw.flutter && saw.web,
    l2: official && offline && reminders && (meetsBuildGoal("flutter", android, iphone, offline, reminders) && saw.flutter),
    l3: camera === 12 && photoOk,
  });
  const items = [["l1", s.l1, s.l1d, s.h1], ["l2", s.l2, s.l2d, s.h2], ["l3", s.l3, s.l3d, s.h3]] as const;
  const now = items.find(([id]) => !ever.has(id));
  const allDone = items.every(([id]) => ever.has(id));
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const reset = () => {
    setTab("ways"); setAndroid(ANDROID_DEFAULT); setIphone(IPHONE_DEFAULT); setNetwork("3g"); setBundle(BUNDLE_DEFAULT);
    setOffline(false); setReminders(false); setBuild("native"); setSaw({ native: false, flutter: false, web: false });
    setCamera(12); setResize("original"); setQuality(80); setKeepLoc(true); setPicked(false);
  };
  const onPick = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); setPicked(true); };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  };

  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <Segmented label={s.tab} value={tab} options={[["ways", s.ways], ["photo", s.photo]]} onChange={setTab} />
      {tab === "ways" ? (
        <>
          <Slider label={s.android} value={android} min={0} max={40} onChange={setAndroid} format={(v) => ni.format(v)} />
          <Slider label={s.iphone} value={iphone} min={0} max={20} onChange={setIphone} format={(v) => ni.format(v)} />
          <Segmented label={s.network} value={network} options={[["2g", s.net2g], ["3g", s.net3g], ["4g", s.net4g]]} onChange={setNetwork} />
          <Slider label={s.bundle} value={bundle} min={200} max={2000} step={50} onChange={setBundle} format={(v) => s.bundleMb(ni.format(v))} />
          <div className="lb-row">
            <Segmented label={s.offline} value={offline ? "on" : "off"} options={[["on", s.yes], ["off", s.no]]} onChange={(v) => setOffline(v === "on")} />
            <Segmented label={s.reminders} value={reminders ? "on" : "off"} options={[["on", s.yes], ["off", s.no]]} onChange={(v) => setReminders(v === "on")} />
          </div>
          <Segmented label={s.build} value={build} options={[["native", s.native], ["flutter", s.flutter], ["web", s.web]]} onChange={press} />
          <Stats items={[
            { label: s.download, value: s.sec(((r) => r % 1 === 0 ? ni.format(r) : n1.format(r))(Math.round(down * 10) / 10)) },
            { label: s.share, value: s.pct(pct(share, nf)) },
            { label: s.codebases, value: ni.format(codebases(build)) },
            { label: s.reached, value: s.of(ni.format(who), ni.format(all)) },
          ]} />
          {reminders && <p className="lb-note">{remindersOnIphone(build) ? s.reminderOk : s.reminderWeb}</p>}
        </>
      ) : (
        <>
          <Segmented label={s.camera} value={String(camera)} options={[["2", s.mp2], ["8", s.mp8], ["12", s.mp12]]} onChange={(v) => setCamera(Number(v) as CameraMp)} />
          <Segmented label={s.resize} value={String(resize)} options={[["original", s.original], ["1280", s.r1280], ["640", s.r640], ["320", s.r320]]} onChange={(v) => setResize(v === "original" ? "original" : Number(v) as ResizeTo)} />
          <Slider label={s.quality} value={quality} min={40} max={100} step={10} onChange={setQuality} format={(v) => ni.format(v)} />
          <Segmented label={s.keepLoc} value={keepLoc ? "on" : "off"} options={[["on", s.yes], ["off", s.no]]} onChange={(v) => setKeepLoc(v === "on")} />
          <Stats items={[
            { label: s.memory, value: s.mb(mem >= 10 ? ni.format(Math.round(mem)) : n1.format(Math.round(mem * 10) / 10)) },
            { label: s.file, value: kb >= 1000 ? s.mb(n1.format(Math.round((kb / 1000) * 10) / 10)) : s.kb(ni.format(Math.round(kb))) },
            { label: s.upload, value: s.sec(((r) => r % 1 === 0 ? ni.format(r) : n1.format(r))(Math.round(up * 10) / 10)) },
          ]} />
          <div className="lb-row">
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onPick(e.target.files?.[0])} />
            <Button size="sm" variant="secondary" onClick={() => fileRef.current?.click()}>{s.pick}</Button>
            {picked && <span className="lb-note">{s.picked}</span>}
          </div>
        </>
      )}
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(ni.format(ever.size), ni.format(items.length))} items={items.map(([id, name, desc]) => ({ id, name, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
