import type { ReactNode } from "react";
import "./board.css";

type ChapterProps = {
  id: string;
  /** "01" renders the kicker "CHAPTER 01" */
  number?: string;
  /** override the kicker text */
  kicker?: string;
  title: ReactNode;
  /** 2 to 4 short first-person paragraphs (max 62ch) */
  children?: ReactNode;
  /** the chapter's visual(s): usually a <Board> of Figure / DemoTile / Tile */
  visual?: ReactNode;
  className?: string;
};

/** A chapter section: kicker, display title, prose, then the visual board. */
export function Chapter({ id, number, kicker, title, children, visual, className }: ChapterProps) {
  return (
    <section id={id} className={["chapter", className].filter(Boolean).join(" ")} aria-labelledby={`${id}-title`}>
      <div className="chapter-head">
        <p className="kicker kicker-accent">{kicker ?? (number ? `Chapter ${number}` : "")}</p>
        <h2 id={`${id}-title`} className="chapter-title">{title}</h2>
      </div>
      {children ? <div className="chapter-prose">{children}</div> : null}
      {visual ? <div className="chapter-visual">{visual}</div> : null}
    </section>
  );
}
