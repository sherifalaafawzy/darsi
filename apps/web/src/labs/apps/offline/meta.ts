import type { LabMeta } from "../../types";

export const meta: LabMeta = {
  id: "offline", category: "code-apps", level: 2, minutes: 8, order: 36,
  title: { en: "The outbox and a conflict", ar: "صندوق الإرسال وتعارض" },
  summary: { en: "Queue three offline changes, lose Nour's phone update under last-write-wins, then merge by version and catch a boxes conflict.", ar: "ضع ثلاث تغييرات في صندوق الإرسال دون اتصال، وفقد تحديث هاتف نور عند «آخر كتابة تنتصر»، ثم ادمج بالإصدار والتقط تعارضًا في الصناديق." },
};
