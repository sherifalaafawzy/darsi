/** Cloud vs device: exact figures from the Edge AI lessons (iot-h1-1, iot-3-2-1, iot-m10-1). No randomness. */

export type CaseId = "wake" | "hard" | "reading" | "motor";
export type Where = "cloud" | "device";
export type Network = "4g" | "3g" | "2g" | "lora" | "none";

export const CASES: { id: CaseId; label: string }[] = [
  { id: "wake", label: "Listen for one word" },
  { id: "hard", label: "Answer a hard question" },
  { id: "reading", label: "Reading app (10 minutes)" },
  { id: "motor", label: "Water motor" },
];

/** Bytes in one second of the wake-word / reading-app raw sound (16,000 × 2). */
export const SOUND_BYTES_PER_S = 16_000 * 2;
/** Seconds in a 10-minute reading session. */
export const READING_SECONDS = 10 * 60;
/** Bytes a reading-app pupil sends in one 10-minute night, raw. */
export const READING_BYTES = SOUND_BYTES_PER_S * READING_SECONDS; // 19,200,000
/** Water-motor vibration: 400 Hz × 3 axes × 2 bytes. */
export const MOTOR_BYTES_PER_S = 400 * 3 * 2; // 2,400
/** Chip result: 20 bytes once a minute. */
export const MOTOR_RESULT_BYTES_PER_MIN = 20;
/** Two AA cells planned at 70% of 2,500 mAh. */
export const BATTERY_MAH = 2_500 * 0.7; // 1,750
/** Assumed 4G average in good signal, as in the lesson. */
export const LTE_MA = 205;
/** LoRa average used in the lesson's model. */
export const LORA_MA = 5.47;

export const SECONDS_PER_DAY = 86_400;

export interface Factors {
  /** Delay in seconds; null means the cloud never answers (no signal). */
  delayS: number | null;
  /** Bytes leaving the device in a day (or in one reading-app night × pupils). */
  dataBytes: number;
  /** Battery life in hours, or null when the lesson gives no figure (mains / not modelled). */
  batteryHours: number | null;
  /** What leaves the device. */
  leaves: "sound" | "pictures" | "result" | "nothing";
  worksOffline: boolean;
  /** Whether this job needs a model too big for the device. */
  needsBigModel: boolean;
}

export interface Query {
  caseId: CaseId;
  where: Where;
  network: Network;
  /** Reading app only; ignored otherwise. Default 1. */
  pupils?: number;
  /** Compress the sound or raw stream ten times. */
  squeeze?: boolean;
}

export function dataBytesPerDayRaw(caseId: CaseId, pupils = 1): number {
  if (caseId === "wake") return SOUND_BYTES_PER_S * SECONDS_PER_DAY; // 2,764,800,000
  if (caseId === "hard") return 0; // a short question: the lesson does not give a stream size
  if (caseId === "reading") return READING_BYTES * pupils; // 19.2 MB, or 768 MB for 40
  return MOTOR_BYTES_PER_S * SECONDS_PER_DAY; // 207,360,000
}

export function resultBytesPerDay(caseId: CaseId, pupils = 1): number {
  if (caseId === "motor") return MOTOR_RESULT_BYTES_PER_MIN * 24 * 60; // 28,800
  if (caseId === "reading") return 1 * pupils; // at most a score, one byte a pupil in the lab
  if (caseId === "wake") return 0; // nothing leaves until the word is heard; in a typical day, almost none
  return 200; // a short question and answer, not a stream
}

/** 4G: 1 s window + 0.004 send + 0.08 RTT + 0.1 server = 1.184 s, shown as 1.18 s. */
export const MOTOR_CLOUD_4G_S = 1 + 0.004 + 0.08 + 0.1;
export const MOTOR_CHIP_S = 1.02;
export const MOTOR_CLOUD_2G_S = 2.08;
/** h1 typical (typical, not measured): 3G trip about half a second; on the phone well under 0.1 s. */
export const WAKE_CLOUD_3G_S = 0.5;
export const WAKE_DEVICE_S = 0.08;
export const WAKE_CLOUD_2G_S = 1.2;
export const WAKE_CLOUD_4G_S = 0.3;

export function factors(q: Query): Factors {
  const pupils = q.pupils ?? 1;
  const squeeze = q.squeeze ?? false;
  const offline = q.network === "none";
  const onDevice = q.where === "device";
  const needsBigModel = q.caseId === "hard";

  let delayS: number | null;
  if (onDevice) {
    delayS = q.caseId === "motor" ? MOTOR_CHIP_S : WAKE_DEVICE_S;
  } else if (offline) {
    delayS = null;
  } else if (q.caseId === "motor") {
    delayS = q.network === "2g" ? MOTOR_CLOUD_2G_S : MOTOR_CLOUD_4G_S;
  } else if (q.network === "2g") {
    delayS = WAKE_CLOUD_2G_S;
  } else if (q.network === "4g") {
    delayS = WAKE_CLOUD_4G_S;
  } else {
    delayS = WAKE_CLOUD_3G_S;
  }

  let dataBytes: number;
  if (onDevice) dataBytes = resultBytesPerDay(q.caseId, pupils);
  else if (offline) dataBytes = 0;
  else {
    dataBytes = dataBytesPerDayRaw(q.caseId, pupils);
    if (squeeze && (q.caseId === "wake" || q.caseId === "reading")) dataBytes = dataBytes / 10;
  }

  let batteryHours: number | null = null;
  if (q.caseId === "motor") {
    if (onDevice) batteryHours = BATTERY_MAH / LORA_MA; // 1,750 / 5.47 ≈ 319.93 h ≈ 13.3 days
    else if (!offline && (q.network === "4g" || q.network === "3g" || q.network === "2g")) {
      batteryHours = BATTERY_MAH / LTE_MA; // 1,750 / 205 ≈ 8.537 h
    }
  }

  const leaves: Factors["leaves"] = onDevice
    ? (q.caseId === "hard" ? "result" : dataBytes === 0 ? "nothing" : "result")
    : offline
      ? "nothing"
      : q.caseId === "motor"
        ? "sound"
        : q.caseId === "hard"
          ? "result"
          : "sound";

  return {
    delayS,
    dataBytes,
    batteryHours,
    leaves,
    worksOffline: onDevice || false,
    needsBigModel,
  };
}

export function mb(bytes: number, digits = 2): number {
  const n = bytes / 1_000_000;
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

export function kb(bytes: number, digits = 1): number {
  const n = bytes / 1_000;
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

export function daysFromHours(h: number, digits = 1): number {
  const n = h / 24;
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

/** Level flags from the official Try-it steps. */
export function levels(state: {
  seenWakeCloud3g: boolean;
  seenWakeDeviceOffline: boolean;
  seenReading1: boolean;
  seenReading40: boolean;
  seenReading2g: boolean;
  seenReadingNone: boolean;
  seenMotorCloud4g: boolean;
  seenMotorChipLora: boolean;
  seenMotorDown: boolean;
}): { l1: boolean; l2: boolean; l3: boolean } {
  return {
    l1: state.seenWakeCloud3g && state.seenWakeDeviceOffline,
    l2: state.seenReading1 && state.seenReading40 && state.seenReading2g && state.seenReadingNone,
    l3: state.seenMotorCloud4g && state.seenMotorChipLora && state.seenMotorDown,
  };
}
