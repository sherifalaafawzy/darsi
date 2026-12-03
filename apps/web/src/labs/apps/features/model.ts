/** Official figures from the school and university Edge AI plans (pure, no randomness). */
export type CaseId = "steps" | "shake" | "sports" | "motor" | "record";
export type Activity = "walking" | "rolling" | "bouncing" | "sitting";
export type Rate = 10 | 25 | 50;
export type WindowS = 0.2 | 0.5 | 1 | 2;
export type ShakePerson = "cousin" | "aunt" | "neighbour" | "oldphone";
export type ShakeTest = "same" | "grandmother";
export type ShakeClass = "help" | "walk" | "bag";
export type SportsTrain = "g10" | "g7other";
export type SportsTest = "same" | "g7" | "g7new";
export type SportsClass = "hop" | "walk" | "stand";
export type MotorRec = "normal" | "dry" | "off";
export type MotorNoise = 0 | 0.03;
export type MotorStep = "window" | "features" | "classes";
export type MotorMethod = "example" | "centre" | "network";
export type MotorSplit = "window" | "home";

export const WALKING_10 = [1.0, 3.5, 4.5, 2.0, 0.5, 1.5, 3.5, 4.5, 1.5, 0.5];
export const ROLLING_10 = [0.6, 1.2, 0.8, 1.4, 0.7, 1.3, 0.9, 1.1, 0.8, 1.2];
export const SITTING_10 = [0.1, 0.2, 0.1, 0.1, 0.2, 0.1, 0.1, 0.2, 0.1, 0.1];
export const MYSTERY_10 = [0.5, 2.5, 4.0, 3.0, 1.0, 0.5, 3.0, 4.5, 2.0, 1.0];
/** Extra walking samples (after the official first second) so 0.2 s windows overlap the rolling cluster. */
const WALKING_TAIL = [0.6, 1.2, 4.5, 1.0, 0.8, 1.4, 3.5, 0.5, 0.7, 1.3, 4.2, 0.9, 0.6, 1.1, 3.8, 0.5, 1.2, 0.7, 4.0, 2.0];

export function mean(w: number[]): number {
  return w.reduce((a, b) => a + b, 0) / w.length;
}
export function peakToPeak(w: number[]): number {
  return Math.max(...w) - Math.min(...w);
}
export function roundTo(n: number, digits: number): number {
  const m = 10 ** digits;
  return Math.round(n * m) / m;
}

export const FIRST_FEATURES: Record<Activity | "mystery", { mean: number; p2p: number }> = {
  walking: { mean: 2.3, p2p: 4.0 },
  rolling: { mean: 1.0, p2p: 0.8 },
  bouncing: { mean: 1.0, p2p: 0.8 },
  sitting: { mean: 0.13, p2p: 0.1 },
  mystery: { mean: 2.2, p2p: 4.0 },
};

export function streamFor(activity: Activity, rate: Rate): number[] {
  const base = activity === "walking" ? [...WALKING_10, ...WALKING_TAIL]
    : activity === "sitting" ? [...SITTING_10, ...SITTING_10, ...SITTING_10]
    : [...ROLLING_10, ...ROLLING_10, ...ROLLING_10];
  return resample(base, rate);
}

/** Official traces are at 10 Hz; other rates are interpolated so a 1 s window keeps the same swing. */
export function resample(src10: number[], rate: Rate): number[] {
  if (rate === 10) return src10.slice();
  const duration = src10.length / 10;
  const n = Math.round(duration * rate);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const x = (i / rate) * 10;
    const j = Math.min(Math.floor(x), src10.length - 1);
    const f = x - j;
    const a = src10[j], b = src10[Math.min(j + 1, src10.length - 1)];
    out.push(a + f * (b - a));
  }
  return out;
}

export function windowsOf(stream: number[], rate: Rate, windowS: WindowS, hopS?: number): number[][] {
  const win = Math.round(rate * windowS);
  const hop = Math.max(1, Math.round(rate * (hopS ?? windowS)));
  const out: number[][] = [];
  for (let i = 0; i + win <= stream.length; i += hop) out.push(stream.slice(i, i + win));
  return out;
}

