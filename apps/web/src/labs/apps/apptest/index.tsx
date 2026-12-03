import { useEffect, useMemo, useState } from "react";
import { Button } from "@darsi/design-system";
import { useI18n } from "../../../i18n";
import { LabShell } from "../../kit/LabShell";
import { Segmented, Stats } from "../../kit/controls";
import { useS, type Strings } from "../../kit/strings";
import { Hint, Levels, numberFormat, useEver, Win } from "../../app-kit";
import type { LabProps } from "../../types";
import {
  EMULATOR_MS, type Machine, type Verdict, type Wait,
  bugCaught, bugShipped, meetsGoal, saveAtMs, testVerdict,
} from "./model";

const S = {
  en: {
    intro: "The first “Saved” test waits 300 ms. It is green on a fast laptop and red on a CI emulator at 800 ms. Don't skip it: wait for Saved, give the test a fake repository, and catch a broken button.",
    case: "Mark as delivered",
    machine: "Machine", laptop: "Fast laptop", emulator: "CI emulator",
    wait: "Wait", w300: "Wait 300 ms", w2000: "Wait 2,000 ms", wSaved: "Wait for Saved (2,000 ms timeout)", pump: "pumpAndSettle",
    fake: "Fake repository", spinner: "Never-ending spinner", broken: "Break the button",
    on: "On", off: "Off",
    run: "Run the suite", skip: "Skip test", unskip: "Include test",
    result: "Result", saved: "Saved at", shipped: "Outbox bug",
    green: "green", red: "red", skipped: "skipped",
    never: "never", slipped: "slipped into the release", caught: "caught", none: "not in this run",
    ms: (n: string) => `${n} ms`,
    levels: "Levels", progress: (a: string, b: string) => `${a} of ${b} done`,
    l1: "A flaky wait", l1d: "Run with Wait 300 ms on the Fast laptop, then on the CI emulator.",
    l2: "A skipped test", l2d: "Press Skip test and watch the outbox bug slip into the release.",
    l3: "Wait for Saved", l3d: "Choose Wait for Saved, turn Fake repository on, run on both machines, then break the button and catch the bug.",
    hint: "Show a hint", hideHint: "Hide the hint",
    h1: "On a fast laptop the save finishes in 180 ms, under the 300 ms wait, so the test is green. On the CI emulator it takes 800 ms, so the same test turns red.",
    h2: "A skipped test is not a test. Press Skip test and the outbox bug — the button did not wait for the outbox — slips into the release.",
    h3: "Wait for Saved with a 2,000 ms timeout, and turn Fake repository on so the save finishes at once. Both machines stay green. Then turn Break the button on: the save never comes, and the test turns red. A fixed 2,000 ms wait still fails if you later add a spinner and use pumpAndSettle.",
    win: "A green suite on the emulator, and the outbox bug was caught.",
    winBody: "Wait for the thing you mean, with a timeout, or give the test a fake that finishes at once. Don't skip a flaky test — fix the race.",
    try1: "Run the suite with Wait 300 ms on the Fast laptop machine: the test is green. Switch the machine to CI emulator and run it again: it turns red at 800 ms.",
    try2: "Press Skip test and watch the outbox bug slip into the release.",
    try3: "Choose Wait for Saved (2,000 ms timeout), turn Fake repository on, and run on both machines: both stay green, and the outbox bug is caught when you break the button.",
    takeaway: "A skipped test is not a test, and “it works on my phone” is not CI. Wait for Saved, or use a fake, and run the suite on every change.",
  },
  ar: {
    intro: "أول اختبار لـ «Saved» ينتظر ٣٠٠ ميلي ثانية. هو أخضر على حاسوب سريع وأحمر على محاكي التكامل المستمر عند ٨٠٠ ميلي ثانية. لا تتجاوزه: انتظر Saved، وأعطِ الاختبار مستودعًا بديلًا، والتقط زرًا معطّلًا.",
    case: "علّمها مُسلَّمة",
    machine: "الجهاز", laptop: "الحاسوب السريع", emulator: "محاكي التكامل المستمر",
    wait: "الانتظار", w300: "انتظر ٣٠٠ ميلي ثانية", w2000: "انتظر ٢٬٠٠٠ ميلي ثانية", wSaved: "انتظر Saved (مهلة ٢٬٠٠٠ ميلي ثانية)", pump: "pumpAndSettle",
    fake: "مستودع بديل", spinner: "مؤشر لا يستقر", broken: "عطّل الزر",
    on: "تشغيل", off: "إيقاف",
    run: "شغّل المجموعة", skip: "تجاوز الاختبار", unskip: "أدرج الاختبار",
    result: "النتيجة", saved: "حُفظ عند", shipped: "خطأ الصندوق",
    green: "أخضر", red: "أحمر", skipped: "متجاوز",
    never: "لا يأتي", slipped: "تسلل إلى الإصدار", caught: "التُقط", none: "ليس في هذه الجولة",
    ms: (n: string) => `${n} ميلي ثانية`,
    levels: "المستويات", progress: (a: string, b: string) => `أُنجز ${a} من ${b}`,
    l1: "انتظار متذبذب", l1d: "شغّل «انتظر ٣٠٠ ميلي ثانية» على الحاسوب السريع، ثم على محاكي التكامل المستمر.",
    l2: "اختبار متجاوز", l2d: "اضغط «تجاوز الاختبار» وراقب خطأ الصندوق وهو يتسلل إلى الإصدار.",
    l3: "انتظر Saved", l3d: "اختر «انتظر Saved»، وشغّل «مستودع بديل»، وشغّل على الجهازين، ثم عطّل الزر والتقط الخطأ.",
    hint: "أظهر تلميحًا", hideHint: "أخفِ التلميح",
    h1: "على الحاسوب السريع ينتهي الحفظ في ١٨٠ ميلي ثانية، تحت انتظار ٣٠٠، فالاختبار أخضر. على المحاكي يستغرق ٨٠٠ ميلي ثانية، فيصبح الاختبار نفسه أحمر.",
    h2: "اختبار متجاوز ليس اختبارًا. اضغط «تجاوز الاختبار» فيتسلل خطأ الصندوق — الزر لم ينتظر صندوق الصادر — إلى الإصدار.",
    h3: "انتظر Saved بمهلة ٢٬٠٠٠ ميلي ثانية، وشغّل «مستودع بديل» حتى ينتهي الحفظ فورًا. الجهازان يبقيان أخضرين. ثم شغّل «عطّل الزر»: الحفظ لا يأتي، ويصبح الاختبار أحمر. انتظار ثابت بـ٢٬٠٠٠ ميلي ثانية يفشل أيضًا إن أضفت مؤشرًا واستخدمت pumpAndSettle.",
    win: "مجموعة خضراء على المحاكي، والتُقط خطأ الصندوق.",
    winBody: "انتظر الشيء الذي تعنيه، مع مهلة، أو أعطِ الاختبار بديلًا ينتهي فورًا. لا تتجاوز اختبارًا متذبذبًا — أصلح السباق.",
    try1: "شغّل المجموعة بخيار «انتظر ٣٠٠ ميلي ثانية» على جهاز «الحاسوب السريع»: الاختبار أخضر. انتقل إلى «محاكي التكامل المستمر» وشغّله مجددًا: يصبح أحمر عند ٨٠٠ ميلي ثانية.",
    try2: "اضغط «تجاوز الاختبار» وراقب خطأ الصندوق وهو يتسلل إلى الإصدار.",
    try3: "اختر «انتظر Saved (مهلة ٢٬٠٠٠ ميلي ثانية)»، وشغّل «مستودع بديل»، وشغّل على الجهازين: يبقيان أخضرين، ويُلتقط خطأ الصندوق حين تعطّل الزر.",
    takeaway: "اختبار متجاوز ليس اختبارًا، و«يعمل على هاتفي» ليس تكاملًا مستمرًا. انتظر Saved، أو استخدم بديلًا، وشغّل المجموعة مع كل تغيير.",
  },
} satisfies Strings<Record<string, unknown>>;

