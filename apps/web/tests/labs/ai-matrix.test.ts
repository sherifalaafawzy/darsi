import {
  BATCH_DAYS, DAY_CLOUDY, DAY_SEASON, HAT_B, HAT_W, LAYER_2X3, LAYER_IN, LOST_OASIS, MIRROR, PIXEL, PLANE, QUARTER,
  READER_BIASES, READERS, SARA_B, SARA_W, STACK_W1, STACK_W2, YOU_B, YOU_W,
  batchProduct, det2, isMirror, layer, matVec, neuron, oneLayerEquivalent, shapeFits, stackForward,
} from "../../src/labs/apps/matrix/model";

describe("Matrix official figures", () => {
  it("sends (1, 2) to (4, 2) with area 2, and turns a quarter turn", () => {
    expect(matVec(PLANE, PIXEL)).toEqual([4, 2]);
    expect(det2(PLANE)).toBe(2);
    expect(matVec(QUARTER, PIXEL)).toEqual([-2, 1]);
    expect(isMirror(MIRROR)).toBe(true);
  });

  it("feeds (3, 1, 2) into the 2×3 layer and warns when the input length is 2", () => {
    expect(matVec(LAYER_2X3, LAYER_IN)).toEqual([7, 3]);
    expect(shapeFits(LAYER_2X3, LAYER_IN)).toBe(true);
    expect(shapeFits(LAYER_2X3, [1, 2])).toBe(false);
  });

  it("shows both stack routes as 2, the equivalent 2, 0, then ReLU changing (−1, 1) to −1", () => {
    expect(oneLayerEquivalent(STACK_W1, STACK_W2)).toEqual([[2, 0]]);
    const a = stackForward(STACK_W1, STACK_W2, [1, 2], "none");
    expect(a.two).toEqual([2]);
    expect(a.shortcut).toEqual([2]);
    expect(a.collapses).toBe(true);
    const b = stackForward(STACK_W1, STACK_W2, [-1, 1], "none");
    expect(b.two).toEqual([-2]);
    const c = stackForward(STACK_W1, STACK_W2, [-1, 1], "relu");
    expect(c.mid).toEqual([-1, 1]);
    expect(c.two).toEqual([-1]);
    expect(c.shortcut).toEqual([-2]);
    expect(c.collapses).toBe(false);
  });

  it("scores Lost Oasis as 4, 3, 1, then poetry 2 as 2, 3, 5", () => {
    expect(neuron(YOU_W, YOU_B, LOST_OASIS)).toBe(4);
    expect(layer(READERS, READER_BIASES, LOST_OASIS)).toEqual([4, 3, 1]);
    expect(layer(READERS, READER_BIASES, [2, 1, 2])).toEqual([2, 3, 5]);
    expect(neuron(SARA_W, SARA_B, [2, 1, 2])).toBe(5);
  });

  it("shows umbrella and sun-hat sums (3, -2), day (0, 0, 1) as (1, 2), and a batch of six numbers", () => {
    expect(layer(HAT_W, HAT_B, DAY_CLOUDY)).toEqual([3, -2]);
    expect(layer(HAT_W, HAT_B, DAY_SEASON)).toEqual([1, 2]);
    expect(batchProduct(HAT_W, BATCH_DAYS)).toEqual([[4, 2, 3], [-3, 1, -1]]);
    // plus biases: (3, 1, 2) and (−2, 2, 0)
    const withBias = batchProduct(HAT_W, BATCH_DAYS).map((row, i) => row.map((v) => v + HAT_B[i]));
    expect(withBias).toEqual([[3, 1, 2], [-2, 2, 0]]);
  });
});
