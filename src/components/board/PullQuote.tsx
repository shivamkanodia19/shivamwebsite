import type { ReactNode } from "react";
import "./board.css";

/** Big display quote with a serif opening mark in the accent color. `size="lg"` for the landing. */
export function PullQuote({ children, cite, size = "md" }: { children: ReactNode; cite?: ReactNode; size?: "md" | "lg" }) {
  return (
    <figure className={`pullquote pullquote-${size}`}>
      <span className="pullquote-mark" aria-hidden="true">&ldquo;</span>
      <blockquote>
        <p>{children}</p>
      </blockquote>
      {cite ? <figcaption className="kicker">{cite}</figcaption> : null}
    </figure>
  );
}
