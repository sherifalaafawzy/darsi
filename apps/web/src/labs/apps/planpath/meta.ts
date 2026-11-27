import type { LabMeta } from "../../types";

export const meta: LabMeta = {
  id: "planpath", category: "rob-perception", level: 3, minutes: 10, order: 2,
  title: { en: "Robot Path Planning", ar: "تخطيط مسار الروبوت" },
  summary: {
    en: "Plan a collision-free path across an occupancy grid with breadth-first search and A*, and test how a safety margin around obstacles changes the route.",
    ar: "خطّط مسارًا خاليًا من الاصطدام عبر شبكة إشغال باستخدام البحث بالعرض أولًا وخوارزمية A*، واختبر كيف يغيّر هامش الأمان حول العوائق مسار الروبوت.",
  },
};
