/**
 * The volunteer card (layout, code-m9-2).
 * A 360 dp row with 16 dp padding and 8 dp gaps: a 40 dp avatar, a 224 dp text column and a call button.
 * In English the x positions at 48 dp are 16, 64 and 296. In Arabic the same start offsets count from the
 * right, so each x is 360 − offset − width: 304, 72 and 16. The avatar stays 16 dp from the start in both directions.
 * A 32 dp call button fails Material's 48 × 48 dp target. At 200% (32 sp) the 19-character name
 * Abdelrahman Mahmoud needs about 334 dp (19 × 0.55 × 32) and wraps; a fixed row height clips the second line.
 * Inside an Arabic line, 010 0000 0123 shows as 0123 0000 010 unless the number is kept in its own LTR run.
 */
export const SCREEN_W = 360;
export const PAD = 16;
export const GAP = 8;
export const AVATAR = 40;
export const TEXT_COL = 224;
export const TARGET_DP = 48;
export const BUTTON_START = 32;
export const FONT_SP = 16;
export const NAME = "Abdelrahman Mahmoud";
export const NAME_CHARS = 19;
export const CHAR_EM = 0.55;
export const PHONE = "010 0000 0123";
export const PHONE_REVERSED = "0123 0000 010";

export type Dir = "ltr" | "rtl";

export function buttonX(dir: Dir, button: number): number {
  const offset = PAD + AVATAR + GAP + TEXT_COL + GAP;
  return dir === "ltr" ? offset : SCREEN_W - offset - button;
}

export function positions(dir: Dir, button: number): { avatar: number; text: number; button: number } {
  const avatarOff = PAD;
  const textOff = PAD + AVATAR + GAP;
  const buttonOff = PAD + AVATAR + GAP + TEXT_COL + GAP;
  if (dir === "ltr") return { avatar: avatarOff, text: textOff, button: buttonOff };
  return {
    avatar: SCREEN_W - avatarOff - AVATAR,
    text: SCREEN_W - textOff - TEXT_COL,
    button: SCREEN_W - buttonOff - button,
  };
}

export function avatarFromStart(dir: Dir, button: number): number {
  const p = positions(dir, button);
  return dir === "ltr" ? p.avatar : SCREEN_W - p.avatar - AVATAR;
}

export function phoneDisplay(keepLtr: boolean, dir: Dir): string {
  return !keepLtr && dir === "rtl" ? PHONE_REVERSED : PHONE;
}

export function numbersOk(keepLtr: boolean): boolean {
  return keepLtr;
}

export function nameWidthDp(fontSp: number, chars = NAME_CHARS, em = CHAR_EM): number {
  return chars * em * fontSp;
}

export function fontSp(text200: boolean): number {
  return text200 ? FONT_SP * 2 : FONT_SP;
}

export function wraps(text200: boolean): boolean {
  return nameWidthDp(fontSp(text200)) > TEXT_COL;
}

export function clipped(text200: boolean, fixedHeight: boolean): boolean {
  return wraps(text200) && fixedHeight;
}

export function targetOk(button: number): boolean {
  return button >= TARGET_DP;
}

export function textOk(text200: boolean, fixedHeight: boolean): boolean {
  return text200 && !fixedHeight;
}

/** All four checks: avatar 16 dp from the start, numbers kept LTR, 48 dp target, 200% text not clipped. */
export function checks(dir: Dir, keepLtr: boolean, button: number, text200: boolean, fixedHeight: boolean) {
  return {
    avatarStart: avatarFromStart(dir, button) === PAD,
    numbersLtr: numbersOk(keepLtr),
    target48: targetOk(button),
    textFits: textOk(text200, fixedHeight),
  };
}

export function allGreen(dir: Dir, keepLtr: boolean, button: number, text200: boolean, fixedHeight: boolean): boolean {
  const c = checks(dir, keepLtr, button, text200, fixedHeight);
  return c.avatarStart && c.numbersLtr && c.target48 && c.textFits;
}

/** The lesson's goal: all four checks green in both directions. */
export function meetsGoal(seenLtr: boolean, seenRtl: boolean, keepLtr: boolean, button: number, text200: boolean, fixedHeight: boolean): boolean {
  return seenLtr && seenRtl && allGreen("ltr", keepLtr, button, text200, fixedHeight);
}