export function dotsFor(activity: Activity, rate: Rate, windowS: WindowS): { mean: number; p2p: number }[] {
  return windowsOf(streamFor(activity, rate), rate, windowS).map((w) => ({ mean: mean(w), p2p: peakToPeak(w) }));
}

export function walkingOverlapsRolling(rate: Rate, windowS: WindowS): boolean {
  const r = dotsFor("rolling", rate, windowS);
  if (!r.length) return false;
  const minM = Math.min(...r.map((d) => d.mean)), maxM = Math.max(...r.map((d) => d.mean));
  const minP = Math.min(...r.map((d) => d.p2p)), maxP = Math.max(...r.map((d) => d.p2p));
  const padM = (maxM - minM) * 0.15 + 0.05, padP = (maxP - minP) * 0.15 + 0.05;
  return dotsFor("walking", rate, windowS).some((d) => d.mean >= minM - padM && d.mean <= maxM + padM && d.p2p >= minP - padP && d.p2p <= maxP + padP);
}

export const CLASS_CENTRES: Record<Exclude<Activity, "bouncing">, { mean: number; p2p: number }> = {
  walking: FIRST_FEATURES.walking,
  rolling: FIRST_FEATURES.rolling,
  sitting: FIRST_FEATURES.sitting,
};

export function nearestClass(point: { mean: number; p2p: number }): Exclude<Activity, "bouncing"> {
  let best: Exclude<Activity, "bouncing"> = "walking";
  let bestD = Infinity;
  (Object.keys(CLASS_CENTRES) as (keyof typeof CLASS_CENTRES)[]).forEach((k) => {
    const c = CLASS_CENTRES[k];
    const d = (point.mean - c.mean) ** 2 + (point.p2p - c.p2p) ** 2;
    if (d < bestD) { bestD = d; best = k; }
  });
  return best;
}

export type ConfRow<C extends string> = Record<C, number>;
export type ShakeResult = {
  correct: number; total: number; pct: number;
  rows: Record<ShakeClass, ConfRow<ShakeClass>>;
};

const SHAKE_CLASSES: ShakeClass[] = ["help", "walk", "bag"];
function shakeRows(help: [number, number, number], walk: [number, number, number], bag: [number, number, number]): ShakeResult {
  const rows: Record<ShakeClass, ConfRow<ShakeClass>> = {
    help: { help: help[0], walk: help[1], bag: help[2] },
    walk: { help: walk[0], walk: walk[1], bag: walk[2] },
    bag: { help: bag[0], walk: bag[1], bag: bag[2] },
  };
  let correct = 0, total = 0;
  for (const t of SHAKE_CLASSES) for (const p of SHAKE_CLASSES) {
    total += rows[t][p];
    if (t === p) correct += rows[t][p];
  }
  return { correct, total, pct: Math.round((100 * correct) / total), rows };
}

/** Fixed official (and interpolating) confusion tables. Same-recordings is a leaked split, never a live random draw. */
export function shakeResult(training: Iterable<ShakePerson>, testOn: ShakeTest): ShakeResult | null {
  const set = new Set(training);
  if (set.size === 0) return null;
  if (testOn === "same") return shakeRows([32, 0, 1], [0, 33, 0], [1, 1, 32]); // 97 of 100
  const extras = (["aunt", "neighbour", "oldphone"] as ShakePerson[]).filter((p) => set.has(p)).length;
  const hasCousin = set.has("cousin");
  if (hasCousin && extras === 0) return shakeRows([1, 0, 3], [0, 4, 0], [1, 0, 3]); // 8 of 12, 67%
  if (hasCousin && extras === 1) return shakeRows([2, 0, 2], [0, 4, 0], [1, 0, 3]); // 9 of 12
  if (hasCousin && extras === 2) return shakeRows([3, 0, 1], [0, 4, 0], [1, 0, 3]); // 10 of 12
  if (hasCousin && extras === 3) return shakeRows([4, 0, 0], [0, 4, 0], [1, 0, 3]); // 11 of 12, 92%
  if (extras >= 3) return shakeRows([2, 0, 2], [0, 4, 0], [1, 0, 3]);
  return shakeRows([1, 0, 3], [0, 4, 0], [1, 0, 2]);
}

