/**
 * What happened to the delivery? (appmodel, code-m11-4).
 * Three labelled photos: a clear dent [0.91, 0.06, 0.03] is “Damaged”; a shadow on the box
 * [0.41, 0.39, 0.20] is “Not sure” at the 0.70 cut-off and a wrong “Damaged” if the threshold
 * drops to 0.40; a locked gate [0.05, 0.12, 0.83] is “Blocked”. The 3.4 MB INT8 model takes
 * 420 ms on Youssef's 2 GB phone and 80 ms on a newer one. On the UI thread, 420 ms drops
 * int(420 / 16.7) = 25 frames and the frame time jumps past 16.7 ms; a background isolate
 * drops none and frames stay near 16.7 ms. Moving the work off the UI thread does not change
 * the scores, only the freeze.
 */
export const FRAME_MS = 16.7;
export const THRESHOLD = 0.70;
export const LOW_THRESHOLD = 0.40;
export const MODEL_MB = 3.4;
export const YOUSSEF_MS = 420;
export const NEW_MS = 80;
export const LABELS = ["Damaged", "Wrong address", "Blocked"] as const;
export type Label = (typeof LABELS)[number] | "Not sure";
export type PhotoId = "shadow" | "dent" | "gate";
export type Thread = "ui" | "background";

export const PHOTOS: Record<PhotoId, { name: string; scores: readonly [number, number, number] }> = {
  dent: { name: "Clear dent", scores: [0.91, 0.06, 0.03] },
  shadow: { name: "Shadow on the box", scores: [0.41, 0.39, 0.20] },
  gate: { name: "Gate locked", scores: [0.05, 0.12, 0.83] },
};

export function decide(scores: readonly number[], threshold = THRESHOLD): { label: Label; top: number } {
  const top = Math.max(...scores);
  if (top < threshold) return { label: "Not sure", top };
  return { label: LABELS[scores.indexOf(top)], top };
}

export function framesDropped(inferMs: number, onUi: boolean): number {
  if (!onUi) return 0;
  return Math.floor(inferMs / FRAME_MS);
}

export function frameTimeMs(inferMs: number, onUi: boolean): number {
  return onUi ? inferMs : FRAME_MS;
}

export function droppedOnYoussef(thread: Thread): number {
  return framesDropped(YOUSSEF_MS, thread === "ui");
}

/** No dropped frames, and the shadow photo stays “Not sure” at the 0.70 cut-off. */
export function meetsGoal(thread: Thread, threshold: number, photo: PhotoId): boolean {
  const shadow = decide(PHOTOS.shadow.scores, threshold);
  return thread === "background" && threshold === THRESHOLD && photo === "shadow" && shadow.label === "Not sure" && droppedOnYoussef(thread) === 0;
}
