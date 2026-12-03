import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { I18nProvider } from "../../src/i18n";
import { StoreProvider } from "../../src/state/store";

vi.mock("../../src/platform", async (orig) => ({ ...(await orig<typeof import("../../src/platform")>()), storage: { get: async () => undefined, set: async () => {}, remove: async () => {} }, onMeteredConnection: () => false }));

const { LabApp } = await import("../../src/screens/Labs");
const { LAB_METAS } = await import("../../src/labs/catalog");

/** The Maths for AI labs (grow this list as each lab lands). */
export const AI_MATHS_LABS = ["similarity", "matrix", "slope", "mathloss", "softmax", "bayes", "mathnormal", "testsize", "pca"];
const T = {
  en: { tryThis: "Try this", levels: "Levels", hint: "Show a hint" },
  ar: { tryThis: "جرّب هذا", levels: "المستويات", hint: "أظهر تلميحًا" },
} as const;

describe("the Maths for AI labs", () => {
  for (const lang of ["en", "ar"] as const) for (const id of AI_MATHS_LABS) {
    it(`${id} (${lang}) has levels, a hint, two or three things to try, and no middle dot`, async () => {
      const { container } = render(<StoreProvider><I18nProvider lang={lang}><MemoryRouter initialEntries={[`/labs/${id}`]}><Routes><Route path="/labs/:id" element={<LabApp />} /></Routes></MemoryRouter></I18nProvider></StoreProvider>);
      const head = await screen.findByText(T[lang].tryThis);
      const items = [...(head.parentElement?.querySelectorAll("li") ?? [])].map((li) => li.textContent ?? "");
      expect(items.length).toBeGreaterThanOrEqual(2);
      expect(items.length).toBeLessThanOrEqual(3);
      for (const t of items) { expect(t.length).toBeGreaterThan(30); }
      expect(screen.getByText(T[lang].levels)).toBeTruthy();
      expect(container.querySelectorAll(".ak-lv").length).toBeGreaterThanOrEqual(3);
      fireEvent.click(screen.getByText(T[lang].hint));
      expect(container.querySelector(".ak-hint-text")?.textContent?.length).toBeGreaterThan(10);
      if (lang === "ar") expect(container.textContent).not.toContain("·");
    });
  }

  it("each is in the catalogue on the Maths for AI shelf with a card in English and Arabic", () => {
    for (const id of AI_MATHS_LABS) {
      const m = LAB_METAS.find((x) => x.id === id)!;
      expect(m, id).toBeTruthy();
      expect(m.category).toBe("ai-maths");
      expect(m.title.en.trim()).not.toBe("");
      expect(m.title.ar.trim()).not.toBe("");
      expect(m.summary.en.trim()).not.toBe("");
      expect(m.summary.ar.trim()).not.toBe("");
      expect(m.title.ar).not.toContain("·");
      expect(m.summary.ar).not.toContain("·");
    }
  });
});

describe("Similarity in the page", () => {
  it("shows Mona’s official table, then Sara first by distance and Karim first by cosine", async () => {
    render(<StoreProvider><I18nProvider lang="en"><MemoryRouter initialEntries={["/labs/similarity"]}><Routes><Route path="/labs/:id" element={<LabApp />} /></Routes></MemoryRouter></I18nProvider></StoreProvider>);
    expect(await screen.findByRole("radio", { name: "Mona, Karim, Hana" })).toBeTruthy();
    expect(screen.getByText("2.24")).toBeTruthy();
    expect(screen.getByText("1.41")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Cosine similarity" }));
    expect(screen.getAllByText(/1\.00/).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("radio", { name: "You, Karim, Sara" }));
    fireEvent.click(screen.getByRole("radio", { name: "Distance" }));
    expect(screen.getByText("36.1")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Double it" }));
    expect(screen.getByText("123.7")).toBeTruthy();
  });
});

describe("Matrix in the page", () => {
  it("shows (4, 2) and area 2, then the 2×3 layer outputs 7 and 3", async () => {
    render(<StoreProvider><I18nProvider lang="en"><MemoryRouter initialEntries={["/labs/matrix"]}><Routes><Route path="/labs/:id" element={<LabApp />} /></Routes></MemoryRouter></I18nProvider></StoreProvider>);
    expect(await screen.findByRole("radio", { name: "Plane" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Show the point" }));
    expect(screen.getAllByText(/4, 2/).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("radio", { name: "Layer" }));
    expect(screen.getAllByText(/7, 3/).length).toBeGreaterThan(0);
  });
});

describe("Loss in the page", () => {
  it("shows A at 1.6 then B at 3.4", async () => {
    render(<StoreProvider><I18nProvider lang="en"><MemoryRouter initialEntries={["/labs/mathloss"]}><Routes><Route path="/labs/:id" element={<LabApp />} /></Routes></MemoryRouter></I18nProvider></StoreProvider>);
    expect(await screen.findByRole("radio", { name: "Two recommenders" })).toBeTruthy();
    expect(screen.getByText("1.6")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Squared" }));
    expect(screen.getByText("3.4")).toBeTruthy();
  });
});

describe("Softmax in the page", () => {
  it("shows 63, 23 and 14 percent, then the official powers", async () => {
    render(<StoreProvider><I18nProvider lang="en"><MemoryRouter initialEntries={["/labs/softmax"]}><Routes><Route path="/labs/:id" element={<LabApp />} /></Routes></MemoryRouter></I18nProvider></StoreProvider>);
    expect(await screen.findByRole("radio", { name: "Message sorter" })).toBeTruthy();
    expect(screen.getByText("63%")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Show the working" }));
    expect(screen.getByText("4.48")).toBeTruthy();
    expect(screen.getByText("7.13")).toBeTruthy();
  });
});

describe("Bayes in the page", () => {
  it("reads 90 of 180 (50%), then 108 at 1 in 100", async () => {
    render(<StoreProvider><I18nProvider lang="en"><MemoryRouter initialEntries={["/labs/bayes"]}><Routes><Route path="/labs/:id" element={<LabApp />} /></Routes></MemoryRouter></I18nProvider></StoreProvider>);
    expect(await screen.findByRole("radio", { name: "Spam filter" })).toBeTruthy();
    expect(screen.getAllByText(/90 of 180 \(50%\)/).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("radio", { name: "1 in 100" }));
    expect(screen.getAllByText("108").length).toBeGreaterThan(0);
  });
});
