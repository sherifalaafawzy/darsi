import type { LabMeta } from "../../types";

export const meta: LabMeta = {
  id: "edgecam", category: "iot-edge", level: 3, minutes: 7, order: 14,
  title: { en: "A camera that keeps no pictures", ar: "كاميرا لا تحتفظ بالصور" },
  summary: {
    en: "Test a tiny person detector in different light, then compare sending only the answer with sending the picture, and see how many bytes leave the camera each day.",
    ar: "اختبر كاشف أشخاص صغيرًا في إضاءات مختلفة، ثم قارن إرسال الجواب فقط بإرسال الصورة، وشاهد كم بايت يغادر الكاميرا في اليوم.",
  },
};
