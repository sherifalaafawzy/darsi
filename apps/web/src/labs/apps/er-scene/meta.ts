import type { LabMeta } from "../../types";

export const meta: LabMeta = {
  id: "er-scene", category: "rob-perception", level: 3, minutes: 15, order: 1,
  title: { en: "Scene Reasoning for Robots", ar: "فهم المشهد للروبوتات" },
  summary: {
    en: "Describe a tabletop scene with 0–1000 points, 2D boxes, waypoints, and progress checks like an embodied-reasoning model, then test safety rules in a simulated driver.",
    ar: "صِف مشهد طاولة بنقاط ومربعات ثنائية الأبعاد ونقاط مسار وتقييم للتقدّم على مقياس من 0 إلى 1000 كما يفعل نموذج الفهم المجسَّد، ثم اختبر قواعد الأمان في مشغّل محاكى.",
  },
};
