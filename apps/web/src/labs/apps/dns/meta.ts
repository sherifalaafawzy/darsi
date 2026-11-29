import type { LabMeta } from "../../types";

export const meta: LabMeta = {
  id: "dns", category: "cyber-privacy", level: 2, minutes: 8, order: 21,
  title: { en: "Names and numbers", ar: "الأسماء والأرقام" },
  summary: { en: "Look up a website's name like a phone does: the resolver asks the root, the top-level servers and the site's own name server, then saves the answer for its TTL. Change the address and see who still has the old one.", ar: "ابحث عن اسم موقع كما يفعل هاتفك: يسأل المُحلِّل الجذر ثم خوادم النطاق الأعلى ثم خادم أسماء الموقع نفسه، ثم يحفظ الإجابة طوال مدة صلاحيتها. غيّر العنوان وانظر من ما زال يملك القديم." },
};
