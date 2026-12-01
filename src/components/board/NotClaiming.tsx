import type { ReactNode } from "react";
import "./board.css";

/** Thin dashed box, 2 to 3 lines in an honest voice. */
export function NotClaiming({ items, title = "What I'm not claiming" }: { items: ReactNode[]; title?: string }) {
  return (
    <aside className="not-claiming" aria-label={title}>
      <p className="kicker">{title}</p>
      <ul>
        {items.map((item, index) => <li key={index}>{item}</li>)}
      </ul>
    </aside>
  );
}
