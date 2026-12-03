import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { I18nProvider } from "../../src/i18n";
import { StoreProvider } from "../../src/state/store";

vi.mock("../../src/platform", async (orig) => ({ ...(await orig<typeof import("../../src/platform")>()), storage: { get: async () => undefined, set: async () => {}, remove: async () => {} }, onMeteredConnection: () => false }));

const { LabApp } = await import("../../src/screens/Labs");
const { LAB_METAS } = await import("../../src/labs/catalog");

/** The mobile-apps labs of code-m9 to code-m12 that are already in the catalogue. */
export const APP_LABS = ["appsize", "layout", "appstate", "screens", "apicall", "lifecycle", "offline", "appwork", "applocate", "a11y", "appmodel", "appsecure", "apptest", "apprelease"];
const T = {
  en: { tryThis: "Try this", levels: "Levels", hint: "Show a hint" },
  ar: { tryThis: "جرّب هذا", levels: "المستويات", hint: "أظهر تلميحًا" },
} as const;

function open(id: string, lang: "en" | "ar" = "en") {
  return render(<StoreProvider><I18nProvider lang={lang}><MemoryRouter initialEntries={[`/labs/${id}`]}><Routes><Route path="/labs/:id" element={<LabApp />} /></Routes></MemoryRouter></I18nProvider></StoreProvider>);
}

describe("the mobile-apps labs", () => {
  for (const lang of ["en", "ar"] as const) for (const id of APP_LABS) {
    it(`${id} (${lang}) has levels, a hint, two or three things to try, and no middle dot`, async () => {
      const { container } = open(id, lang);
      const head = await screen.findByText(T[lang].tryThis);
      const items = [...(head.parentElement?.querySelectorAll("li") ?? [])].map((li) => li.textContent ?? "");
      expect(items.length).toBeGreaterThanOrEqual(2);
      expect(items.length).toBeLessThanOrEqual(3);
      for (const t of items) { expect(t.length).toBeGreaterThan(30); if (lang === "ar") expect(t.replace(/\d+(\.\d+){1,3}/g, "").replace(/WPA\d|android-8f3c|Galaxy-A12|GPS|Doze|Flutter|[234]G/g, "")).not.toMatch(/[0-9]/); }
      expect(screen.getByText(T[lang].levels)).toBeTruthy();
      expect(container.querySelectorAll(".ak-lv").length).toBeGreaterThanOrEqual(3);
      fireEvent.click(screen.getByText(T[lang].hint));
      expect(container.querySelector(".ak-hint-text")?.textContent?.length).toBeGreaterThan(10);
      if (lang === "ar") expect(container.textContent).not.toContain("·");
    });
  }

  it("each is in the catalogue on the mobile-apps shelf with a card in English and Arabic", () => {
    for (const id of APP_LABS) {
      const m = LAB_METAS.find((x) => x.id === id)!;
      expect(m, id).toBeTruthy();
      expect(m.category).toBe("code-apps");
      expect(m.title.ar).not.toContain("·");
    }
  });
});

describe("Reminders that really arrive, in the page", () => {
  it("walks the lesson's lab: polling cost, a late local reminder, then a cheap high-priority push", async () => {
    open("appwork");
    await screen.findByText("Try this");
    expect(screen.getAllByText("96").length).toBe(2);
    fireEvent.click(screen.getByRole("radio", { name: "Local reminder at 8:00" }));
    fireEvent.click(screen.getByRole("radio", { name: "Dozing since 1:00" }));
    fireEvent.click(screen.getByRole("button", { name: "Run the day" }));
    expect(screen.getByText("08:47")).toBeTruthy();
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Notifications allowed" })).getByRole("radio", { name: "No" }));
    fireEvent.click(screen.getByRole("button", { name: "Run the day" }));
    expect(screen.getByText("never")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "High-priority push at 7:55" }));
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Notifications allowed" })).getByRole("radio", { name: "Yes" }));
    fireEvent.click(screen.getByRole("button", { name: "Run the day" }));
    expect(screen.getByText("The reminder arrived on time, cheaply.")).toBeTruthy();
  });
});

