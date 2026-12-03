import type { LabMeta } from "../../types";

export const meta: LabMeta = {
  id: "apptest", category: "code-apps", level: 2, minutes: 8, order: 45,
  title: { en: "Tests that run every time", ar: "اختبارات في كل مرة" },
  summary: { en: "A 300 ms wait is green on a fast laptop and red at 800 ms on a CI emulator; skipping lets the outbox bug ship, while waiting for Saved with a fake repository stays green and catches a broken button.", ar: "انتظار ٣٠٠ ميلي ثانية أخضر على حاسوب سريع وأحمر عند ٨٠٠ ميلي ثانية على محاكي التكامل المستمر؛ التجاوز يدع خطأ الصندوق يصل إلى الإصدار، بينما انتظار Saved مع مستودع بديل يبقى أخضرًا ويلتقط زرًا معطّلًا." },
};
