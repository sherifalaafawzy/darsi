import type { LabMeta } from "../../types";

export const meta: LabMeta = {
  id: "anomaly", category: "iot-edge", level: 3, minutes: 8, order: 15,
  title: { en: "The unusual state", ar: "الحالة الشاذّة" },
  summary: {
    en: "Learn a rooftop pump’s normal week, set a warning line, and see how a harmless new pipe fools the line until you re-learn normal. Then set the line from a held-out home.",
    ar: "تعلّم الأسبوع الطبيعي لمضخة السطح، واضبط حد إنذار، وشاهد كيف تخدع ماسورة جديدة غير ضارّة الحد إلى أن تعيد تعلّم الطبيعي. ثم اضبط الحد من بيت أُبقي للاختبار.",
  },
};
