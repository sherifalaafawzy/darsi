import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { I18nProvider } from "../../src/i18n";
import { StoreProvider } from "../../src/state/store";

vi.mock("../../src/platform", async (orig) => ({ ...(await orig<typeof import("../../src/platform")>()), storage: { get: async () => undefined, set: async () => {}, remove: async () => {} }, onMeteredConnection: () => false }));

const { LabApp } = await import("../../src/screens/Labs");
const { LAB_METAS } = await import("../../src/labs/catalog");

/** The Edge AI labs of the iot track (grow this list as each lab lands). */
export const EDGE_LABS = ["edgecloud", "features", "edgedecide", "spectrogram", "edgecam", "anomaly", "shrink", "drift"];
const T = {
  en: { tryThis: "Try this", levels: "Levels", hint: "Show a hint" },
  ar: { tryThis: "جرّب هذا", levels: "المستويات", hint: "أظهر تلميحًا" },
} as const;

describe("the Edge AI labs", () => {
  for (const lang of ["en", "ar"] as const) for (const id of EDGE_LABS) {
    it(`${id} (${lang}) has levels, a hint, two or three things to try, and no middle dot`, async () => {
      const { container } = render(<StoreProvider><I18nProvider lang={lang}><MemoryRouter initialEntries={[`/labs/${id}`]}><Routes><Route path="/labs/:id" element={<LabApp />} /></Routes></MemoryRouter></I18nProvider></StoreProvider>);
      const head = await screen.findByText(T[lang].tryThis);
      const items = [...(head.parentElement?.querySelectorAll("li") ?? [])].map((li) => li.textContent ?? "");
      expect(items.length).toBeGreaterThanOrEqual(2);
      expect(items.length).toBeLessThanOrEqual(3);
      for (const t of items) { expect(t.length).toBeGreaterThan(30); }
      expect(screen.getByText(T[lang].levels)).toBeTruthy();
      expect(container.querySelectorAll(".ek-lv").length).toBeGreaterThanOrEqual(3);
      fireEvent.click(screen.getByText(T[lang].hint));
      expect(container.querySelector(".ek-hint-text")?.textContent?.length).toBeGreaterThan(10);
      if (lang === "ar") expect(container.textContent).not.toContain("·");
    });
  }

  it("each is in the catalogue on the Edge AI shelf with a card in English and Arabic", () => {
    for (const id of EDGE_LABS) {
      const m = LAB_METAS.find((x) => x.id === id)!;
      expect(m, id).toBeTruthy();
      expect(m.category).toBe("iot-edge");
      expect(m.title.ar).not.toContain("·");
    }
  });
});

