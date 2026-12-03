import { cosine, distance, KARIM_SCHOOL, KARIM_UNI, nearButNotAlike, r1, r2, scale, schoolTable, uniTable, YOU } from "../../src/labs/apps/similarity/model";

describe("Similarity official figures", () => {
  it("prints Mona’s table: Karim 2.24 and 1.00, Hana 1.41 and 0.80", () => {
    const t = uniTable();
    expect(t.karim).toEqual({ distance: 2.24, cosine: 1 });
    expect(t.hana).toEqual({ distance: 1.41, cosine: 0.8 });
  });

  it("grows Karim’s distance after Scale B ×2 while the cosine stays 1.00", () => {
    const doubled = scale([4, 2], 2);
    expect(doubled).toEqual([8, 4]);
    expect(r2(cosine([2, 1], doubled))).toBe(1);
    expect(distance([2, 1], doubled)).toBeGreaterThan(distance([2, 1], [4, 2]));
  });

  it("prints the school table: Sara 36.1, Karim cosine 1.00, doubled Karim 123.7", () => {
    const t = schoolTable();
    expect(t.sara.distance).toBe(36.1);
    expect(t.sara.cosine).toBe(0.65);
    expect(t.karim.cosine).toBe(1);
    expect(r1(distance(YOU, scale(KARIM_SCHOOL, 2)))).toBe(123.7);
    expect(r2(cosine(YOU, scale(KARIM_SCHOOL, 2)))).toBe(1);
  });

  it("flags a point nearer than Karim but less alike than Hana", () => {
    expect(nearButNotAlike([0.5, 1.5])).toBe(true);
    expect(nearButNotAlike(KARIM_UNI)).toBe(false);
  });
});
