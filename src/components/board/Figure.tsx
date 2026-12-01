import type { ReactNode } from "react";
import { tileProps, type TileSpan } from "./tileProps";
import "./board.css";

export type LegendItem = {
  label: string;
  /** "solid" data edge, "dashed" human decision / proposed, "escalate" coral, or any CSS color for a swatch */
  kind?: "solid" | "dashed" | "escalate" | "dot";
  color?: string;
};

type FigureProps = {
  /** "02" renders "FIG. 02" */
  number: string;
  /** e.g. "SYSTEM MAP" renders "FIG. 02 · SYSTEM MAP" */
  label?: string;
  /** claim-style title */
  title: ReactNode;
  description?: ReactNode;
  /** "synthetic" | "illustrative" | "real" badge, top right */
  badge?: "synthetic" | "illustrative" | "real";
  legend?: LegendItem[];
  caption?: ReactNode;
  /** "white" (default) or "paper" frame */
  tone?: "white" | "paper";
  span?: TileSpan;
  id?: string;
  className?: string;
  children: ReactNode;
};

const badgeText = { synthetic: "ILLUSTRATIVE · SYNTHETIC DATA", illustrative: "ILLUSTRATIVE", real: "REAL FIGURES" } as const;

/** Diagram frame: FIG. label, title, badge, the diagram, legend, caption. Light tile by rule. */
export function Figure({ number, label, title, description, badge, legend, caption, tone = "white", span = 12, id, className, children }: FigureProps) {
  const t = tileProps({ span, tone, className: ["figure-tile", className].filter(Boolean).join(" ") });
  return (
    <figure {...t} id={id}>
      <header className="figure-head">
        <div>
          <p className="kicker kicker-accent">FIG. {number}{label ? ` · ${label}` : ""}</p>
          <h3 className="figure-title">{title}</h3>
          {description ? <p className="figure-desc">{description}</p> : null}
        </div>
        {badge ? <span className={`badge badge-${badge === "real" ? "real" : "synth"}`}>{badgeText[badge]}</span> : null}
      </header>
      <div className="figure-body">{children}</div>
      {legend?.length || caption ? (
        <figcaption className="figure-foot">
          {legend?.length ? (
            <ul className="legend" aria-label="Legend">
              {legend.map((item) => (
                <li key={item.label}>
                  <i className={`legend-swatch legend-${item.kind ?? "solid"}`} style={item.color ? { color: item.color } : undefined} aria-hidden="true" />
                  {item.label}
                </li>
              ))}
            </ul>
          ) : null}
          {caption ? <p className="figure-caption">{caption}</p> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}
