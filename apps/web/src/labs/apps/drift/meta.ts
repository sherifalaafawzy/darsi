import type { LabMeta } from "../../types";

export const meta: LabMeta = {
  id: "drift", category: "iot-edge", level: 3, minutes: 8, order: 17,
  title: { en: "When normal drifts", ar: "حين ينجرف الطبيعي" },
  summary: {
    en: "Run a rooftop pump’s listener from April to July, find the week normal has moved far enough to re-learn, set a new line from the new normal, and prove a worn bearing still warns.",
    ar: "شغّل مستمع مضخة السطح من أبريل إلى يوليو، وجد الأسبوع الذي ابتعد فيه الطبيعي بما يكفي لإعادة التعلّم، واضبط حدًا جديدًا من الطبيعي الجديد، وتأكّد أن المحمل المتآكل ما زال ينذر.",
  },
};
