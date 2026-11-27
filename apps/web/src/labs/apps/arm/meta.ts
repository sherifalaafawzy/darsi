import type { LabMeta } from "../../types";

export const meta: LabMeta = {
  id: "arm", category: "rob-motion", level: 2, minutes: 10, order: 1,
  title: { en: "Two-Joint Robot Arm", ar: "ذراع الروبوت ذات المفصلين" },
  summary: {
    en: "Set shoulder and elbow angles to move a robot hand, solve backward from a target point to joint angles, and map the ring-shaped workspace.",
    ar: "اضبط زاويتي الكتف والمرفق لتحريك يد الروبوت، واحسب الزوايا عكسيًا انطلاقًا من نقطة هدف، واكتشف حلقة مجال العمل.",
  },
};
