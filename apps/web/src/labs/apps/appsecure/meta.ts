import type { LabMeta } from "../../types";

export const meta: LabMeta = {
  id: "appsecure", category: "code-apps", level: 2, minutes: 8, order: 44,
  title: { en: "Secrets that must not leak", ar: "أسرار يجب ألا تتسرّب" },
  summary: { en: "Audit five leaks in the club's first build, fix them in order, and tick only the MASVS groups you actually tested — hiding the key in another file still fails CODE.", ar: "دقّق خمسة تسرّبات في البناء الأول للنادي، وأصلحها بالترتيب، وعلّم مجموعات MASVS التي اختبرتها فعلًا فقط — إخفاء المفتاح في ملف آخر ما زال يفشل فحص CODE." },
};
