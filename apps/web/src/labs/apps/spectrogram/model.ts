/** Official Kitchen-timer, field-test and stream figures from the school plan and iot-h2 / iot-m10 / iot-m11. Synthesised clips only. */

export type CaseId = "timer" | "sound";
export type SoundStep = "picture" | "stream";
export type ClipId =
  | "timerMum" | "timerDad" | "timerSister" | "timerGrandpa"
  | "tamer" | "other" | "kettle" | "tv" | "street";
export type SignalId = "motorNormal" | "motorDry";
export type Keep = "bands" | "mfcc";

export const LINE = 0.75;
export const SAMPLE_RATE = 16_000;
export const DEFAULT_FRAME_MS = 30;
export const DEFAULT_HOP_MS = 20;
export const FRAME_MS_OPTIONS = [25, 30] as const;
export const HOP_MS_OPTIONS = [10, 20] as const;
export const BANDS = 40;
export const MFCCS = 10;

export const CLIPS: readonly ClipId[] = [
  "timerMum", "timerDad", "timerSister", "timerGrandpa", "tamer", "other", "kettle", "tv", "street",
];
export const TIMER_CLIPS: ReadonlySet<ClipId> = new Set(["timerMum", "timerDad", "timerSister", "timerGrandpa"]);

export interface TrainState {
  tamerAdded: boolean;
  trained: boolean;
  kitchenNoise: boolean;
}

export const INITIAL_TRAIN: TrainState = { tamerAdded: false, trained: false, kitchenNoise: false };

/** Official keyword scores at line 0.75. */
export function clipScore(clip: ClipId, train: TrainState): number {
  const after = train.tamerAdded && train.trained;
  const noise = after && train.kitchenNoise;
  if (TIMER_CLIPS.has(clip)) return noise ? 0.88 : after ? 0.92 : 0.94;
  if (clip === "tamer") return after ? 0.22 : 0.81;
  if (clip === "other") return after ? 0.10 : 0.18;
  // kettle, tv, street
  return after ? 0.14 : 0.28;
}

export function aboveLine(clip: ClipId, train: TrainState, line = LINE): boolean {
  return clipScore(clip, train) >= line;
}

export interface FieldCounts { adults: [number, number]; children: [number, number]; older: [number, number] }

/** Before extra voices: adults 15 of 16, children 9 of 16, older adults 11 of 16, overall 35 of 48 (73%). After both groups and Train again: 14 of 16 and 14 of 16, overall 43 of 48. */
export function fieldCounts(balanced: boolean): FieldCounts {
  return balanced
    ? { adults: [15, 16], children: [14, 16], older: [14, 16] }
    : { adults: [15, 16], children: [9, 16], older: [11, 16] };
}

export function fieldOverall(c: FieldCounts): { right: number; total: number; pct: number } {
  const right = c.adults[0] + c.children[0] + c.older[0];
  const total = c.adults[1] + c.children[1] + c.older[1];
  return { right, total, pct: Math.round((100 * right) / total) };
}

export function groupPct(pair: readonly [number, number]): number {
  return Math.round((100 * pair[0]) / pair[1]);
}

export function samples(ms: number): number {
  return Math.round((SAMPLE_RATE * ms) / 1000);
}

/** Whole frames in a recording: 1 + (length − size) // hop. */
export function frameCount(length: number, size: number, hop: number): number {
  if (size > length || hop < 1) return 0;
  return 1 + Math.floor((length - size) / hop);
}

export function spectrogramShape(frameMs: number, hopMs: number, keep: Keep): { frames: number; bands: number; numbers: number } {
  const frames = frameCount(SAMPLE_RATE, samples(frameMs), samples(hopMs));
  const bands = keep === "mfcc" ? MFCCS : BANDS;
  return { frames, bands, numbers: frames * bands };
}

