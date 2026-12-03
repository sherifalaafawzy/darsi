/**
 * Lists, screens and the Back button (screens, code-m9-4).
 * Family records: Families, push Family 7, push Edit, then Save.
 * A buggy Save pushes Family 7 again: the stack is 4 and Back lands on Edit, still holding the old number.
 * A fixed Save pops Edit: the stack is 2, and Back pops to Families (1). Back never pops the last screen.
 * 1,000 rows of 64 dp on a 640 dp screen fit 10 rows. A lazy list builds those plus 2 above and 2 below: 14.
 * Building every row would make 1,000.
 */
export const FAMILIES = "Families";
export const FAMILY_7 = "Family 7";
export const EDIT = "Edit";

export type Screen = typeof FAMILIES | typeof FAMILY_7 | typeof EDIT;
export type SaveMode = "push" | "pop";
export type BuildMode = "all" | "visible";

export function startStack(): Screen[] {
  return [FAMILIES];
}

export function push(stack: readonly Screen[], screen: Screen): Screen[] {
  return [...stack, screen];
}

export function pop(stack: readonly Screen[]): Screen[] {
  return stack.length <= 1 ? [...stack] : stack.slice(0, -1);
}

export function top(stack: readonly Screen[]): Screen {
  return stack[stack.length - 1] ?? FAMILIES;
}

export function openFamily(stack: readonly Screen[]): Screen[] {
  return top(stack) === FAMILIES ? push(stack, FAMILY_7) : [...stack];
}

export function openEdit(stack: readonly Screen[]): Screen[] {
  return top(stack) === FAMILY_7 ? push(stack, EDIT) : [...stack];
}

/** Save either pushes Family 7 again (bug) or pops Edit (fix). */
export function save(stack: readonly Screen[], mode: SaveMode): Screen[] {
  if (top(stack) !== EDIT) return [...stack];
  return mode === "push" ? push(stack, FAMILY_7) : pop(stack);
}

export function cancel(stack: readonly Screen[]): Screen[] {
  return top(stack) === EDIT ? pop(stack) : [...stack];
}

export function back(stack: readonly Screen[]): Screen[] {
  return pop(stack);
}

export const ROW_DP = 64;
export const VIEW_DP = 640;
export const OVERSCAN = 2;
export const ROWS_DEFAULT = 1000;

export function visibleRows(viewDp = VIEW_DP, rowDp = ROW_DP): number {
  return Math.floor(viewDp / rowDp);
}

export function builtRows(count: number, mode: BuildMode, viewDp = VIEW_DP, rowDp = ROW_DP): number {
  if (mode === "all") return count;
  return Math.min(count, visibleRows(viewDp, rowDp) + OVERSCAN * 2);
}

export function meetsBuggySave(stack: readonly Screen[]): boolean {
  return stack.length === 4 && stack.join(",") === [FAMILIES, FAMILY_7, EDIT, FAMILY_7].join(",");
}

export function backLandsOnEdit(stack: readonly Screen[]): boolean {
  return meetsBuggySave(stack) && top(back(stack)) === EDIT;
}

export function meetsFixedSave(stack: readonly Screen[]): boolean {
  return stack.length === 2 && stack[0] === FAMILIES && stack[1] === FAMILY_7;
}

export function meetsLazyGoal(count: number, mode: BuildMode): boolean {
  return count === ROWS_DEFAULT && mode === "visible" && builtRows(count, mode) === 14;
}
