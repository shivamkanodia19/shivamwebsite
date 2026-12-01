import type { ReactNode } from "react";
import "./board.css";

type TryFirstProps = {
  /** one plain line telling the visitor what to do */
  lead: string;
  children: ReactNode;
};

/** The page's main demo, placed right under the cover so the first screen is something to try. */
export function TryFirst({ lead, children }: TryFirstProps) {
  return (
    <section id="try-first" className="try-first" aria-labelledby="try-first-title">
      <div className="try-first-head">
        <p id="try-first-title" className="kicker kicker-accent">Try it first</p>
        <p className="try-first-lead">{lead}</p>
      </div>
      {children}
    </section>
  );
}
