/** Official layer and hall-detector figures from iot-m11-3, plus an illustrative board-fit model from the university plan. */

export type StepId = "layer" | "memory";
export type ConvKind = "standard" | "depthwise";
export type MemoryPreset = "hall" | "board";
export type Bits = 32 | 16 | 8;

export const INPUT_OPTIONS = [24, 48, 96] as const;
export const CHANNEL_OPTIONS = [16, 32, 64, 128] as const;
export const KERNEL_OPTIONS = [3, 5] as const;
export const DEFAULT_INPUT = 48;
export const DEFAULT_CIN = 32;
export const DEFAULT_COUT = 64;
export const DEFAULT_KERNEL = 3;

export interface LayerCounts {
  kind: ConvKind;
  input: number;
  cin: number;
  cout: number;
  kernel: number;
  weights: number;
  macs: number;
}

export function standardWeights(cin: number, cout: number, kernel: number): number {
  return kernel * kernel * cin * cout;
}

export function depthwiseWeights(cin: number, cout: number, kernel: number): number {
  return kernel * kernel * cin + cin * cout;
}

export function layerCounts(kind: ConvKind, input: number, cin: number, cout: number, kernel: number): LayerCounts {
  const weights = kind === "standard" ? standardWeights(cin, cout, kernel) : depthwiseWeights(cin, cout, kernel);
  const macs = input * input * weights;
  return { kind, input, cin, cout, kernel, weights, macs };
}

/** Times fewer: official 48×48, 32→64, 3×3 is 7.9. */
export function timesFewer(_input: number, cin: number, cout: number, kernel: number): number {
  const a = standardWeights(cin, cout, kernel);
  const b = depthwiseWeights(cin, cout, kernel);
  return Math.round((a / b) * 10) / 10;
}

export const HALL = {
  input: 96,
  bytes: 96 * 96, // 9,216
  params: 36_626,
  macs: 3_700_000,
  flashLimit: 250_000, // 250 KB
  macLimit: 60_000_000,
} as const;

export function kb(bytes: number): number {
  return Math.round(bytes / 1_000);
}

export function hallFits(): { flashKB: number; macs: number; fitsFlash: boolean; fitsMacs: boolean } {
  const flashBytes = HALL.params * 4;
  return {
    flashKB: kb(flashBytes),
    macs: HALL.macs,
    fitsFlash: flashBytes <= HALL.flashLimit,
    fitsMacs: HALL.macs <= HALL.macLimit,
  };
}

/** Illustrative custom network for the university “fit in 64 KB, keep 90%” try-it. */
export const NEURON_OPTIONS = [8, 16, 32, 64, 128] as const;
export const LAYER_OPTIONS = [1, 2, 3] as const;
export const DEFAULT_NEURONS = 32;
export const DEFAULT_LAYERS = 2;
export const DEFAULT_BITS: Bits = 32;
export const FLASH_TARGET = 64_000; // 64 KB

export function boardParams(layers: number, neurons: number): number {
  // 490 MFCC inputs, then (layers − 1) hidden layers, then 4 outputs.
  return 490 * neurons + Math.max(0, layers - 1) * neurons * neurons + neurons * 4;
}

export function boardBytes(layers: number, neurons: number, bits: Bits, prunePct: number): number {
  const kept = (100 - prunePct) / 100;
  return Math.round(boardParams(layers, neurons) * (bits / 8) * kept);
}

/** Illustrative accuracy: 8-bit costs about one point, heavy pruning costs more. */
export function boardAccuracy(layers: number, neurons: number, bits: Bits, prunePct: number): number {
  const base = 88 + 2 * layers + Math.round(neurons / 16);
  const bitPen = bits === 32 ? 0 : bits === 16 ? 0.5 : 1;
  const prunePen = prunePct / 20;
  return Math.max(70, Math.min(99, Math.round((base - bitPen - prunePen) * 10) / 10));
}

export function fitsFlash(bytes: number, limit = FLASH_TARGET): boolean {
  return bytes <= limit;
}

export const BOARDS = {
  small: { ram: 256_000, flash: 1_000_000 },
  large: { ram: 520_000, flash: 4_000_000 },
  cheap: { ram: 64_000, flash: 64_000 },
} as const;

export function levels(flags: {
  officialStd: boolean; officialDw: boolean;
  altOut: boolean; altIn: boolean;
  seenHall: boolean;
}): { l1: boolean; l2: boolean; l3: boolean } {
  return {
    l1: flags.officialStd && flags.officialDw,
    l2: flags.altOut && flags.altIn,
    l3: flags.seenHall,
  };
}
