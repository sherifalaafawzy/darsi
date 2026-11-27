import { createContext, useContext, useId, useMemo, type ButtonHTMLAttributes, type ReactNode } from "react";
import paths from "../icons/paths.json";

/** A track id. Ten are built in (ai, iot, cyber, code, data, agents, opt, aisec, data-science, robotics); platform admins can add more (see TrackStylesProvider). */
export type Track = string;
export type Tone = "kola" | "lagoon" | "sunbird" | "hibiscus";
export type IconName = keyof typeof paths;
export const ICON_NAMES = Object.keys(paths) as IconName[];

export const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");
/** English names of the built-in tracks, the last fallback when no name is passed. */
export const TRACK_NAMES: Record<string, string> = {
  ai: "AI", iot: "IoT", cyber: "Cyber security", code: "Programming", data: "Data engineering", agents: "AI agents", opt: "Optimization", aisec: "AI security", "data-science": "Data science", robotics: "Robotics",
};

/** The colour families a track can use (tokens.json), one per built-in track; tracks added later share them. */
export const TRACK_TONES = ["sunbird", "lagoon", "hibiscus", "leaf", "lilac", "clay", "sky", "slate"] as const;
export type TrackTone = (typeof TRACK_TONES)[number];
export interface TrackStyle { tone: TrackTone; icon: IconName }
export const BUILTIN_TRACK_STYLES: Record<string, TrackStyle> = {
  ai: { tone: "sunbird", icon: "ai" }, iot: { tone: "lagoon", icon: "iot" }, cyber: { tone: "hibiscus", icon: "cyber" },
  code: { tone: "sky", icon: "code" }, data: { tone: "leaf", icon: "chart" }, agents: { tone: "lilac", icon: "agent" },
  opt: { tone: "clay", icon: "peak" }, aisec: { tone: "slate", icon: "aisec" },
  "data-science": { tone: "lagoon", icon: "target" },
  robotics: { tone: "clay", icon: "robot" },
};
const UNKNOWN_TRACK: TrackStyle = { tone: "slate", icon: "learn" };
const TrackStyles = createContext<Record<string, TrackStyle>>(BUILTIN_TRACK_STYLES);
/** Gives every track-aware component each track's colour and icon. Without it, only the built-in tracks are known. */
export function TrackStylesProvider({ styles, children }: { styles: Record<string, TrackStyle>; children: ReactNode }) {
  return <TrackStyles.Provider value={styles}>{children}</TrackStyles.Provider>;
}
/** Resolves a track id to its style; an unknown id gets a neutral slate colour and the "learn" icon. */
export function useTrackStyles(): (track?: Track) => TrackStyle {
  const styles = useContext(TrackStyles);
  return (track) => (track ? styles[track] ?? BUILTIN_TRACK_STYLES[track] : undefined) ?? UNKNOWN_TRACK;
}
/** The classes that set a track's --tr, --tr-soft and --tr-ink (components.css). */
export const trackClass = (style: TrackStyle) => `dr-tr dr-tr-${style.tone}`;
const MIRROR: Partial<Record<IconName, true>> = { back: true, next: true, undo: true, redo: true };