describe("Cloud or the device? in the page", () => {
  it("shows the lesson's wake-word figures on Cloud and 3G, then Works offline on the device", async () => {
    render(<StoreProvider><I18nProvider lang="en"><MemoryRouter initialEntries={["/labs/edgecloud"]}><Routes><Route path="/labs/:id" element={<LabApp />} /></Routes></MemoryRouter></I18nProvider></StoreProvider>);
    expect(await screen.findByRole("radio", { name: "Listen for one word" })).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Cloud" }));
    fireEvent.click(screen.getByRole("radio", { name: "3G" }));
    expect(screen.getByText(/2,764\.8 MB|2764\.8 MB/)).toBeTruthy();
    expect(screen.getByText("0.50 s")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Device" }));
    expect(screen.getByText("Yes")).toBeTruthy();
  });
});

describe("From shaking to numbers in the page", () => {
  it("shows the official first walking window, then the mystery window’s nearest class", async () => {
    render(<StoreProvider><I18nProvider lang="en"><MemoryRouter initialEntries={["/labs/features"]}><Routes><Route path="/labs/:id" element={<LabApp />} /></Routes></MemoryRouter></I18nProvider></StoreProvider>);
    expect(await screen.findByRole("radio", { name: "Steps or not?" })).toBeTruthy();
    expect(screen.getByText("2.3")).toBeTruthy();
    expect(screen.getByText("4.0")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Rolling vine leaves" }));
    expect(screen.getByText("1.0")).toBeTruthy();
    expect(screen.getByText("0.8")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Mystery window" }));
    fireEvent.click(screen.getByRole("button", { name: "Nearest class" }));
    expect(screen.getByText(/Nearest class: Walking/)).toBeTruthy();
  });
});

describe("Decide on the device in the page", () => {
  it("shows 4 of 4 caught and 9 false alarms at threshold 0.5 and one window in a row", async () => {
    render(<StoreProvider><I18nProvider lang="en"><MemoryRouter initialEntries={["/labs/edgedecide"]}><Routes><Route path="/labs/:id" element={<LabApp />} /></Routes></MemoryRouter></I18nProvider></StoreProvider>);
    expect(await screen.findByRole("radio", { name: "Help band" })).toBeTruthy();
    expect(screen.getByText("4 of 4")).toBeTruthy();
    expect(screen.getByText("9")).toBeTruthy();
  });
});

describe("A camera that keeps no pictures in the page", () => {
  it("shows the official Full class score, then a false people on Sun patch", async () => {
    render(<StoreProvider><I18nProvider lang="en"><MemoryRouter initialEntries={["/labs/edgecam"]}><Routes><Route path="/labs/:id" element={<LabApp />} /></Routes></MemoryRouter></I18nProvider></StoreProvider>);
    expect(await screen.findByRole("radio", { name: "Full class" })).toBeTruthy();
    expect(screen.getByText("1.00")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Sun patch" }));
    expect(screen.getByText("0.55")).toBeTruthy();
    expect(screen.getByText("People: yes")).toBeTruthy();
  });
});

describe("The spectrogram in the page", () => {
  it("tests Tamer at 0.81, above the 0.75 line", async () => {
    render(<StoreProvider><I18nProvider lang="en"><MemoryRouter initialEntries={["/labs/spectrogram"]}><Routes><Route path="/labs/:id" element={<LabApp />} /></Routes></MemoryRouter></I18nProvider></StoreProvider>);
    expect(await screen.findByRole("radio", { name: "Kitchen timer" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Tamer" }));
    fireEvent.click(screen.getByRole("button", { name: "Test" }));
    expect(screen.getByText("0.81")).toBeTruthy();
    expect(screen.getByText(/above the line/)).toBeTruthy();
  });
});

describe("The unusual state in the page", () => {
  it("shows the official normal-week scores and Running dry at 0.58", async () => {
    render(<StoreProvider><I18nProvider lang="en"><MemoryRouter initialEntries={["/labs/anomaly"]}><Routes><Route path="/labs/:id" element={<LabApp />} /></Routes></MemoryRouter></I18nProvider></StoreProvider>);
    expect(await screen.findByRole("radio", { name: "Rooftop pump" })).toBeTruthy();
    expect(screen.getByText("0.12, 0.18, 0.10, 0.22, 0.15, 0.20, 0.14, 0.25, 0.17, 0.13")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Play: Running dry" }));
    expect(screen.getByText("0.58")).toBeTruthy();
  });
});

describe("Make it fit in the page", () => {
  it("shows 18,432 weights for the official standard layer", async () => {
    render(<StoreProvider><I18nProvider lang="en"><MemoryRouter initialEntries={["/labs/shrink"]}><Routes><Route path="/labs/:id" element={<LabApp />} /></Routes></MemoryRouter></I18nProvider></StoreProvider>);
    expect(await screen.findByRole("radio", { name: "Layer" })).toBeTruthy();
    expect(screen.getByText("18,432")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Depthwise separable" }));
    expect(screen.getByText("2,336")).toBeTruthy();
    expect(screen.getByText(/7\.9 times fewer/)).toBeTruthy();
  });
});

describe("When normal drifts in the page", () => {
  it("runs the months to July (0.38, 4 false warnings a day), then re-learns to the new line 0.55 and the worn bearing still warns", async () => {
    render(<StoreProvider><I18nProvider lang="en"><MemoryRouter initialEntries={["/labs/drift"]}><Routes><Route path="/labs/:id" element={<LabApp />} /></Routes></MemoryRouter></I18nProvider></StoreProvider>);
    expect(await screen.findByRole("radio", { name: "Rooftop pump through the seasons" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Run the months" }));
    expect(screen.getByText("0.17, 0.18, 0.18, 0.19, 0.18, 0.20, 0.22, 0.25, 0.29, 0.33, 0.36, 0.38")).toBeTruthy();
    fireEvent.change(screen.getByRole("slider", { name: "Week" }), { target: { value: "9" } });
    expect(screen.getByText(/time to re-learn/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Collect a week of July data" }));
    fireEvent.click(screen.getByRole("button", { name: "Re-learn normal" }));
    expect(screen.getByText("0.45")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Set the line from new normal" }));
    fireEvent.click(screen.getByRole("button", { name: "Test: worn bearing" }));
    expect(screen.getByText("0.74")).toBeTruthy();
    expect(screen.getByText(/Warns/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Version log" }));
    expect(screen.getByText("v2")).toBeTruthy();
  });
});