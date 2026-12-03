/** Official figures from the school plan for Lab edgedecide (pure, fixed data). */
export type CaseId = "help" | "quiz";
export type InARow = 1 | 2 | 3;
export type Bytes = 4 | 1;
export type RunEvery = "tenth" | "second" | "jolt";

export type HelpKind = "help" | "other";
export interface HelpEvent {
  id: string;
  kind: HelpKind;
  label: string;
  scores: number[];
  day: number; // 1–7
}

/** Fixed spread over seven days. Quiet windows are not listed. */
export const HELP_EVENTS: HelpEvent[] = [
  { id: "H1", kind: "help", label: "Help 1", scores: [0.72, 0.88, 0.81], day: 1 },
  { id: "J1", kind: "other", label: "Bump", scores: [0.85], day: 1 },
  { id: "J2", kind: "other", label: "Bump", scores: [0.78], day: 1 },
  { id: "H2", kind: "help", label: "Help 2", scores: [0.64, 0.82, 0.70], day: 2 },
  { id: "J3", kind: "other", label: "Door slam", scores: [0.66], day: 3 },
  { id: "H3", kind: "help", label: "Grandmother’s gentle shake", scores: [0.52, 0.66, 0.61], day: 4 },
  { id: "J4", kind: "other", label: "Bump", scores: [0.62], day: 4 },
  { id: "J5", kind: "other", label: "Bump", scores: [0.58], day: 4 },
  { id: "H4", kind: "help", label: "Help 4", scores: [0.83, 0.91, 0.86], day: 5 },
  { id: "J6", kind: "other", label: "Phone dropped on a bed", scores: [0.57], day: 6 },
  { id: "J7", kind: "other", label: "Bump", scores: [0.55], day: 6 },
  { id: "J8", kind: "other", label: "Bump", scores: [0.52], day: 7 },
  { id: "C1", kind: "other", label: "Wedding clapping", scores: [0.51, 0.47], day: 7 },
  { id: "W1", kind: "other", label: "Washing hands", scores: [0.35, 0.30], day: 7 },
];

export function fires(scores: number[], threshold: number, inARow: InARow): boolean {
  let run = 0;
  for (const s of scores) {
    if (s >= threshold - 1e-12) {
      run += 1;
      if (run >= inARow) return true;
    } else run = 0;
  }
  return false;
}

export function helpWeek(threshold: number, inARow: InARow): {
  caught: number; misses: number; falseAlarms: number;
  fired: Record<string, boolean>;
} {
  let caught = 0, misses = 0, falseAlarms = 0;
  const fired: Record<string, boolean> = {};
  for (const e of HELP_EVENTS) {
    const on = fires(e.scores, threshold, inARow);
    fired[e.id] = on;
    if (e.kind === "help") {
      if (on) caught += 1; else misses += 1;
    } else if (on) falseAlarms += 1;
  }
  return { caught, misses, falseAlarms, fired };
}

export function fitSizeKb(bytes: Bytes): number {
  return 20_000 * bytes / 1_000;
}
export function fitFits(bytes: Bytes): boolean {
  return fitSizeKb(bytes) <= 64;
}
export function fitAccuracy(bytes: Bytes): number {
  return bytes === 4 ? 95 : 94;
}

const RUNS: Record<RunEvery, number> = { tenth: 864_000, second: 86_400, jolt: 2_000 };

export function batteryDays(run: RunEvery): number {
  const currentMa = 0.15 + RUNS[run] * 0.04 / 86_400;
  return Math.round((140 / currentMa / 24) * 10) / 10;
}

export type QuizKind = "clap" | "knock" | "noiseB" | "noiseA";
export interface QuizClip { id: string; kind: QuizKind; team: "A" | "B" | "noise"; score: number; retrained: number }

export const QUIZ_CLIPS: QuizClip[] = [
  ...[0.92, 0.88, 0.95, 0.81, 0.90, 0.86, 0.93, 0.84].map((s, i) => ({ id: `A${i + 1}`, kind: "clap" as const, team: "A" as const, score: s, retrained: s })),
  ...[[0.91, 0.91], [0.72, 0.86], [0.66, 0.81], [0.85, 0.85], [0.58, 0.80], [0.77, 0.84], [0.62, 0.83], [0.88, 0.88]].map(([s, r], i) => ({ id: `B${i + 1}`, kind: "knock" as const, team: "B" as const, score: s, retrained: r })),
  { id: "pencil", kind: "noiseB", team: "noise", score: 0.74, retrained: 0.40 },
  { id: "chair", kind: "noiseB", team: "noise", score: 0.61, retrained: 0.30 },
  { id: "desk", kind: "noiseB", team: "noise", score: 0.55, retrained: 0.28 },
  { id: "cough", kind: "noiseA", team: "noise", score: 0.35, retrained: 0.20 },
  { id: "laugh", kind: "noiseA", team: "noise", score: 0.42, retrained: 0.25 },
];

export type QuizFate = "count" | "miss" | "false" | "ignore" | "referee-count" | "referee-reject";

export function quizFate(clip: QuizClip, threshold: number, grey: { lower: number; upper: number } | null, retrained: boolean): QuizFate {
  const score = retrained ? clip.retrained : clip.score;
  const isReal = clip.kind === "clap" || clip.kind === "knock";
  if (grey) {
    if (score >= grey.upper - 1e-12) return "count";
    if (score >= grey.lower - 1e-12) return isReal ? "referee-count" : "referee-reject";
    return isReal ? "miss" : "ignore";
  }
  if (score >= threshold - 1e-12) return isReal ? "count" : "false";
  return isReal ? "miss" : "ignore";
}

export function quizTallies(threshold: number, grey: { lower: number; upper: number } | null, retrained: boolean): {
  aCounted: number; aMissed: number; aFalse: number;
  bCounted: number; bMissed: number; bFalse: number;
  referee: number;
  fates: Record<string, QuizFate>;
} {
  let aCounted = 0, aMissed = 0, aFalse = 0, bCounted = 0, bMissed = 0, bFalse = 0, referee = 0;
  const fates: Record<string, QuizFate> = {};
  for (const c of QUIZ_CLIPS) {
    const f = quizFate(c, threshold, grey, retrained);
    fates[c.id] = f;
    const team = c.kind === "clap" || c.kind === "noiseA" ? "A" : "B";
    if (f === "referee-count" || f === "referee-reject") referee += 1;
    if (f === "count" || f === "referee-count") {
      if (team === "A") aCounted += 1; else bCounted += 1;
    } else if (f === "miss") {
      if (team === "A") aMissed += 1; else bMissed += 1;
    } else if (f === "false") {
      if (team === "A") aFalse += 1; else bFalse += 1;
    }
  }
  return { aCounted, aMissed, aFalse, bCounted, bMissed, bFalse, referee, fates };
}

export function levels(flags: {
  help05: boolean; help08: boolean; helpClean: boolean;
  fit4: boolean; fit1: boolean;
  quiz05: boolean; quiz08: boolean; quizGrey: boolean; quizRetrain: boolean;
}): { l1: boolean; l2: boolean; l3: boolean } {
  return {
    l1: flags.help05 && flags.help08 && flags.helpClean,
    l2: flags.fit4 && flags.fit1,
    l3: flags.quiz05 && flags.quiz08 && flags.quizGrey && flags.quizRetrain,
  };
}
