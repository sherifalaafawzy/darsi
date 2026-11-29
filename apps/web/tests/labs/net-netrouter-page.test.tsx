import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { I18nProvider } from "../../src/i18n";
import { StoreProvider } from "../../src/state/store";

vi.mock("../../src/platform", async (orig) => ({ ...(await orig<typeof import("../../src/platform")>()), storage: { get: async () => undefined, set: async () => {}, remove: async () => {} }, onMeteredConnection: () => false }));
const { LabApp } = await import("../../src/screens/Labs");

describe("Lock down your router in the page", () => {
  it("keeps the settings locked until every device is marked right, then 7 doors fall to 0 and hiding the name does not move it", async () => {
    render(<StoreProvider><I18nProvider lang="en"><MemoryRouter initialEntries={["/labs/netrouter"]}><Routes><Route path="/labs/:id" element={<LabApp />} /></Routes></MemoryRouter></I18nProvider></StoreProvider>);
    const wps = (await screen.findByRole("radiogroup", { name: "WPS" })) as HTMLElement;
    expect(within(wps).getByRole("radio", { name: "Off" }).matches(":disabled")).toBe(true);
    const ours = screen.getAllByRole("button", { name: "Ours" });
    const check = screen.getAllByRole("button", { name: "Check" });
    for (let i = 0; i < 9; i++) fireEvent.click(i === 3 || i === 8 ? check[i] : ours[i]);
    expect(screen.getByText("9 of 9 marked right")).toBeTruthy();
    const pick = (group: string, option: string) => fireEvent.click(within(screen.getByRole("radiogroup", { name: group })).getByRole("radio", { name: option }));
    pick("Wi-Fi security", "WPA2/WPA3"); pick("Wi-Fi password", "Four random words");
    expect(screen.getByText(/Dropped off/)).toBeTruthy();
    pick("WPS", "Off"); pick("Admin password", "Change"); pick("Firmware", "Update"); pick("Remote management", "Off");
    pick("Guest network", "On"); pick("Keep guests apart", "On"); pick("Living-TV", "Guest network");
    expect(screen.getByText("None: every door is closed.")).toBeTruthy();
    pick("Hide network name", "On");
    expect(screen.getByText("None: every door is closed.")).toBeTruthy();
  });
});
