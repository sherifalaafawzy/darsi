import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import { TRACK_TONES, TrackChip } from "@darsi/design-system";
import type { ReactNode } from "react";
import type { Settings, TrackDef } from "../src/content/types";
import { I18nProvider } from "../src/i18n";

// The settings file is the only thing read from the network here.
const m = vi.hoisted(() => ({ settings: null as Settings | null }));
vi.mock("../src/content/load", async (orig) => ({ ...(await orig<typeof import("../src/content/load")>()), loadSettings: async () => m.settings, forgetSettings: () => {} }));

const { SettingsProvider, useTracks } = await import("../src/content/settings");
const { BUILTIN_TRACKS, mergeTracks, levelsByTrack } = await import("../src/content/tracks");
const { TRACK_TONE_IDS } = await import("../src/content/validate");
const { placementNext } = await import("../src/screens/Onboarding");
const { useHistory } = await import("../src/cms/history");

// A track a platform admin added (every id in BUILTIN_TRACKS is built in).
const geo: TrackDef = { id: "geo", name: { en: "Geography", ar: "الجغرافيا" }, icon: "globe", tone: "leaf", levels: 6, levelNames: [{ en: "Basics" }], order: 3 };
const builtIn = BUILTIN_TRACKS.map((t) => t.id);
const wrap = (lang = "en") => ({ children }: { children: ReactNode }) => <I18nProvider lang={lang}><SettingsProvider lang={lang}>{children}</SettingsProvider></I18nProvider>;

beforeEach(() => { m.settings = null; });

describe("mergeTracks", () => {
  it("keeps every built-in track, with its own colour and icon, and sorts by order", () => {
    const merged = mergeTracks([{ ...BUILTIN_TRACKS[2], tone: "slate", icon: "book", hidden: true, order: 10 }, geo]);
    expect(merged.map((t) => t.id)).toEqual(["ai", "iot", "code", "geo", "data", "agents", "opt", "aisec", "data-science", "robotics", "cyber"]);
    expect(merged.at(-1)).toMatchObject({ tone: "hibiscus", icon: "cyber", hidden: true, builtIn: true });
    expect(levelsByTrack(merged).get("geo")).toBe(6);
  });
});

describe("useTracks", () => {
  it("starts with the built-in tracks, then uses the published settings", async () => {
    m.settings = { version: 2, tracks: [{ ...BUILTIN_TRACKS[0], name: { en: "Artificial intelligence", ar: "الذكاء الاصطناعي" }, levels: 5 }, { ...BUILTIN_TRACKS[1], hidden: true }, geo] };
    const { result } = renderHook(() => useTracks(), { wrapper: wrap() });
    expect(result.current.all.map((t) => t.id)).toEqual(builtIn);
    await waitFor(() => expect(result.current.all).toHaveLength(builtIn.length + 1));
    expect(result.current.visible.map((t) => t.id)).toEqual(["ai", "cyber", "code", "geo", "data", "agents", "opt", "aisec", "data-science", "robotics"]);
    expect(result.current.name("ai")).toBe("Artificial intelligence");
    expect(result.current.of("ai").levels).toBe(5);
    expect(result.current.levelName("geo", 1)).toBe("Basics");
    expect(result.current.levelName("geo", 2)).toBe("Level 2");
    expect(result.current.order("geo")).toBe(3);
  });

  it("shows a track nobody set up under its id, in neutral colours", () => {
    const { result } = renderHook(() => useTracks(), { wrapper: wrap() });
    expect(result.current.name("rocketry")).toBe("rocketry");
    expect(result.current.of("rocketry")).toMatchObject({ tone: "slate", icon: "learn" });
    expect(result.current.order("rocketry")).toBeGreaterThan(100);
  });

  it("tells the design system each track's colour and icon", async () => {
    m.settings = { version: 1, tracks: [geo] };
    const { container } = render(<TrackChip track="geo">Geography</TrackChip>, { wrapper: wrap() });
    await waitFor(() => expect(container.querySelector(".dr-chip")?.className).toContain("dr-tr-leaf"));
    render(<TrackChip track="ai">AI</TrackChip>, { wrapper: wrap() });
    expect(screen.getByText("AI").closest(".dr-chip")?.className).toContain("dr-tr-sunbird");
  });

  it("uses a saved list at once (the Tracks page)", async () => {
    const { result } = renderHook(() => useTracks(), { wrapper: wrap() });
    act(() => result.current.apply([...BUILTIN_TRACKS, geo]));
    expect(result.current.of("geo").levels).toBe(6);
  });
});

describe("track colours", () => {
  it("are the same list in the validator and the design system", () => {
    expect([...TRACK_TONE_IDS]).toEqual([...TRACK_TONES]);
  });
});

describe("placementNext", () => {
  /** Runs answers through the check for one track; returns the level it places the learner at. */
  const run = (answers: boolean[], top = 4, start = 1) => {
    let st: Parameters<typeof placementNext>[0] = { level: start, asked: 0 };
    for (const ok of answers) {
      const r = placementNext(st, ok, top);
      if ("level" in r) return { level: r.level };
      st = r.state;
    }
    return { level: -1 }; // still asking
  };
  it("asks two per level and stops at the first level not passed", () => {
    expect(run([false]).level).toBe(1); // nothing known: Beginner, after one question
    expect(run([true, false]).level).toBe(1); // a level needs both right
    expect(run([true, true, false]).level).toBe(2);
    expect(run([true, true, true, true, true, false]).level).toBe(3);
    expect(run([true, true, true, true, true, true, true, true]).level).toBe(4); // every level passed: the top
    expect(run([true, true, true]).level).toBe(-1); // still asking level 2
  });
  it("from a student's stage, moves up after a pass and down after a miss", () => {
    expect(run([true, true, false], 4, 3).level).toBe(4); // upper secondary knows level 3: starts at 4
    expect(run([true, true, true, true], 4, 3).level).toBe(4); // and at the top
    expect(run([false, true, true], 4, 3).level).toBe(3); // missed 3, knows 2: starts at 3
    expect(run([false, false, true, true], 4, 3).level).toBe(2); // missed 3 and 2, knows 1: starts at 2
    expect(run([false, false, false], 4, 3).level).toBe(1); // missed every level down to Beginner
    expect(run([false, true, false, true, true], 4, 3).level).toBe(2); // going down, a level needs both right too
  });
  it("works for tracks with fewer levels", () => {
    expect(run([true, true], 1).level).toBe(1);
    expect(run([true, true, true, true], 2).level).toBe(2);
  });
});

describe("useHistory", () => {
  it("merges quick typing in one place, keeps other changes apart, and undoes and redoes", () => {
    const { result } = renderHook(() => useHistory("a"));
    act(() => result.current.set("ab", "title"));
    act(() => result.current.set("abc", "title"));
    act(() => result.current.set("abc!"));
    expect(result.current.value).toBe("abc!");
    act(() => result.current.undo());
    expect(result.current.value).toBe("abc");
    act(() => result.current.undo());
    expect(result.current.value).toBe("a");
    expect(result.current.canUndo).toBe(false);
    act(() => result.current.redo());
    expect(result.current.value).toBe("abc");
    act(() => result.current.set("x"));
    expect(result.current.canRedo).toBe(false);
  });

  it("keeps the last 50 changes", () => {
    const { result } = renderHook(() => useHistory(0));
    for (let i = 1; i <= 60; i++) act(() => result.current.set(i));
    for (let i = 0; i < 60; i++) act(() => result.current.undo());
    expect(result.current.value).toBe(10);
  });
});