describe("The least location that works, in the page", () => {
  it("walks the lesson's lab: costly GPS, approximate permission, then balanced every 30 s", async () => {
    open("applocate");
    await screen.findByText("Try this");
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Also in the background" })).getByRole("radio", { name: "On" }));
    expect(screen.getByText("3,600")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Approximate permission" }));
    fireEvent.click(screen.getByRole("radio", { name: "Balanced" }));
    fireEvent.click(screen.getByRole("radio", { name: "30 s" }));
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Also in the background" })).getByRole("radio", { name: "Off" }));
    expect(screen.getByText("120")).toBeTruthy();
    expect(screen.getByText("The stops are told apart, cheaply.")).toBeTruthy();
  });
});

describe("Three ways to build, and a photo, in the page", () => {
  it("walks the lesson's lab: official 3G numbers, then a 12 MP receipt resized to 1280 at quality 80", async () => {
    open("appsize");
    await screen.findByText("Try this");
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Works offline" })).getByRole("radio", { name: "On" }));
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Reminders when closed" })).getByRole("radio", { name: "On" }));
    fireEvent.click(screen.getByRole("radio", { name: "Native Android" }));
    expect(screen.getByText("12 s")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Flutter" }));
    expect(screen.getByText("28 s")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Web app" }));
    expect(screen.getByText("2 s")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "A photo" }));
    expect(screen.getByText("48 MB")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "1280" }));
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Keep location" })).getByRole("radio", { name: "Off" }));
    expect(screen.getByText("154 KB")).toBeTruthy();
    expect(screen.getByText("The club can ship, and the receipt is light enough.")).toBeTruthy();
  });
});

describe("The volunteer card, in the page", () => {
  it("walks the lesson's lab: RTL, numbers, 48 dp and 200% text in both directions", async () => {
    open("layout");
    await screen.findByText("Try this");
    fireEvent.click(screen.getByRole("radio", { name: "Arabic (RTL)" }));
    expect(screen.getByText("304 dp")).toBeTruthy();
    expect(screen.getByText("72 dp")).toBeTruthy();
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Keep numbers left-to-right" })).getByRole("radio", { name: "Off" }));
    expect(screen.getByText("0123 0000 010")).toBeTruthy();
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Keep numbers left-to-right" })).getByRole("radio", { name: "On" }));
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Show touch targets" })).getByRole("radio", { name: "On" }));
    fireEvent.change(screen.getByRole("slider", { name: "Call button size" }), { target: { value: "48" } });
    expect(screen.getByText("16 dp")).toBeTruthy();
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Text 200%" })).getByRole("radio", { name: "On" }));
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Fixed row height" })).getByRole("radio", { name: "Off" }));
    fireEvent.click(screen.getByRole("radio", { name: "English (LTR)" }));
    fireEvent.click(screen.getByRole("radio", { name: "Arabic (RTL)" }));
    expect(screen.getByText("The card works in both directions.")).toBeTruthy();
  });
});

describe("The screen follows the state, in the page", () => {
  it("walks the lesson's lab: a stale counter, then one repository for family 7", async () => {
    open("appstate");
    await screen.findByText("Try this");
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Redraw after change" })).getByRole("radio", { name: "Off" }));
    fireEvent.click(screen.getByRole("button", { name: "Packed +1" }));
    fireEvent.click(screen.getByRole("button", { name: "Packed +1" }));
    expect(screen.getByText("13/13 packed - done")).toBeTruthy();
    expect(screen.getByText("11/13 packed")).toBeTruthy();
    expect(screen.getByText("stale")).toBeTruthy();
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Redraw after change" })).getByRole("radio", { name: "On" }));
    fireEvent.click(screen.getByRole("button", { name: "Packed +1" }));
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    fireEvent.click(screen.getByRole("radio", { name: "Family 7" }));
    fireEvent.click(screen.getByRole("radio", { name: "Details" }));
    fireEvent.click(screen.getByRole("button", { name: "Save 4" }));
    expect(screen.getByText("stale")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Restart app" }));
    fireEvent.click(screen.getByRole("radio", { name: "One repository" }));
    fireEvent.click(screen.getByRole("button", { name: "Save 4" }));
    fireEvent.click(screen.getByRole("button", { name: "Save 5" }));
    fireEvent.click(screen.getByRole("button", { name: "Save 2" }));
    expect(screen.getByText("The screen follows the state, from one place.")).toBeTruthy();
  });
});

describe("Family records and a long list, in the page", () => {
  it("walks the lesson's lab: a buggy Save, a fixed pop, then 14 visible rows", async () => {
    open("screens");
    await screen.findByText("Try this");
    fireEvent.click(screen.getByRole("button", { name: "Open family 7" }));
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByText("4")).toBeTruthy();
    const labBack = () => screen.getAllByRole("button", { name: "Back" }).find((b) => b.textContent === "Back")!;
    fireEvent.click(labBack());
    expect(screen.getAllByText("Edit").length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("radio", { name: "Save: close Edit (pop)" }));
    fireEvent.click(screen.getByRole("button", { name: "Open family 7" }));
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    fireEvent.click(labBack());
    fireEvent.click(screen.getByRole("radio", { name: "Long list" }));
    fireEvent.click(screen.getByRole("radio", { name: "1,000 rows" }));
    fireEvent.click(screen.getByRole("radio", { name: "Build visible rows" }));
    expect(screen.getByText("14")).toBeTruthy();
    expect(screen.getByText("Back lands where it should, and the list stays light.")).toBeTruthy();
  });
});

