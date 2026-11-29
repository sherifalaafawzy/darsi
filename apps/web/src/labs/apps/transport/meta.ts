import type { LabMeta } from "../../types";

export const meta: LabMeta = {
  id: "transport", category: "cyber-privacy", level: 2, minutes: 8, order: 22,
  title: { en: "TCP or UDP?", ar: "TCP أم UDP؟" },
  summary: { en: "Send ten packets with TCP and with UDP over a lossy link. TCP shakes hands and sends the lost ones again; UDP races on. See what each costs and which one a page, a game and a call should use.", ar: "أرسل عشر حزم بـ TCP وبـ UDP عبر وصلة تفقد بعضها. يصافح TCP ويعيد إرسال الضائع، أما UDP فيمضي بلا انتظار. شاهد ما يكلّفه كلٌّ منهما، وأيهما يناسب صفحة أو لعبة أو مكالمة." },
};
