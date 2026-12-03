/**
 * Deliveries (Arabic) (a11y, code-m12-1).
 * Five problems on one screen. Unlabelled icons and an unmarked van make the screen reader say
 * “button, button, image, button, 3 deliveries waiting, Save, button”. Labels, a heading and a
 * decorative van change that to “Back, button. Deliveries, heading. Filter deliveries, button.
 * Add a delivery, button. 3 deliveries waiting. Save, button.”
 * #9E9E9E on white is 2.68:1 (fails the 4.5:1 body-text bar); #616161 is 6.19:1. Save starts at
 * 36 dp and must grow to 48. At 200% the status line must wrap, and the focus order is right to
 * left, top to bottom.
 * Contrast uses the WCAG sRGB formula from the lesson: channel c/12.92 if c/255 <= 0.04045,
 * otherwise ((c/255 + 0.055) / 1.055) ** 2.4; then (lighter + 0.05) / (darker + 0.05).
 */
export const GREY = "#9E9E9E";
export const DARK = "#616161";
export const WHITE = "#FFFFFF";
export const BLACK = "#000000";
export const SAVE_START = 36;
export const TARGET_DP = 48;
export const BODY_MIN = 4.5;
export const STATUS = "3 deliveries waiting";
export const LABELS = {
  back: "Back",
  filter: "Filter deliveries",
  add: "Add a delivery",
  heading: "Deliveries",
  save: "Save",
} as const;
export const BEFORE = "button, button, image, button, 3 deliveries waiting, Save, button";
export const AFTER = "Back, button. Deliveries, heading. Filter deliveries, button. Add a delivery, button. 3 deliveries waiting. Save, button.";

export type IconId = "back" | "filter" | "add";

export function channel(c: number): number {
  const x = c / 255;
  if (x <= 0.04045) return x / 12.92;
  return ((x + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrast(a: string, b: string): number {
  const la = luminance(a), lb = luminance(b);
  const hi = Math.max(la, lb), lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

export function contrastOk(hex: string, bg = WHITE, min = BODY_MIN): boolean {
  return contrast(hex, bg) >= min;
}

export function targetOk(saveDp: number): boolean {
  return saveDp >= TARGET_DP;
}

export interface A11yState {
  back: string;
  filter: string;
  add: string;
  heading: boolean;
  vanDecorative: boolean;
  color: string;
  saveDp: number;
  text200: boolean;
  showFocus: boolean;
  listened: boolean;
  measured: boolean;
}

export const START: A11yState = {
  back: "", filter: "", add: "", heading: false, vanDecorative: false,
  color: GREY, saveDp: SAVE_START, text200: false, showFocus: false,
  listened: false, measured: false,
};

/** The spoken line, in English, for the current labels. */
export function transcript(state: Pick<A11yState, "back" | "filter" | "add" | "heading" | "vanDecorative">, status = STATUS, save = LABELS.save): string {
  const btn = (name: string) => (name ? `${name}, button` : "button");
  const parts: string[] = [btn(state.back)];
  if (state.heading) parts.push(`${LABELS.heading}, heading`);
  if (!state.heading) {
    parts.push(btn(state.filter));
    if (!state.vanDecorative) parts.push("image");
    parts.push(btn(state.add));
  } else {
    parts.push(btn(state.filter));
    parts.push(btn(state.add));
    if (!state.vanDecorative) parts.push("image");
  }
  parts.push(status);
  parts.push(`${save}, button`);
  const allNamed = Boolean(state.back && state.filter && state.add && state.heading);
  return allNamed && state.vanDecorative
    ? parts.join(". ") + "."
    : parts.join(", ");
}

export function labelsOk(state: Pick<A11yState, "back" | "filter" | "add" | "heading" | "vanDecorative">): boolean {
  return state.back === LABELS.back && state.filter === LABELS.filter && state.add === LABELS.add && state.heading && state.vanDecorative;
}

export function checks(state: A11yState) {
  return {
    labels: labelsOk(state),
    contrast: state.measured && contrastOk(state.color),
    target48: targetOk(state.saveDp),
    text200: state.text200,
    focus: state.showFocus && labelsOk(state),
  };
}

export function allGreen(state: A11yState): boolean {
  const c = checks(state);
  return c.labels && c.contrast && c.target48 && c.text200 && c.focus;
}

/** The lesson's goal: every control named, measured contrast, 48 dp, 200% text, and the RTL focus order shown. */
export function meetsGoal(state: A11yState): boolean {
  return allGreen(state) && transcript(state) === AFTER;
}
