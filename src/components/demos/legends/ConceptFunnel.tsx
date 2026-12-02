import { useRef, useState, type CSSProperties } from "react";
import { useInViewLoop, useLoopTimer } from "@/components/board";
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
  const ref = useRef<HTMLDivElement>(null);
  const { active } = useInViewLoop(ref, { amount: 0.4 });
  // One stage lights at a time, top to bottom, then the shortlist holds for a beat.
  const [on, setOn] = useState(-1);
  useLoopTimer(active, 1100, () => setOn((i) => (i + 1) % (stages.length + 2)));
  return (
    <div ref={ref} className={`lgd-funnel ${active ? "is-playing" : ""}`} role="img" aria-label={desc}>
      {stages.map((stage, i) => {
        const last = i === stages.length - 1;
        return (
          <div key={stage.label} className={`lgd-funnel-row ${on === i || (last && on > i) ? "is-on" : ""} ${on > i && !last ? "is-past" : ""}`}>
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
