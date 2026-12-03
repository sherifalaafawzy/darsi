/**
 * How apps are made, and a photo that fits (appsize, code-m9-1 and code-m11-3).
 * Download time is megabytes × 8 ÷ megabits a second. A 3G download is 2 Mbps; a 3G upload is 1 Mbps.
 * Native Android is 3 MB (12 s, 0.30% of a 1,000 MB bundle) and reaches only the Android phones, from one codebase.
 * Flutter is 7 MB (28 s, 0.70%) and the web app is 0.5 MB (2 s, 0.05%); both reach every phone from one codebase.
 * A 12 MP photo is 4000 × 3000: 48 MB decoded, a 4 MB file, 32 s to upload on 3G. Resized to 1280 × 960 (same shape)
 * it needs 4.9 MB in memory; at quality 80 (about 1 bit a pixel) the file is 154 KB and takes 1.2 s on 3G.
 */
export type Build = "native" | "flutter" | "web";
export type Network = "2g" | "3g" | "4g";
export type CameraMp = 2 | 8 | 12;
export type ResizeTo = "original" | 1280 | 640 | 320;

export const SIZE_MB: Record<Build, number> = { native: 3, flutter: 7, web: 0.5 };
export const MBPS_DOWN: Record<Network, number> = { "2g": 0.25, "3g": 2, "4g": 20 };
export const MBPS_UP_3G = 1;
export const BUNDLE_DEFAULT = 1000;
export const ANDROID_DEFAULT = 35;
export const IPHONE_DEFAULT = 5;
export const ORIGINAL_FILE_MB: Record<CameraMp, number> = { 2: 0.67, 8: 2, 12: 4 };
export const CAMERA_PX: Record<CameraMp, readonly [number, number]> = {
  2: [1600, 1200],
  8: [3264, 2448],
  12: [4000, 3000],
};

export function downloadSec(sizeMb: number, mbps: number): number {
  return (sizeMb * 8) / mbps;
}

export function bundleShare(sizeMb: number, bundleMb: number): number {
  return sizeMb / bundleMb;
}

export function codebases(build: Build): number {
  return build === "native" ? 2 : 1;
}

export function reached(build: Build, android: number, iphone: number): number {
  return build === "native" ? android : android + iphone;
}

export function totalPhones(android: number, iphone: number): number {
  return android + iphone;
}

/** A web app cannot reliably send a reminder on iPhone when the app is closed. */
export function remindersOnIphone(build: Build): boolean {
  return build !== "web";
}

export function meetsBuildGoal(build: Build, android: number, iphone: number, offline: boolean, reminders: boolean): boolean {
  if (!offline || !reminders) return false;
  if (android !== ANDROID_DEFAULT || iphone !== IPHONE_DEFAULT) return false;
  return build === "flutter" && reached(build, android, iphone) === totalPhones(android, iphone) && remindersOnIphone(build);
}

export function resizeTo(w: number, h: number, longest: number | "original"): { w: number; h: number } {
  if (longest === "original" || Math.max(w, h) <= longest) return { w, h };
  const scale = longest / Math.max(w, h);
  return { w: Math.round(w * scale), h: Math.round(h * scale) };
}

export function memoryMb(w: number, h: number): number {
  return (w * h * 4) / 1_000_000;
}

/** Quality 80 is about 1 bit a pixel (the lesson's worked figure). */
export function bitsPerPixel(quality: number): number {
  return quality / 80;
}

export function fileBytes(w: number, h: number, quality: number, resized: boolean, camera: CameraMp): number {
  if (!resized) return ORIGINAL_FILE_MB[camera] * 1_000_000;
  return (w * h * bitsPerPixel(quality)) / 8;
}

export function fileKb(bytes: number): number {
  return bytes / 1000;
}

export function uploadSec3g(bytes: number): number {
  return (bytes * 8) / (MBPS_UP_3G * 1_000_000);
}

export function locationStripped(keepLocation: boolean): boolean {
  return !keepLocation;
}

export function meetsPhotoGoal(memory: number, kb: number, uploadSec: number, keepLocation: boolean): boolean {
  return memory < 5 && kb < 200 && uploadSec < 2 && locationStripped(keepLocation);
}

export function photoSize(camera: CameraMp, resize: ResizeTo): { w: number; h: number } {
  const [w, h] = CAMERA_PX[camera];
  return resizeTo(w, h, resize === "original" ? "original" : resize);
}
