/**
 * Ready to ship? (apprelease, code-m12-4).
 * Fat APK: 22 MB × 3 ABIs + 6 MB model + 6 MB photos + 3 MB fonts + 6 MB other = 87 MB.
 * Youssef has 120 MB free, so 33 MB would remain after that install. An app bundle still
 * uploads the full 87 MB, but Play sends his phone one ABI: 22 + 15 + 6 = 43 MB. Defer the
 * model and shrink photos and fonts to 2 MB each: 22 + (0 + 2 + 2) + 6 = 32 MB. Start-up is
 * 1.3 s to draw, plus 1.9 s if the first screen loads the model and 1.6 s if it decodes
 * full-size photos: 4.8 s before, 1.3 s after. Closed testing needs an honest Data safety
 * form (addresses, phone numbers, crash reporter). “No data collected” while the crash
 * reporter is on is blocked.
 */
export const NATIVE = 22;
export const ABIS = 3;
export const MODEL = 6;
export const PHOTOS = 6;
export const FONTS = 3;
export const OTHER = 6;
export const FREE_ON_PHONE = 120;
export const BASE_S = 1.3;
export const MODEL_S = 1.9;
export const PHOTOS_S = 1.6;
export const GOAL_DOWNLOAD = 32;
export const GOAL_STARTUP = 1.3;

export type Build = "apk" | "bundle";

export function fatApk(): number {
  return NATIVE * ABIS + MODEL + PHOTOS + FONTS + OTHER;
}

export function playDownload(modelDeferred: boolean, photoMb: number, fontMb: number): number {
  const assets = (modelDeferred ? 0 : MODEL) + photoMb + fontMb;
  return NATIVE + assets + OTHER;
}

export function uploadSize(_build: Build): number {
  return fatApk(); // the fat APK and the app bundle both carry every ABI
}

export function youssefDownload(build: Build, modelDeferred: boolean, photoMb: number, fontMb: number): number {
  return build === "apk" ? fatApk() : playDownload(modelDeferred, photoMb, fontMb);
}

export function freeAfterInstall(downloadMb: number, free = FREE_ON_PHONE): number {
  return free - downloadMb;
}

export function startupS(loadModel: boolean, decodePhotos: boolean): number {
  return BASE_S + (loadModel ? MODEL_S : 0) + (decodePhotos ? PHOTOS_S : 0);
}

export function formHonest(opts: { addresses: boolean; phones: boolean; crashReporter: boolean; crashListed: boolean; noData: boolean }): boolean {
  if (opts.noData) return false;
  return opts.addresses && opts.phones && (!opts.crashReporter || opts.crashListed);
}

export function closedTestingBlocked(opts: { crashReporter: boolean; noData: boolean; honest: boolean }): boolean {
  return opts.noData && opts.crashReporter || !opts.honest;
}

/** Download at or under 32 MB, start-up at or under 1.3 s, and a form that matches what the app sends. */
export function meetsGoal(opts: {
  build: Build;
  modelDeferred: boolean;
  photoMb: number;
  fontMb: number;
  loadModel: boolean;
  decodePhotos: boolean;
  addresses: boolean;
  phones: boolean;
  crashReporter: boolean;
  crashListed: boolean;
  noData: boolean;
  closedPressed: boolean;
}): boolean {
  const download = youssefDownload(opts.build, opts.modelDeferred, opts.photoMb, opts.fontMb);
  const start = startupS(opts.loadModel, opts.decodePhotos);
  const honest = formHonest(opts);
  return (
    opts.build === "bundle" &&
    download <= GOAL_DOWNLOAD &&
    start <= GOAL_STARTUP &&
    honest &&
    opts.closedPressed &&
    !closedTestingBlocked({ crashReporter: opts.crashReporter, noData: opts.noData, honest })
  );
}
