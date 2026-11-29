import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { I18nProvider } from "../../src/i18n";
import { StoreProvider } from "../../src/state/store";

vi.mock("../../src/platform", async (orig) => ({ ...(await orig<typeof import("../../src/platform")>()), storage: { get: async () => undefined, set: async () => {}, remove: async () => {} }, onMeteredConnection: () => false }));

const { LabApp } = await import("../../src/screens/Labs");
const { LAB_METAS } = await import("../../src/labs/catalog");

/** The networking labs of cyber-h1 and cyber-h2. */
export const NET_LABS = ["packets", "dns", "transport", "speed", "subnet", "wifichan", "traceroute", "netrouter"];
const T = {
  en: { tryThis: "Try this", levels: "Levels", hint: "Show a hint" },
  ar: { tryThis: "جرّب هذا", levels: "المستويات", hint: "أظهر تلميحًا" },
} as const;

describe("the networking labs", () => {
  for (const lang of ["en", "ar"] as const) for (const id of NET_LABS) {
    it(`${id} (${lang}) has levels, a hint, two or three things to try, and no middle dot`, async () => {
      const { container } = render(<StoreProvider><I18nProvider lang={lang}><MemoryRouter initialEntries={[`/labs/${id}`]}><Routes><Route path="/labs/:id" element={<LabApp />} /></Routes></MemoryRouter></I18nProvider></StoreProvider>);
      const head = await screen.findByText(T[lang].tryThis);
      const items = [...(head.parentElement?.querySelectorAll("li") ?? [])].map((li) => li.textContent ?? "");
      expect(items.length).toBeGreaterThanOrEqual(2);
      expect(items.length).toBeLessThanOrEqual(3);
      for (const t of items) { expect(t.length).toBeGreaterThan(30); if (lang === "ar") expect(t.replace(/\d+(\.\d+){1,3}/g, "").replace(/WPA\d|android-8f3c|Galaxy-A12/g, "")).not.toMatch(/[0-9]/); } // an address stays in Western digits
      expect(screen.getByText(T[lang].levels)).toBeTruthy();
      expect(container.querySelectorAll(".nk-lv").length).toBeGreaterThanOrEqual(3);
      fireEvent.click(screen.getByText(T[lang].hint));
      expect(container.querySelector(".nk-hint-text")?.textContent?.length).toBeGreaterThan(10);
      if (lang === "ar") expect(container.textContent).not.toContain("·");
    });
  }

  it("each is in the catalogue on the cyber shelf with a card in English and Arabic", () => {
    for (const id of NET_LABS) {
      const m = LAB_METAS.find((x) => x.id === id)!;
      expect(m, id).toBeTruthy();
      expect(m.category).toBe("cyber-privacy");
      expect(m.title.ar).not.toContain("·");
    }
  });
});

describe("Packets in the page", () => {
  it("walks the lesson's lab: send, cut Suez–Jeddah, send the rest, ask again until 20 of 20", async () => {
    render(<StoreProvider><I18nProvider lang="en"><MemoryRouter initialEntries={["/labs/packets"]}><Routes><Route path="/labs/:id" element={<LabApp />} /></Routes></MemoryRouter></I18nProvider></StoreProvider>);
    fireEvent.click(await screen.findByRole("button", { name: "Send" }));
    fireEvent.click(screen.getByRole("button", { name: "Cut a link" }));
    fireEvent.click(screen.getByRole("button", { name: "Suez – Jeddah" }));
    fireEvent.click(screen.getByRole("button", { name: "Send the rest" }));
    expect(screen.getByText("Waiting: 19 of 20 packets so far")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Ask again" }));
    expect(screen.getByText("In order: 20 of 20")).toBeTruthy();
  });
});