export default function AppTestLab({ meta, onDone }: LabProps) {
  const s = useS(S);
  const { lang } = useI18n();
  const ni = useMemo(() => numberFormat(lang), [lang]);
  const [machine, setMachine] = useState<Machine>("laptop");
  const [wait, setWait] = useState<Wait>("fixed300");
  const [fakeRepo, setFakeRepo] = useState(false);
  const [spinner, setSpinner] = useState(false);
  const [broken, setBroken] = useState(false);
  const [skip, setSkip] = useState(false);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [sawLaptop, setSawLaptop] = useState(false);
  const [sawEmuRed, setSawEmuRed] = useState(false);
  const [sawSkip, setSawSkip] = useState(false);
  const [seenCaught, setSeenCaught] = useState(false);
  const opts = { machine, wait, fakeRepo, broken, skip, spinner };
  const run = () => {
    const v = testVerdict(opts);
    setVerdict(v);
    if (machine === "laptop" && wait === "fixed300" && v === "green") setSawLaptop(true);
    if (machine === "emulator" && wait === "fixed300" && v === "red") setSawEmuRed(true);
    if (v === "skipped") setSawSkip(true);
    if (bugCaught(broken, v)) setSeenCaught(true);
  };
  const saved = saveAtMs(machine, fakeRepo, broken);
  const shipped = verdict != null && (verdict === "skipped" || bugShipped(broken, verdict));
  const caught = verdict != null && bugCaught(broken, verdict);
  const goal = meetsGoal({ wait, fakeRepo, skip, spinner, seenCaught });
  const ever = useEver({ l1: sawLaptop && sawEmuRed, l2: sawSkip, l3: goal });
  const items = [["l1", s.l1, s.l1d, s.h1], ["l2", s.l2, s.l2d, s.h2], ["l3", s.l3, s.l3d, s.h3]] as const;
  const now = items.find(([id]) => !ever.has(id));
  const allDone = items.every(([id]) => ever.has(id));
  useEffect(() => { if (allDone) onDone?.(); }, [allDone, onDone]);
  const reset = () => {
    setMachine("laptop"); setWait("fixed300"); setFakeRepo(false); setSpinner(false); setBroken(false);
    setSkip(false); setVerdict(null); setSawLaptop(false); setSawEmuRed(false); setSawSkip(false); setSeenCaught(false);
  };
  const resultWord = verdict === "green" ? s.green : verdict === "red" ? s.red : verdict === "skipped" ? s.skipped : "—";
  const resultClass = verdict === "green" ? "is-ok" : verdict === "red" ? "is-bad" : verdict === "skipped" ? "is-skip" : "";
  const bugWord = caught ? s.caught : shipped ? s.slipped : s.none;
  return (
    <LabShell meta={meta} intro={s.intro} tries={[s.try1, s.try2, s.try3]} takeaway={s.takeaway} onReset={reset}>
      <p className="lb-note">{s.case}</p>
      <Segmented label={s.machine} value={machine} options={[["laptop", s.laptop], ["emulator", s.emulator]]} onChange={setMachine} />
      <Segmented label={s.wait} value={wait} options={[["fixed300", s.w300], ["fixed2000", s.w2000], ["waitSaved", s.wSaved], ["pumpAndSettle", s.pump]]} onChange={setWait} />
      <div className="lb-row">
        <Segmented label={s.fake} value={fakeRepo ? "on" : "off"} options={[["on", s.on], ["off", s.off]]} onChange={(v) => setFakeRepo(v === "on")} />
        <Segmented label={s.broken} value={broken ? "on" : "off"} options={[["on", s.on], ["off", s.off]]} onChange={(v) => setBroken(v === "on")} />
      </div>
      <Segmented label={s.spinner} value={spinner ? "on" : "off"} options={[["on", s.on], ["off", s.off]]} onChange={(v) => setSpinner(v === "on")} />
      <div className="lb-row">
        <Button size="sm" onClick={run}>{s.run}</Button>
        <Button size="sm" variant="ghost" onClick={() => { if (!skip) { setSkip(true); setVerdict("skipped"); setSawSkip(true); } else { setSkip(false); setVerdict(null); } }}>{skip ? s.unskip : s.skip}</Button>
      </div>
      <p className={`ak-result ${resultClass}`}>{s.result}: {resultWord}</p>
      <Stats items={[
        { label: s.saved, value: saved == null ? s.never : s.ms(ni.format(saved)) },
        { label: s.shipped, value: bugWord },
        { label: s.emulator, value: s.ms(ni.format(EMULATOR_MS)) },
      ]} />
      {allDone && <Win title={s.win}>{s.winBody}</Win>}
      <Levels heading={s.levels} progress={s.progress(ni.format(ever.size), ni.format(items.length))} items={items.map(([id, name, desc]) => ({ id, name, desc, done: ever.has(id) }))} />
      {now && <Hint show={s.hint} hide={s.hideHint} text={now[3]} />}
    </LabShell>
  );
}
