import { describe, expect, it } from "vitest";
import {
  ANSWER_BYTES_A_DAY, HAS_PEOPLE, PICTURE_24_BYTES_A_DAY, PICTURE_96_BYTES_A_DAY, SCENES,
  allSixRight, features, kbFromBytes, peopleScore, picture, stretch, verdict,
} from "../../src/labs/apps/edgecam/model";

describe("edgecam model — exact lesson figures", () => {
  it("version 1 features and official scores at line 0.50", () => {
    expect(features("full", 1)).toEqual({ spots: 20, stripes: 0 });
    expect(features("two", 1)).toEqual({ spots: 2, stripes: 0 });
    expect(features("empty", 1)).toEqual({ spots: 0, stripes: 0 });
    expect(features("sun", 1)).toEqual({ spots: 0, stripes: 6 });
    expect(features("dark", 1)).toEqual({ spots: 1, stripes: 0 });
    expect(features("bag", 1)).toEqual({ spots: 1, stripes: 0 });
    expect(peopleScore("full", 1)).toBe(1);
    expect(peopleScore("two", 1)).toBe(0.8);
    expect(peopleScore("empty", 1)).toBe(0.1);
    expect(peopleScore("sun", 1)).toBe(0.55);
    expect(peopleScore("dark", 1)).toBe(0.4);
    expect(peopleScore("bag", 1)).toBe(0.4);
    const at = (id: typeof SCENES[number]) => verdict(id, 1, 0.5);
    expect(at("full")).toMatchObject({ yes: true, right: true });
    expect(at("two")).toMatchObject({ yes: true, right: true });
    expect(at("empty")).toMatchObject({ yes: false, right: true });
    expect(at("sun")).toMatchObject({ yes: true, right: false });
    expect(at("dark")).toMatchObject({ yes: false, right: false });
    expect(at("bag")).toMatchObject({ yes: false, right: true });
    expect(allSixRight(1, 0.5)).toBe(false);
  });

  it("version 2 stretches brightness, fixes Sun patch and Dark evening, and gets all six right", () => {
    expect(features("sun", 2)).toEqual({ spots: 0, stripes: 6 });
    expect(features("dark", 2)).toEqual({ spots: 2, stripes: 0 });
    expect(peopleScore("sun", 2)).toBe(0);
    expect(peopleScore("dark", 2)).toBe(0.8);
    expect(allSixRight(2, 0.5)).toBe(true);
    for (const id of SCENES) {
      expect(verdict(id, 2, 0.5).right, id).toBe(true);
      expect(HAS_PEOPLE.has(id)).toBe(["full", "two", "dark"].includes(id));
    }
  });

  it("bytes a day: 1,440 for the answer, 829 KB for 24 × 24, 13,271 KB for 96 × 96", () => {
    expect(ANSWER_BYTES_A_DAY).toBe(1_440);
    expect(PICTURE_24_BYTES_A_DAY).toBe(829_440);
    expect(kbFromBytes(PICTURE_24_BYTES_A_DAY)).toBe(829);
    expect(PICTURE_96_BYTES_A_DAY).toBe(13_271_040);
    expect(kbFromBytes(PICTURE_96_BYTES_A_DAY)).toBe(13_271);
  });

  it("stretch maps the darkest pixel to 0 and the lightest to 255", () => {
    const s = stretch(picture("dark"));
    const flat = s.flat();
    expect(Math.min(...flat)).toBe(0);
    expect(Math.max(...flat)).toBe(255);
  });
});
