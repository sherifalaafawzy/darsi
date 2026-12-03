import { MATHS_LIKE_ARABIC_18, PUPILS, QUERY, RAW_TOTALS, TEXTS, YOU_Z, Z_TOTALS, nearest, rank, rawTotal, z, zTotal } from "../../src/labs/apps/mathnormal/model";

describe("Normal official figures", () => {
  it("gives z-scores 1.0 and 2.0, and 35 as the maths mark that stands out like Arabic 18", () => {
    expect(YOU_Z).toEqual({ arabic: 1, maths: 2 });
    expect(MATHS_LIKE_ARABIC_18).toBe(35);
    expect(z(18, 17, 1)).toBe(1);
    expect(z(40, 30, 5)).toBe(2);
  });

  it("swaps Mona and Omar when ranking by z-scores instead of raw totals", () => {
    const raw = Object.fromEntries(PUPILS.map((p) => [p.id, rawTotal(p)]));
    const zs = Object.fromEntries(PUPILS.map((p) => [p.id, Math.round(zTotal(p) * 10) / 10]));
    expect(raw).toEqual(RAW_TOTALS);
    expect(zs).toEqual(Z_TOTALS);
    expect(rank(PUPILS, "raw").map((p) => p.id)).toEqual(["you", "omar", "mona", "laila"]);
    expect(rank(PUPILS, "z").map((p) => p.id)).toEqual(["you", "mona", "omar", "laila"]);
  });

  it("changes the nearest neighbour after standardising", () => {
    expect(nearest(QUERY, TEXTS, "raw").id).toBe("note");
    expect(nearest(QUERY, TEXTS, "standardised").id).toBe("advert");
  });
});
