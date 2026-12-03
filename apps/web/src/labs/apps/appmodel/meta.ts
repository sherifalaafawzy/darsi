import type { LabMeta } from "../../types";

export const meta: LabMeta = {
  id: "appmodel", category: "code-apps", level: 2, minutes: 8, order: 42,
  title: { en: "A model on the phone", ar: "نموذج على الهاتف" },
  summary: { en: "Run the delivery model off the UI thread so frames stay near 16.7 ms, keep the shadow photo at “Not sure” (0.41) with a 0.70 threshold, and see 0.40 label it “Damaged” by mistake.", ar: "شغّل نموذج التوصيل خارج خيط الواجهة لتبقى الإطارات قرب ١٦٫٧ ميلي ثانية، وأبقِ صورة الظل «غير متأكد» (٠٫٤١) بعتبة ٠٫٧٠، وشاهد العتبة ٠٫٤٠ وهي تعلّمها «تضرّر» خطأ." },
};
