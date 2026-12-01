import type { ReactNode } from "react";
import "./board.css";

type KickerProps = {
  children: ReactNode;
  /** "muted" (default), "accent" (page accent), "on-dark" (for dark tiles), "hot" (accent-hot) */
  tone?: "muted" | "accent" | "on-dark" | "hot";
  /** show a small leading dot (e.g. LIVE) */
  dot?: boolean;
  as?: "p" | "span" | "div";
  className?: string;
};

/** Mono uppercase label, 12px, +0.08em tracking. */
export function Kicker({ children, tone = "muted", dot, as: Component = "p", className }: KickerProps) {
  return (
    <Component className={["kicker", `kicker-${tone}`, className].filter(Boolean).join(" ")}>
      {dot ? <i className="kicker-dot" aria-hidden="true" /> : null}
      {children}
    </Component>
  );
}