export interface IconProps {
  name: IconName;
  size?: number;
  /** Accessible label — only when the icon stands alone and carries meaning. */
  label?: string;
  className?: string;
}
/** Darsi icon set: 24px grid, 2px round strokes, currentColor. `back`/`next` and `undo`/`redo` mirror in RTL. */
export function Icon({ name, size = 24, label, className }: IconProps) {
  return (
    <svg
      className={cx("dr-icon", MIRROR[name] && "dr-icon-mirror", className)}
      width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
      aria-hidden={label ? undefined : true} role={label ? "img" : undefined} aria-label={label}
    >
      {(paths[name] ?? []).map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

/** The Darsi mark, token-coloured. Never mirrored. */
export function Mark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="dr-mark">
      <path d="M14 4h36a10 10 0 0 1 10 10v28a10 10 0 0 1-10 10H26l-12 9v-9a10 10 0 0 1-10-10V14A10 10 0 0 1 14 4z" fill="var(--kola)" />
      <path d="M32 13c1.6 7.4 4.6 10.4 12 12-7.4 1.6-10.4 4.6-12 12-1.6-7.4-4.6-10.4-12-12 7.4-1.6 10.4-4.6 12-12z" fill="var(--sunbird)" />
      <circle cx={46} cy={40} r={4} fill="var(--ink)" />
    </svg>
  );
}

/**
 * An organization's own look for its members (and on its own web address): its logo (a small data: or https: image)
 * and name. Wherever the app shows Darsi's mark as its brand (app bar, certificates), BrandMark shows the logo instead;
 * no logo, Darsi's mark. `darsi: false` (an organization site without Darsi's identity): Darsi's mark never shows, so
 * an organization without a logo gets the first letter of its name instead, and certificates lose Darsi's small mark.
 */
export interface Brand { logo?: string | null; name?: string | null; darsi?: boolean }
const BrandCtx = createContext<Brand>({});
export function BrandProvider({ logo, name, darsi, children }: Brand & { children: ReactNode }) {
  const value = useMemo(() => ({ logo, name, darsi }), [logo, name, darsi]);
  return <BrandCtx.Provider value={value}>{children}</BrandCtx.Provider>;
}
export const useBrand = () => useContext(BrandCtx);
export function BrandMark({ size = 32 }: { size?: number }) {
  const { logo, name, darsi } = useBrand();
  if (logo) return <img className="dr-brand-logo" src={logo} alt="" width={size} height={size} decoding="async" />;
  if (darsi !== false || !name?.trim()) return <Mark size={size} />;
  // The first letter of the name (a whole grapheme, so an accented or Arabic letter isn't cut in two).
  const first = Array.from(name.trim())[0] ?? "";
  return <span className="dr-brand-initial" aria-hidden style={{ inlineSize: size, blockSize: size, fontSize: Math.round(size * 0.5) }}>{first}</span>;
}
/** Darsi's mark as decoration (a lesson's finish, the install prompt), or the organization's on a site without Darsi's identity. */
export function DecorMark({ size = 32 }: { size?: number }) {
  return useBrand().darsi === false ? <BrandMark size={size} /> : <Mark size={size} />;
}

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** primary = the one action the screen is for; secondary = alternatives; ghost = skip / cancel. */
  variant?: "primary" | "secondary" | "ghost";
  size?: "md" | "sm";
  block?: boolean;
  icon?: IconName;
  iconEnd?: IconName;
  /** Shows a spinner and ignores presses (aria-disabled), but stays focusable: the focus doesn't drop to the page. */
  loading?: boolean;
  /** Square icon button; `children` becomes its aria-label. */
  iconOnly?: boolean;
  children: ReactNode;
}
export function Button({ variant = "primary", size = "md", block, icon, iconEnd, loading, iconOnly, children, className, disabled, onClick, ...rest }: ButtonProps) {
  // While loading, a real `disabled` would drop the keyboard focus to the page (WCAG 2.4.3), so loading wins over it: the
  // button stays focusable, says it is busy and unavailable, and ignores presses. preventDefault also stops a submit
  // button sending its form again (a click, or Enter in one of the form's fields). `disabled` applies again once it's done.
  const busy = Boolean(loading);
  return (
    <button
      type="button" {...rest}
      className={cx("dr-btn", `dr-btn-${variant}`, `dr-btn-${size}`, block && "dr-btn-block", iconOnly && "dr-btn-icon", loading && "is-loading", className)}
      aria-busy={busy || undefined}
      aria-disabled={busy || rest["aria-disabled"] || undefined}
      aria-label={iconOnly ? String(children) : rest["aria-label"]}
      disabled={busy ? false : disabled}
      onClick={busy ? (e) => e.preventDefault() : onClick}
    >
      {loading ? <span className="dr-spinner" aria-hidden /> : icon && <Icon name={icon} />}
      {!iconOnly && <span className="dr-btn-label">{children}</span>}
      {!loading && iconEnd && <Icon name={iconEnd} />}
    </button>
  );
}