describe("Loading, empty or failed, in the page", () => {
  it("walks the lesson's lab: 0.95 s on 3G, 2.62 s on 2G, then 20 s of white on the metro", async () => {
    open("apicall");
    await screen.findByText("Try this");
    fireEvent.click(screen.getByRole("button", { name: "Load" }));
    expect(screen.getByText("0.95 s")).toBeTruthy();
    expect(screen.getAllByText("Data").length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("radio", { name: "2G" }));
    fireEvent.click(screen.getByRole("button", { name: "Load" }));
    expect(screen.getByText("2.62 s")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Metro (no signal)" }));
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Hide loading" })).getByRole("radio", { name: "On" }));
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Errors as an empty list" })).getByRole("radio", { name: "On" }));
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Silent retry" })).getByRole("radio", { name: "On" }));
    fireEvent.click(screen.getByRole("button", { name: "Load" }));
    expect(screen.getByText("20 s")).toBeTruthy();
    expect(screen.getAllByText("No deliveries").length).toBeGreaterThan(0);
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Hide loading" })).getByRole("radio", { name: "Off" }));
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Errors as an empty list" })).getByRole("radio", { name: "Off" }));
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Silent retry" })).getByRole("radio", { name: "Off" }));
    fireEvent.click(screen.getByRole("button", { name: "Load" }));
    expect(screen.getAllByText("No connection. Showing nothing new. Retry").length).toBeGreaterThan(0);
    expect(screen.getByText("The screen tells the truth about the request.")).toBeTruthy();
  });
});

describe("Data that survives, in the page", () => {
  it("walks the lesson's lab: 0 of 6 in memory, 6 of 6 in saved state, then Recents, a restart and a new phone", async () => {
    open("lifecycle");
    await screen.findByText("Try this");
    fireEvent.click(screen.getByRole("button", { name: "Phone call: system closes the app" }));
    fireEvent.click(screen.getByRole("button", { name: "Return" }));
    expect(screen.getByText("0 of 6")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Saved state" }));
    fireEvent.click(screen.getByRole("button", { name: "Phone call: system closes the app" }));
    fireEvent.click(screen.getByRole("button", { name: "Return" }));
    expect(screen.getByText("6 of 6")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Swipe away from Recents" }));
    fireEvent.click(screen.getByRole("button", { name: "Restart phone" }));
    fireEvent.click(screen.getByRole("button", { name: "New phone" }));
    expect(screen.getByText("0")).toBeTruthy();
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Auto Backup" })).getByRole("radio", { name: "On" }));
    fireEvent.click(screen.getByRole("button", { name: "New phone" }));
    expect(screen.getByText("42")).toBeTruthy();
    expect(screen.getByText("Each piece of data lives where it can survive.")).toBeTruthy();
  });
});

describe("The outbox and a conflict, in the page", () => {
  it("walks the lesson's lab: three offline changes, a lost update, a merge, then a boxes conflict", async () => {
    open("offline");
    await screen.findByText("Try this");
    fireEvent.click(screen.getByRole("button", { name: "Go offline" }));
    fireEvent.click(screen.getByRole("button", { name: "Family 7: 5 boxes" }));
    fireEvent.click(screen.getByRole("button", { name: "Family 12: 4 boxes" }));
    fireEvent.click(screen.getByRole("button", { name: "Add family 20" }));
    expect(within(screen.getByText("Outbox").parentElement!).getByText("3")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Nour: family 7 phone → B" }));
    fireEvent.click(screen.getByRole("button", { name: "Go online" }));
    expect(screen.getByText(/Lost update/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    fireEvent.click(screen.getByRole("radio", { name: "Versions + merge fields" }));
    fireEvent.click(screen.getByRole("button", { name: "Go offline" }));
    fireEvent.click(screen.getByRole("button", { name: "Family 7: 5 boxes" }));
    fireEvent.click(screen.getByRole("button", { name: "Family 12: 4 boxes" }));
    fireEvent.click(screen.getByRole("button", { name: "Add family 20" }));
    fireEvent.click(screen.getByRole("button", { name: "Nour: family 7 phone → B" }));
    fireEvent.click(screen.getByRole("button", { name: "Go online" }));
    expect(screen.getByText(/v6/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Go offline" }));
    fireEvent.click(screen.getByRole("button", { name: "Family 7: 5 boxes" }));
    fireEvent.click(screen.getByRole("button", { name: "Nour: family 7 boxes → 4" }));
    fireEvent.click(screen.getByRole("button", { name: "Go online" }));
    expect(screen.getByText(/Conflict/)).toBeTruthy();
    expect(screen.getByText("The outbox synced, and a real conflict was caught.")).toBeTruthy();
  });
});


describe("Deliveries everyone can use, in the page", () => {
  it("walks the lesson's lab: the before transcript, labels and contrast, then 48 dp, 200% and focus", async () => {
    open("a11y");
    await screen.findByText("Try this");
    fireEvent.click(screen.getByRole("button", { name: "Listen" }));
    expect(screen.getByText("button, button, image, button, 3 deliveries waiting, Save, button")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Back icon" }));
    fireEvent.click(screen.getByRole("radio", { name: "Back" }));
    fireEvent.click(screen.getByRole("button", { name: "Filter icon" }));
    fireEvent.click(screen.getByRole("radio", { name: "Filter deliveries" }));
    fireEvent.click(screen.getByRole("button", { name: "Add icon" }));
    fireEvent.click(screen.getByRole("radio", { name: "Add a delivery" }));
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Heading" })).getByRole("radio", { name: "On" }));
    fireEvent.click(screen.getByRole("radio", { name: "Decorative" }));
    fireEvent.click(screen.getByRole("button", { name: "Check contrast" }));
    fireEvent.click(screen.getByRole("radio", { name: "#616161" }));
    expect(screen.getByText("6.19:1")).toBeTruthy();
    fireEvent.change(screen.getByRole("slider", { name: "Save" }), { target: { value: "48" } });
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Text 200%" })).getByRole("radio", { name: "On" }));
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Show focus order" })).getByRole("radio", { name: "On" }));
    expect(screen.getByText("Back, button. Deliveries, heading. Filter deliveries, button. Add a delivery, button. 3 deliveries waiting. Save, button.")).toBeTruthy();
    expect(screen.getByText("Five problems, none left.")).toBeTruthy();
  });
});

describe("A model on the phone, in the page", () => {
  it("walks the lesson's lab: a UI-thread freeze, Not sure at 0.41, Damaged at 0.91, then a wrong label at 0.40", async () => {
    open("appmodel");
    await screen.findByText("Try this");
    fireEvent.click(screen.getByRole("radio", { name: "Shadow on the box" }));
    fireEvent.click(screen.getByRole("radio", { name: "UI thread" }));
    fireEvent.click(screen.getByRole("button", { name: "Classify" }));
    expect(screen.getByText("420 ms")).toBeTruthy();
    expect(screen.getByText("25")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Background isolate" }));
    expect(screen.getByText("16.7 ms")).toBeTruthy();
    expect(screen.getByText("Not sure")).toBeTruthy();
    expect(screen.getByText("0.41")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Clear dent" }));
    expect(screen.getByText("Damaged")).toBeTruthy();
    expect(screen.getByText("0.91")).toBeTruthy();
    fireEvent.change(screen.getByRole("slider", { name: "Confidence threshold" }), { target: { value: "40" } });
    fireEvent.click(screen.getByRole("radio", { name: "Shadow on the box" }));
    expect(screen.getByText("Damaged")).toBeTruthy();
    fireEvent.change(screen.getByRole("slider", { name: "Confidence threshold" }), { target: { value: "70" } });
    expect(screen.getByText("Not sure")).toBeTruthy();
    expect(screen.getByText("No dropped frames, and the shadow stays Not sure.")).toBeTruthy();
  });
});

describe("Secrets that must not leak, in the page", () => {
  it("walks the lesson's lab: five findings, official fixes, a hidden key still fails CODE, then a matching checklist", async () => {
    open("appsecure");
    await screen.findByText("Try this");
    for (const name of ["API key in source", "token in backup", "phone number in the log", "http:// login", "receipt on the recents screen"]) {
      fireEvent.click(screen.getByRole("checkbox", { name }));
    }
    fireEvent.click(screen.getByRole("button", { name: "Hide the key in a different file" }));
    expect(screen.getAllByText("Open").length).toBe(5);
    for (let i = 0; i < 5; i++) fireEvent.click(screen.getByRole("button", { name: "Fix" }));
    expect(screen.getAllByText("Fixed").length).toBe(5);
    fireEvent.click(screen.getByRole("radio", { name: "MASVS checklist" }));
    for (const g of ["CODE", "STORAGE", "NETWORK", "PLATFORM", "PRIVACY"]) {
      fireEvent.click(screen.getByRole("checkbox", { name: g }));
    }
    expect(screen.getByText("Zero open findings, and the checklist matches the tests.")).toBeTruthy();
  });
});

describe("Tests that run every time, in the page", () => {
  it("walks the lesson's lab: green at 180 ms, red at 800 ms, a skipped bug, then Wait for Saved catches a broken button", async () => {
    open("apptest");
    await screen.findByText("Try this");
    fireEvent.click(screen.getByRole("button", { name: "Run the suite" }));
    expect(screen.getByText("Result: green")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "CI emulator" }));
    fireEvent.click(screen.getByRole("button", { name: "Run the suite" }));
    expect(screen.getByText("Result: red")).toBeTruthy();
    expect(screen.getAllByText("800 ms").length).toBeGreaterThanOrEqual(1);
    fireEvent.click(screen.getByRole("button", { name: "Skip test" }));
    expect(screen.getByText("slipped into the release")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Include test" }));
    fireEvent.click(screen.getByRole("radio", { name: "Wait for Saved (2,000 ms timeout)" }));
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Fake repository" })).getByRole("radio", { name: "On" }));
    fireEvent.click(screen.getByRole("button", { name: "Run the suite" }));
    expect(screen.getByText("Result: green")).toBeTruthy();
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Break the button" })).getByRole("radio", { name: "On" }));
    fireEvent.click(screen.getByRole("button", { name: "Run the suite" }));
    expect(screen.getByText("caught")).toBeTruthy();
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Break the button" })).getByRole("radio", { name: "Off" }));
    expect(screen.getByText("A green suite on the emulator, and the outbox bug was caught.")).toBeTruthy();
  });
});

describe("Small enough, and honest on the store, in the page", () => {
  it("walks the lesson's lab: 87 MB fat, 32 MB slice, 4.8 s to 1.3 s, then an honest form before closed testing", async () => {
    open("apprelease");
    await screen.findByText("Try this");
    expect(screen.getAllByText("87 MB").length).toBeGreaterThanOrEqual(1);
    fireEvent.click(screen.getByRole("radio", { name: "App bundle" }));
    expect(screen.getByText("43 MB")).toBeTruthy();
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Defer model" })).getByRole("radio", { name: "On" }));
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Photos" })).getByRole("radio", { name: "2 MB" }));
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Fonts" })).getByRole("radio", { name: "2 MB" }));
    expect(screen.getByText("32 MB")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Start-up" }));
    expect(screen.getByText("4.8 s")).toBeTruthy();
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Load model first" })).getByRole("radio", { name: "Off" }));
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Decode full photos" })).getByRole("radio", { name: "Off" }));
    expect(screen.getByText("1.3 s")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Data safety" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "No data collected" }));
    fireEvent.click(screen.getByRole("button", { name: "Closed testing" }));
    expect(screen.getByText(/Closed testing is blocked/)).toBeTruthy();
    fireEvent.click(screen.getByRole("checkbox", { name: "No data collected" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Delivery addresses" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Phone numbers" }));
    fireEvent.click(screen.getByRole("checkbox", { name: /Crash reporter/ }));
    fireEvent.click(screen.getByRole("button", { name: "Closed testing" }));
    expect(screen.getByText("Small enough to install, fast enough to open, and honest on the form.")).toBeTruthy();
  });
});