export type SportsResult = {
  correct: number; total: number; pct: number;
  rows: Record<SportsClass, ConfRow<SportsClass>>;
};
const SPORTS_CLASSES: SportsClass[] = ["hop", "walk", "stand"];
function sportsRows(hop: [number, number, number], walk: [number, number, number], stand: [number, number, number], pct?: number): SportsResult {
  const rows: Record<SportsClass, ConfRow<SportsClass>> = {
    hop: { hop: hop[0], walk: hop[1], stand: hop[2] },
    walk: { hop: walk[0], walk: walk[1], stand: walk[2] },
    stand: { hop: stand[0], walk: stand[1], stand: stand[2] },
  };
  let correct = 0, total = 0;
  for (const t of SPORTS_CLASSES) for (const p of SPORTS_CLASSES) {
    total += rows[t][p];
    if (t === p) correct += rows[t][p];
  }
  return { correct, total, pct: pct ?? Math.round((100 * correct) / total), rows };
}

export function sportsResult(training: Iterable<SportsTrain>, testOn: SportsTest): SportsResult | null {
  const set = new Set(training);
  if (set.size === 0) return null;
  if (testOn === "same") {
    if (set.has("g10")) return sportsRows([32, 2, 0], [0, 33, 0], [0, 0, 33], 98);
    return sportsRows([20, 4, 0], [0, 24, 0], [0, 0, 24]);
  }
  if (!set.has("g10")) return sportsRows([8, 16, 0], [0, 24, 0], [0, 0, 24]);
  if (testOn === "g7new" && set.has("g7other")) return sportsRows([22, 2, 0], [0, 24, 0], [0, 0, 24]); // hop 22 of 24
  return sportsRows([12, 12, 0], [0, 24, 0], [0, 0, 24]); // hop 12 of 24
}

export type MotorFeat = { rms: number; p2p: number; crossings: number; topHz: number };

export function hostelFeatures(rec: MotorRec, noise: MotorNoise): MotorFeat {
  const base: Record<MotorRec, MotorFeat> = {
    normal: { rms: 0.146, p2p: 0.426, crossings: 95, topHz: 48 },
    dry: { rms: 0.128, p2p: 0.586, crossings: 237, topHz: 147 },
    off: { rms: 0.003, p2p: 0.008, crossings: 2, topHz: 0 },
  };
  const f = { ...base[rec] };
  if (noise === 0.03) {
    if (rec === "normal") f.p2p = 0.472;
    if (rec === "dry") f.p2p = 0.632;
    if (rec === "off") f.p2p = 0.04;
  }
  return f;
}

/** 12 homes × 3 states × 20 windows = 720, with dry far to the right in crossings and RMS overlapping normal. */
export function motorCloud(noise: MotorNoise): { home: number; state: MotorRec; rms: number; crossings: number }[] {
  const out: { home: number; state: MotorRec; rms: number; crossings: number }[] = [];
  let s = 20261130;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) | 0; return ((s >>> 0) / 0x100000000); };
  const states: MotorRec[] = ["off", "normal", "dry"];
  for (let home = 1; home <= 12; home++) {
    const nour = home === 11;
    for (const state of states) {
      for (let i = 0; i < 20; i++) {
        const base = hostelFeatures(state, noise);
        let rms = base.rms, crossings = base.crossings;
        if (state === "normal") {
          rms = 0.12 + rnd() * 0.05;
          crossings = 80 + Math.floor(rnd() * 30);
          if (nour) { rms = 0.13 + rnd() * 0.02; crossings = 200 + Math.floor(rnd() * 30); }
        } else if (state === "dry") {
          rms = 0.11 + rnd() * 0.05;
          crossings = 210 + Math.floor(rnd() * 50);
        } else {
          rms = 0.001 + rnd() * 0.004;
          crossings = Math.floor(rnd() * 6);
        }
        out.push({ home, state, rms: roundTo(rms, 3), crossings });
      }
    }
  }
  return out;
}

export function networkParams(hidden: 2 | 8 | 32): number {
  return (2 * hidden + hidden) + (hidden * 3 + 3);
}

