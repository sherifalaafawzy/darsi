import { useState, type ReactNode } from "react";
import { Button, Icon } from "@darsi/design-system";

/**
 * Small pieces the robotics labs share to turn a playground into a run of challenges: a level list with a progress bar,
 * a hint behind a button, a success banner and an end-of-lab summary. They carry no words of their own: each lab passes
 * its strings (useS), so its phrases stay in lab-<id>.json.
 */

export interface LevelItem { id: string; name: string; desc: string; done: boolean }

/** The levels, in order from basic to advanced, with a bar for how many are done; the first not done is "now". */
export function LevelList({ heading, progress, items, current, onPick, dir }: {
  heading: string; progress: string; items: LevelItem[]; current?: string; onPick?: (id: string) => void; dir?: "ltr" | "rtl";
}) {
  const done = items.filter((x) => x.done).length;
  const now = current ?? items.find((x) => !x.done)?.id;
  return (
    <div className="lb-rob-missions" dir={dir}>
      <div className="lb-lv-head"><strong>{heading}</strong><span className="lb-note">{progress}</span></div>
      <div className="lb-lv-bar" role="progressbar" aria-label={heading} aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={done}>
        <span style={{ inlineSize: `${(100 * done) / Math.max(1, items.length)}%` }} />
      </div>
      <ol className="lb-rob-mlist">
        {items.map((m, i) => {
          const cls = `lb-rob-m${m.done ? " is-done" : ""}${m.id === now ? " is-now" : ""}${onPick ? " is-pick" : ""}`;
          const body = <>
            <span className="lb-lv-num" aria-hidden>{m.done ? <Icon name="check" size={14} /> : i + 1}</span>
            <span className="lb-rob-mtext"><span className="lb-rob-mname">{m.name}</span><span className="lb-note">{m.desc}</span></span>
          </>;
          return <li key={m.id} className={cls}>{onPick ? <button type="button" className="lb-lv-btn" aria-current={m.id === now ? "step" : undefined} onClick={() => onPick(m.id)}>{body}</button> : body}</li>;
        })}
      </ol>
    </div>
  );
}

/** A hint the learner opens when stuck (counted, so the summary can say how many were used). */
export function Hint({ show, hide, text, onOpen }: { show: string; hide: string; text: ReactNode; onOpen?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="lb-hint">
      <Button size="sm" variant="ghost" icon="idea" aria-expanded={open} onClick={() => { if (!open) onOpen?.(); setOpen(!open); }}>{open ? hide : show}</Button>
      {open && <p className="lb-hint-text">{text}</p>}
    </div>
  );
}

/** A success banner that pops in (still under reduced motion). */
export function Win({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="lb-win" role="status">
      <span className="lb-win-icon" aria-hidden><Icon name="check" size={20} /></span>
      <div><strong>{title}</strong>{children && <div className="lb-win-body">{children}</div>}</div>
    </div>
  );
}

/** The end of a lab: what was done, and a few numbers. */
export function Summary({ title, body, stats }: { title: string; body: ReactNode; stats?: string[] }) {
  return (
    <section className="lb-sum" aria-label={title}>
      <div className="lb-sum-burst" aria-hidden>{Array.from({ length: 8 }, (_, i) => <i key={i} style={{ transform: `rotate(${i * 45}deg)` }} />)}</div>
      <strong className="lb-sum-title">{title}</strong>
      <p>{body}</p>
      {!!stats?.length && <ul className="lb-sum-stats">{stats.map((s) => <li key={s}>{s}</li>)}</ul>}
    </section>
  );
}

/** True when the learner asked for less motion (animations jump to their end). */
export const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
