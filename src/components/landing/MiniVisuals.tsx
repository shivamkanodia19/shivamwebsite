import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { useInViewLoop, useLoopTimer } from "@/components/board/useInViewLoop";

/* Card mini-visuals (150px). Each loops only while on screen and renders its
   final static frame under prefers-reduced-motion. All decorative: aria-hidden. */

const inboxRows = [
  { label: "Refill request", final: "Approved" },
  { label: "Lab result note", final: "Approved" },
  { label: "Chart question", final: "Escalated" },
] as const;

export function MaticInbox() {
  const ref = useRef<HTMLDivElement>(null);
  const { active, reduced } = useInViewLoop(ref);
  const [step, setStep] = useState(0);
  useLoopTimer(active, 1100, () => setStep((value) => (value + 1) % 5));
  const shown = reduced ? 4 : step;
  return (
    <div ref={ref} className="viz viz-matic" aria-hidden="true">
      <div className="inbox">
        {inboxRows.map((row, index) => {
          const done = shown > index;
          const status = done ? row.final : "Draft";
          return (
            <div key={row.label} className={`inbox-row ${done ? `is-${row.final.toLowerCase()}` : ""}`}>
              <span>{row.label}</span>
              <em>{status}</em>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function LegendsCurve() {
  return (
    <div className="viz viz-legends" aria-hidden="true">
      <span className="viz-flag">Fan-friendly pricing</span>
      <svg viewBox="0 0 300 150" preserveAspectRatio="none">
        <g stroke="rgba(255,255,255,.08)">
          <line x1="0" y1="50" x2="300" y2="50" />
          <line x1="0" y1="90" x2="300" y2="90" />
          <line x1="0" y1="130" x2="300" y2="130" />
        </g>
        <path d="M10 128 C 70 120, 110 50, 170 40 S 260 70, 292 96 L292 150 L10 150Z" fill="rgba(242,179,61,.14)" />
        <motion.path
          d="M10 128 C 70 120, 110 50, 170 40 S 260 70, 292 96"
          fill="none"
          stroke="#F2B33D"
          strokeWidth="3"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 1.4, ease: [0.2, 0.8, 0.2, 1] }}
        />
        <line x1="170" y1="40" x2="170" y2="150" stroke="#F2B33D" strokeDasharray="3 4" opacity=".55" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="viz-peak" />
      <span className="viz-axis viz-axis-x">price</span>
      <span className="viz-axis viz-axis-y">revenue</span>
    </div>
  );
}

export function ClinicalBars() {
  return (
    <div className="viz viz-clinical" aria-hidden="true">
      <div className="bars">
        <div className="bar-col">
          <motion.i className="bar" initial={{ height: 0 }} whileInView={{ height: "22%" }} viewport={{ once: true, amount: 0.5 }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }} />
          <span>Before</span>
        </div>
        <div className="bar-col">
          <motion.i className="bar bar-hi" initial={{ height: 0 }} whileInView={{ height: "93%" }} viewport={{ once: true, amount: 0.5 }} transition={{ duration: 1.1, delay: 0.15, ease: [0.2, 0.8, 0.2, 1] }} />
          <span>After launch</span>
        </div>
      </div>
      <span className="viz-note">applications</span>
    </div>
  );
}

/* Zipline purple only. Dot positions and the purple wash are set inline here (landing.css carries the
   older orange ring); the labels sit in clear space away from both dots at every card height. */
const zlWash = "repeating-linear-gradient(45deg, rgba(107, 79, 160, .07) 0 1px, transparent 1px 10px)";

export function ZiplineRoute() {
  const ref = useRef<HTMLDivElement>(null);
  const { active, reduced } = useInViewLoop(ref);
  const endPos = { left: "92%", top: "36%" } as const;
  return (
    <div ref={ref} className={`viz viz-zipline ${active ? "is-active" : ""}`} aria-hidden="true" style={{ backgroundImage: zlWash }}>
      <svg viewBox="0 0 300 150" preserveAspectRatio="none">
        <path className="route" d="M24 106 C 90 106, 110 44, 170 50 S 250 104, 276 54" fill="none" stroke="var(--zipline)" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="route-start" style={{ left: "8%", top: "70.7%" }} />
      <motion.span
        style={{ ...endPos, border: "1.5px solid var(--zipline)", borderRadius: "50%", height: 22, position: "absolute", width: 22, x: "-50%", y: "-50%" }}
        animate={active && !reduced ? { opacity: [0.7, 0, 0.7], scale: [0.8, 1.5, 0.8] } : { opacity: 0.45, scale: 1 }}
        transition={active && !reduced ? { duration: 2.4, ease: "easeOut", repeat: Infinity } : { duration: 0 }}
      />
      <span className="route-end" style={{ ...endPos, animation: "none", boxShadow: "0 0 0 5px rgba(107, 79, 160, .18)" }} />
      <span className="route-label route-label-start" style={{ bottom: 8, left: 14 }}>Texas A&amp;M</span>
      <span className="route-label route-label-end" style={{ right: 14, top: 8 }}>Spring 2027</span>
    </div>
  );
}
