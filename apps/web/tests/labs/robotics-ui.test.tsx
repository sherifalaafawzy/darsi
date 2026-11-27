// The robotics labs open in English and Arabic; the ER scene shows its disclaimer and labels its controller a simulation.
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

describe("robotics labs", () => {
  for (const lang of ["en", "ar"] as const) {
    it(`arm opens in ${lang}`, async () => {
      const { unmount } = open("arm", lang);
      expect(await screen.findByText(ARM[lang].missions)).toBeTruthy();
      expect(screen.getByText(ARM[lang].m_reach)).toBeTruthy();
      unmount();
    });
    it(`planpath opens in ${lang} and plans a path`, async () => {
      const { unmount } = open("planpath", lang);
      fireEvent.click(await screen.findByText(PLAN[lang].run));
      expect(await screen.findByText(PLAN[lang].foundBfs, {}, { timeout: 8000 })).toBeTruthy();
      unmount();
    });
    it(`er-scene opens in ${lang} with its disclaimer, and labels the controller a teaching simulation`, async () => {
      const { unmount } = open("er-scene", lang);
      expect(await screen.findByText(ER[lang].disclaimerHead)).toBeTruthy();
      expect(screen.getByText(ER[lang].disclaimer)).toBeTruthy();
      fireEvent.click(screen.getByRole("radio", { name: ER[lang].mode_controller }));
      expect(screen.getByText(ER[lang].simHead)).toBeTruthy();
      unmount();
    });
  }
});
