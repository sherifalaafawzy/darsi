import { useEffect, useState, type ReactNode } from "react";
import { Button, Icon } from "@darsi/design-system";
import "./edge-kit.css";

/**
 * Small pieces the Edge AI labs (iot-h1, iot-h2, iot-m10, iot-m11, iot-3-2) share to turn a playground into a run of levels: a level list
 * with a progress bar, a hint behind a button and a success banner. They carry no words of their own: each lab passes
 * its strings (useS), so its phrases stay in lab-<id>.json.
 */

export interface LevelItem { id: string; name: string; desc: string; done: boolean }

/** The levels, in order from basic to advanced, with a bar for how many are done; the first not done is "now". */
export function Levels({ heading, progress, items }: { heading: string; progress: string; items: LevelItem[] }) {
  const done = items.filter((x) => x.done).length;
  const now = items.find((x) => !x.done)?.id;
  return (
    <div className="ek-levels">
      <div className="ek-lv-head"><strong>{heading}</strong><span className="lb-note">{progress}</span></div>
      <div className="ek-bar" role="progressbar" aria-label={heading} aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={done}>
        <span style={{ inlineSize: `${(100 * done) / Math.max(1, items.length)}%` }} />
      </div>
      <ol className="ek-lv-list">
        {items.map((m, i) => (
          <li key={m.id} className={`ek-lv${m.done ? " is-done" : ""}${m.id === now ? " is-now" : ""}`} aria-current={m.id === now ? "step" : undefined}>
            <span className="ek-lv-num" aria-hidden>{m.done ? <Icon name="check" size={14} /> : i + 1}</span>
            <span className="ek-lv-text"><span className="ek-lv-name">{m.name}</span><span className="lb-note">{m.desc}</span></span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** The ids of the flags that have been true at some point (so starting a lab again keeps the levels already done). */
export function useEver(flags: Record<string, boolean>): ReadonlySet<string> {
  const [ever, setEver] = useState<ReadonlySet<string>>(new Set());
  const add = Object.keys(flags).filter((k) => flags[k] && !ever.has(k));
  useEffect(() => { if (add.length) setEver((e) => new Set([...e, ...add])); });
  return new Set([...ever, ...add]);
}

/** A hint the learner opens when stuck. */
export function Hint({ show, hide, text }: { show: string; hide: string; text: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="ek-hint">
      <Button size="sm" variant="ghost" icon="idea" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? hide : show}</Button>
      {open && <p className="ek-hint-text">{text}</p>}
    </div>
  );
}

/** A success banner. */
export function Win({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="ek-win" role="status">
      <span className="ek-win-icon" aria-hidden><Icon name="check" size={20} /></span>
      <div><strong>{title}</strong>{children && <div>{children}</div>}</div>
    </div>
  );
}

/** A picture that stays left to right in both languages (maps, packets, tables of numbers). */
export function Figure({ label, viewBox, children }: { label: string; viewBox: string; children: ReactNode }) {
  return <div dir="ltr"><svg className="ek-fig" viewBox={viewBox} role="img" aria-label={label}>{children}</svg></div>;
}

/** The number formatter for the page language: Arabic-Indic digits in Arabic. */
export const numberFormat = (lang: string, digits = 0) => new Intl.NumberFormat(lang === "ar" ? "ar-EG" : "en", { maximumFractionDigits: digits, minimumFractionDigits: digits });

/** A clock time ("20:40") from minutes since midnight, with the page language's digits. */
export const timeFormat = (lang: string) => {
  const n = new Intl.NumberFormat(lang === "ar" ? "ar-EG" : "en", { minimumIntegerDigits: 2, useGrouping: false });
  return (m: number) => `${n.format(Math.floor(m / 60) % 24)}:${n.format(m % 60)}`;
};
