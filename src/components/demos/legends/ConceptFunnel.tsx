import type { CSSProperties } from "react";
import "./legendsDemos.css";

/** Corrected stages from verify-accuracy item 4. No counts except the final 2. */
const stages = [
  { label: "Candidate dishes", note: "peer stadium lineup + local restaurants" },
  { label: "Not on the stadium menu", note: "audit of current SKUs" },
  { label: "Ingredients mostly in stock", note: "a few flagged for sourcing" },
  { label: "Fits DFW demand", note: "fan demographics" },
  { label: "2 recommended", note: "rice-bowl concepts" },
];

export function ConceptFunnel() {
  const desc = `A funnel narrowing from ${stages.map((s) => s.label.toLowerCase()).join(", to ")}.`;
  return (
    <div className="lgd-funnel" role="img" aria-label={desc}>
      {stages.map((stage, i) => {
        const last = i === stages.length - 1;
        return (
          <div key={stage.label} className="lgd-funnel-row">
            <span className={`lgd-funnel-bar ${last ? "is-last" : ""}`} style={{ "--w": `${100 - i * 17}%` } as CSSProperties}>
              <span className="lgd-funnel-label">{stage.label}</span>
            </span>
            <span className="lgd-funnel-note">{stage.note}</span>
          </div>
        );
      })}
    </div>
  );
}
