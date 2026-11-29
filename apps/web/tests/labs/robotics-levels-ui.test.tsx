// The robotics labs' levels in the page: the level lists, hints, the new missions, in English and Arabic.
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { I18nProvider } from "../../src/i18n";
import { StoreProvider } from "../../src/state/store";
import { S as ER } from "../../src/labs/apps/er-scene/strings";
import { S as ARM } from "../../src/labs/apps/arm/strings";
import { S as PLAN } from "../../src/labs/apps/planpath/strings";

vi.mock("../../src/platform", async (orig) => ({ ...(await orig<typeof import("../../src/platform")>()), storage: { get: async () => undefined, set: async () => {}, remove: async () => {} }, onMeteredConnection: () => false }));
const { LabApp } = await import("../../src/screens/Labs");
beforeAll(() => { vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ total: 2_400_000 })))); });
const open = (id: string, lang: "en" | "ar") =>
  render(<StoreProvider><I18nProvider lang={lang}><MemoryRouter initialEntries={[`/labs/${id}`]}><Routes><Route path="/labs/:id" element={<LabApp />} /></Routes></MemoryRouter></I18nProvider></StoreProvider>);

describe("robotics lab levels", () => {
  for (const lang of ["en", "ar"] as const) {
    it(`arm lists six levels and opens the pick-and-place level in ${lang}`, async () => {
      const { unmount } = open("arm", lang);
      expect(await screen.findByText(ARM[lang].m_obstacle)).toBeTruthy();
      fireEvent.click(screen.getByText(ARM[lang].m_pick));
      expect(screen.getByText(ARM[lang].pickAsk)).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: ARM[lang].grip }));
      expect(screen.getByText(ARM[lang].nothing)).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: ARM[lang].hint }));
      expect(screen.getByText(ARM[lang].hint_pick)).toBeTruthy();
      unmount();
    });
    it(`planpath opens the open hall from its level in ${lang}`, async () => {
      const { unmount } = open("planpath", lang);
      fireEvent.click(await screen.findByText(PLAN[lang].m_saver));
      expect(screen.getByRole("radio", { name: PLAN[lang].map4 }).getAttribute("aria-checked")).toBe("true");
      expect(screen.getByText(PLAN[lang].m_detour)).toBeTruthy();
      unmount();
    });
    it(`er-scene finds the flawed model answer in ${lang}`, async () => {
      const { unmount } = open("er-scene", lang);
      fireEvent.click(await screen.findByRole("radio", { name: ER[lang].mode_audit }));
      expect(screen.getByText(ER[lang].auditAsk)).toBeTruthy();
      const flags = screen.getAllByRole("button", { name: ER[lang].flag });
      expect(flags.length).toBe(5);
      fireEvent.click(flags[0]);
      expect(screen.getByText(ER[lang].why_point_cup)).toBeTruthy();
      fireEvent.click(screen.getAllByRole("button", { name: ER[lang].flag })[2]); // frame 3, the flawed one
      expect(screen.getByText(ER[lang].why_frame3)).toBeTruthy();
      expect(screen.getByText(ER[lang].auditDone)).toBeTruthy();
      unmount();
    });
  }
});