export interface TrackChipProps { track: Track; solid?: boolean; children?: ReactNode; }
/** Track label — icon + word, never colour alone. */
export function TrackChip({ track, solid, children }: TrackChipProps) {
  const style = useTrackStyles()(track);
  return (
    <span className={cx("dr-chip", trackClass(style), solid && "dr-chip-solid")}>
      <Icon name={style.icon} size={18} />
      <span>{children ?? TRACK_NAMES[track] ?? track}</span>
    </span>
  );
}

export interface ProgressBarProps { value: number; label?: string; valueText?: string; ariaLabel?: string; track?: Track | "kola"; thick?: boolean; }
/** Fills from inline-start, so it runs right-to-left in RTL automatically. */
export function ProgressBar({ value, label, valueText, ariaLabel, track = "kola", thick }: ProgressBarProps) {
  const v = Math.max(0, Math.min(100, value || 0));
  const style = useTrackStyles()(track);
  return (
    <div className={cx("dr-progress", track !== "kola" && trackClass(style), thick && "dr-progress-thick")}>
      {label && <div className="dr-progress-head"><span>{label}</span><span>{valueText ?? `${v}%`}</span></div>}
      <div className="dr-progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={v} aria-valuetext={valueText} aria-label={label ?? ariaLabel}>
        <div className="dr-progress-fill" style={{ inlineSize: `${v}%` }} />
      </div>
    </div>
  );
}

export interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> { label: string; hint?: string; error?: string; }
/** Single-line input with dir="auto" so mixed-language input reads correctly. */
export function TextField({ label, hint, error, id, ...rest }: TextFieldProps) {
  // useId, not the label: "\W" turns every Arabic label into the same id, which breaks label/hint association.
  const auto = useId();
  const fid = id ?? `tf${auto}`;
  return (
    <div className={cx("dr-field", error && "has-error")}>
      <label htmlFor={fid} className="dr-field-label">{label}</label>
      <input id={fid} dir="auto" className="dr-field-input" aria-invalid={error ? true : undefined} aria-describedby={`${fid}-hint`} {...rest} />
      {(error || hint) && <span id={`${fid}-hint`} className="dr-field-hint">{error && <Icon name="cross" size={16} />}{error ?? hint}</span>}
    </div>
  );
}

export interface SwitchProps { label: string; description?: string; checked: boolean; onChange?: (next: boolean) => void; id?: string; }
export function Switch({ label, description, checked, onChange, id }: SwitchProps) {
  const auto = useId();
  const sid = id ?? `sw${auto}`;
  return (
    <div className="dr-switch-row">
      <label htmlFor={sid} className="dr-switch-text"><strong>{label}</strong>{description && <span>{description}</span>}</label>
      <button id={sid} type="button" role="switch" aria-checked={checked} className={cx("dr-switch", checked && "is-on")} onClick={() => onChange?.(!checked)}>
        <span className="dr-switch-thumb" />
      </button>
    </div>
  );
}

export interface ChoiceCardProps { title: string; description?: string; icon?: IconName; selected?: boolean; multi?: boolean; onClick?: () => void; }
export function ChoiceCard({ title, description, icon, selected, multi, onClick }: ChoiceCardProps) {
  return (
    <button type="button" role={multi ? "checkbox" : "radio"} aria-checked={!!selected} className={cx("dr-choice", selected && "is-selected", multi && "is-multi")} onClick={onClick}>
      {icon && <span className="dr-choice-icon"><Icon name={icon} /></span>}
      <span className="dr-choice-text"><strong>{title}</strong>{description && <span>{description}</span>}</span>
      <span className="dr-choice-check" aria-hidden>{selected && <Icon name="check" size={18} />}</span>
    </button>
  );
}