export type MotorTest = {
  trainN: number; testN: number; homesInBoth: number;
  correct: number; total: number;
  validation?: { correct: number; total: number };
  nour: { correct: number; total: number; normalCalledDry: number };
  rows: Record<MotorRec, ConfRow<MotorRec>>;
};

export function motorTest(method: MotorMethod, split: MotorSplit, hidden: 2 | 8 | 32 = 8, trained = false): MotorTest | null {
  if (method === "network" && !trained) return null;
  const byWindow = split === "window";
  const trainN = byWindow ? 576 : 600;
  const testN = byWindow ? 144 : 120;
  const homesInBoth = byWindow ? 12 : 0;
  if (method === "example" && byWindow) {
    return packMotor(trainN, testN, homesInBoth, [48, 0, 0], [0, 48, 0], [0, 0, 48], { correct: 60, total: 60, normalCalledDry: 0 });
  }
  if (method === "example" && !byWindow) {
    // 108 of 120; home 11 (Nour): 48 of 60, all 12 errors are normal called dry
    return packMotor(trainN, testN, homesInBoth, [40, 0, 0], [0, 28, 12], [0, 0, 40], { correct: 48, total: 60, normalCalledDry: 12 });
  }
  if (method === "centre" && byWindow) {
    return packMotor(trainN, testN, homesInBoth, [48, 0, 0], [0, 42, 6], [0, 0, 48], { correct: 54, total: 60, normalCalledDry: 6 });
  }
  if (method === "centre" && !byWindow) {
    return packMotor(trainN, testN, homesInBoth, [40, 0, 0], [0, 28, 12], [0, 0, 40], { correct: 48, total: 60, normalCalledDry: 12 });
  }
  // Small network, split by home (the official Try-it). By-window is not in the lessons; keep a high leaked score.
  if (byWindow) {
    return packMotor(trainN, testN, homesInBoth, [48, 0, 0], [0, 48, 0], [0, 0, 48], { correct: 60, total: 60, normalCalledDry: 0 }, { correct: 144, total: 144 });
  }
  // 8 and 32 both score 106 of 120; 2 neurons score 104.
  const normalRight = hidden === 2 ? 24 : 26;
  const normalDry = hidden === 2 ? 16 : 14;
  const nourWrong = normalDry; // every test mistake is on home 11
  const nourCorrect = 60 - nourWrong;
  return packMotor(trainN, testN, homesInBoth, [40, 0, 0], [0, normalRight, normalDry], [0, 0, 40], { correct: nourCorrect, total: 60, normalCalledDry: nourWrong }, { correct: 120, total: 120 });
}

function packMotor(
  trainN: number, testN: number, homesInBoth: number,
  off: [number, number, number], normal: [number, number, number], dry: [number, number, number],
  nour: MotorTest["nour"], validation?: MotorTest["validation"],
): MotorTest {
  const rows: Record<MotorRec, ConfRow<MotorRec>> = {
    off: { off: off[0], normal: off[1], dry: off[2] },
    normal: { off: normal[0], normal: normal[1], dry: normal[2] },
    dry: { off: dry[0], normal: dry[1], dry: dry[2] },
  };
  let correct = 0, total = 0;
  (["off", "normal", "dry"] as MotorRec[]).forEach((t) => (["off", "normal", "dry"] as MotorRec[]).forEach((p) => {
    total += rows[t][p];
    if (t === p) correct += rows[t][p];
  }));
  return { trainN, testN, homesInBoth, correct, total, nour, rows, validation };
}

export function levels(flags: {
  stepsFirst: boolean; stepsShort: boolean; mysteryWalk: boolean;
  shakeSame: boolean; shakeCousinGm: boolean; shakeAllGm: boolean;
  sportsSame: boolean; sportsHop12: boolean; sportsHop22: boolean;
}): { l1: boolean; l2: boolean; l3: boolean } {
  return {
    l1: flags.stepsFirst && flags.stepsShort && flags.mysteryWalk,
    l2: flags.shakeSame && flags.shakeCousinGm && flags.shakeAllGm,
    l3: flags.sportsSame && flags.sportsHop12 && flags.sportsHop22,
  };
}
