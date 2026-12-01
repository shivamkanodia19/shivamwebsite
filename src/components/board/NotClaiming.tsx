import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import "./board.css";

/**
 * Thin dashed box, 2 to 3 lines in an honest voice. Collapsed by default: the heading stays visible
 * as a button with the item count, and the list opens with a calm height animation.
 */
export function NotClaiming({ items, title = "What I'm not claiming" }: { items: ReactNode[]; title?: string }) {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion() ?? false;
  const bodyId = useId();
  const count = items.length;

  return (
    <aside className="not-claiming nc" aria-label={title}>
      <h2 className="nc-heading">
        <button type="button" className="nc-toggle" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen((v) => !v)}>
          <span className="nc-title">{title}</span>
          <span className="nc-count" aria-label={`${count} ${count === 1 ? "item" : "items"}`}>
            {count}
          </span>
          <span className="nc-icon" aria-hidden="true" />
        </button>
      </h2>
      <div id={bodyId}>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="body"
            className="nc-body"
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
            transition={{ type: "tween", duration: reduced ? 0 : 0.3, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <ul>
              {items.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
      </div>
    </aside>
  );
}