/** A made-up  frames × bands  picture of the clip or motor, no real voices. Values 0–1. */
export function picture(id: ClipId | SignalId, frameMs: number, hopMs: number, keep: Keep): number[][] {
  const { frames, bands } = spectrogramShape(frameMs, hopMs, keep);
  const seed = hash(id);
  const rows: number[][] = [];
  for (let t = 0; t < frames; t++) {
    const row: number[] = [];
    for (let b = 0; b < bands; b++) {
      const x = t / Math.max(1, frames - 1);
      const y = b / Math.max(1, bands - 1);
      let v = 0.08 + 0.04 * bit(seed, t + b);
      if (id.startsWith("timer")) {
        const ridge = Math.exp(-((y - 0.35 - 0.15 * Math.sin(x * Math.PI * 2)) ** 2) / 0.02);
        const ridge2 = Math.exp(-((y - 0.62) ** 2) / 0.015) * Math.exp(-((x - 0.45) ** 2) / 0.08);
        v += 0.75 * ridge + 0.55 * ridge2;
      } else if (id === "tamer") {
        const ridge = Math.exp(-((y - 0.32 - 0.18 * Math.sin(x * Math.PI * 2 + 0.6)) ** 2) / 0.02);
        const ridge2 = Math.exp(-((y - 0.55) ** 2) / 0.02) * Math.exp(-((x - 0.4) ** 2) / 0.1);
        v += 0.7 * ridge + 0.5 * ridge2;
      } else if (id === "other") {
        v += 0.45 * Math.exp(-((y - 0.2 - 0.5 * x) ** 2) / 0.04);
      } else if (id === "kettle" || id === "tv" || id === "street") {
        v += 0.25 + 0.35 * ((Math.sin((t + seed) * 1.7 + b * 0.4) + 1) / 2) * (id === "kettle" ? y : 1 - 0.4 * y);
      } else if (id === "motorNormal") {
        v += 0.55 * Math.exp(-((y - 0.25) ** 2) / 0.03) + 0.2 * Math.exp(-((y - 0.5) ** 2) / 0.05);
      } else {
        // motor dry: stronger high bands
        v += 0.4 * Math.exp(-((y - 0.25) ** 2) / 0.03) + 0.7 * Math.exp(-((y - 0.75) ** 2) / 0.04);
      }
      row.push(Math.max(0, Math.min(1, v)));
    }
    rows.push(row);
  }
  return rows;
}

function hash(id: string): number {
  let n = 0;
  for (let i = 0; i < id.length; i++) n = (n * 33 + id.charCodeAt(i)) >>> 0;
  return n;
}
function bit(seed: number, i: number): number {
  const x = Math.sin(seed * 0.001 + i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

export interface StreamResult {
  detections: number;
  trueDetects: number;
  falseAccepts: number;
  falseRejects: number;
  faPerHour: number;
}

function pack(threshold: number, smooth: number, quietS: number, taught: boolean): string {
  return `${threshold.toFixed(1)}|${smooth}|${quietS}|${taught ? 1 : 0}`;
}

/** Official one-minute “Ya Morshed” stream: 10 keywords, “Ya Mohamed” four times, 3 coughs and a slammed door. */
const STREAM_OFFICIAL: Record<string, StreamResult> = {
  [pack(0.5, 1, 0, false)]: { detections: 161, trueDetects: 10, falseAccepts: 151, falseRejects: 0, faPerHour: 9060 },
  [pack(0.5, 1, 1, false)]: { detections: 18, trueDetects: 10, falseAccepts: 8, falseRejects: 0, faPerHour: 480 },
  [pack(0.5, 5, 1, false)]: { detections: 14, trueDetects: 10, falseAccepts: 4, falseRejects: 0, faPerHour: 240 },
  [pack(0.5, 5, 0, false)]: { detections: 14, trueDetects: 10, falseAccepts: 4, falseRejects: 0, faPerHour: 240 },
  [pack(0.8, 1, 0, false)]: { detections: 6, trueDetects: 6, falseAccepts: 0, falseRejects: 4, faPerHour: 0 },
  [pack(0.8, 1, 1, false)]: { detections: 6, trueDetects: 6, falseAccepts: 0, falseRejects: 4, faPerHour: 0 },
  [pack(0.8, 5, 0, false)]: { detections: 6, trueDetects: 6, falseAccepts: 0, falseRejects: 4, faPerHour: 0 },
  [pack(0.8, 5, 1, false)]: { detections: 6, trueDetects: 6, falseAccepts: 0, falseRejects: 4, faPerHour: 0 },
  [pack(0.5, 5, 1, true)]: { detections: 10, trueDetects: 10, falseAccepts: 0, falseRejects: 0, faPerHour: 0 },
  [pack(0.5, 5, 0, true)]: { detections: 10, trueDetects: 10, falseAccepts: 0, falseRejects: 0, faPerHour: 0 },
  [pack(0.5, 1, 1, true)]: { detections: 14, trueDetects: 10, falseAccepts: 4, falseRejects: 0, faPerHour: 240 },
  [pack(0.5, 1, 0, true)]: { detections: 40, trueDetects: 10, falseAccepts: 30, falseRejects: 0, faPerHour: 1800 },
};

export function streamResult(threshold: number, smooth: number, quietS: number, taughtMohamed: boolean): StreamResult {
  const exact = STREAM_OFFICIAL[pack(threshold, smooth, quietS, taughtMohamed)];
  if (exact) return exact;
  // Nearby official 0.8 path (any smooth/quiet): 0 false accepts, 4 misses.
  if (Math.abs(threshold - 0.8) < 1e-9 && !taughtMohamed) {
    return { detections: 6, trueDetects: 6, falseAccepts: 0, falseRejects: 4, faPerHour: 0 };
  }
  if (Math.abs(threshold - 0.5) < 1e-9 && taughtMohamed && smooth >= 5) {
    return { detections: 10, trueDetects: 10, falseAccepts: 0, falseRejects: 0, faPerHour: 0 };
  }
  // Deterministic stand-in for other slider combinations; not quoted in the lessons.
  const t = threshold, sm = smooth, q = quietS;
  let fa = t <= 0.5 ? 151 : t <= 0.6 ? 40 : t <= 0.7 ? 8 : 0;
  if (q >= 1) fa = t <= 0.5 ? 8 : t <= 0.7 ? 2 : 0;
  if (sm >= 5 && q >= 1) fa = t <= 0.5 ? 4 : 0;
  if (taughtMohamed) fa = Math.max(0, fa - 4);
  const fr = t >= 0.8 ? 4 : t >= 0.7 ? 2 : 0;
  const trueDetects = 10 - fr;
  const detections = trueDetects + fa;
  return { detections, trueDetects, falseAccepts: fa, falseRejects: fr, faPerHour: fa * 60 };
}

/** Second-marks of each detection in the one-minute clip, for the red dots. Official totals only. */
export function detectionTimes(result: StreamResult): number[] {
  const n = result.detections;
  const keywords = [3, 7, 12, 18, 24, 31, 37, 44, 51, 56];
  const extras = [5.0, 5.4, 9.2, 15.0, 15.3, 22.1, 28.0, 28.4, 33.0, 40.2, 48.0, 48.3, 11.0, 20.5, 26.8, 35.4, 42.7, 53.2];
  if (n <= 10) return keywords.slice(0, result.trueDetects);
  if (n <= 18) return [...keywords.slice(0, result.trueDetects), ...extras.slice(0, result.falseAccepts)].sort((a, b) => a - b);
  const times = [...keywords];
  for (let i = 0; i < n - keywords.length; i++) times.push((i * 60) / Math.max(1, n - keywords.length + 1) + 0.4);
  return times.sort((a, b) => a - b).slice(0, n);
}

export function levels(flags: {
  seenTimerClip: boolean; seenTamerClip: boolean; testedTamerHigh: boolean;
  addedTamer: boolean; trainedTamer: boolean; testedTamerLow: boolean; testedTimerAfter: boolean; addedNoise: boolean; testedTimerNoise: boolean;
  fieldFirst: boolean; addedChildren: boolean; addedOlder: boolean; fieldTrained: boolean; fieldAgain: boolean;
  seenShape: boolean; changedFrameHop: boolean; seenMfcc: boolean; seenDry: boolean;
  stream161: boolean; streamQuiet: boolean; streamSmooth: boolean; stream08: boolean; streamTaught: boolean;
}): { l1: boolean; l2: boolean; l3: boolean } {
  return {
    l1: flags.seenTimerClip && flags.seenTamerClip && flags.testedTamerHigh && flags.addedTamer && flags.trainedTamer && flags.testedTamerLow && flags.testedTimerAfter && flags.addedNoise && flags.testedTimerNoise,
    l2: flags.fieldFirst && flags.addedChildren && flags.addedOlder && flags.fieldTrained && flags.fieldAgain,
    l3: flags.seenShape && flags.changedFrameHop && flags.seenMfcc && flags.seenDry && flags.stream161 && flags.streamQuiet && flags.streamSmooth && flags.stream08 && flags.streamTaught,
  };
}
