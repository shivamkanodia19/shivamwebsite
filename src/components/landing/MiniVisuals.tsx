import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { useInViewLoop, useLoopTimer } from "@/components/board/useInViewLoop";

/* Card mini-visuals (150px). Each loops only while on screen and renders its
   final static frame under prefers-reduced-motion. All decorative: aria-hidden. */

const inboxRows = [
  { label: "Refill request", final: "APPROVED" },
  { label: "Lab result note", final: "APPROVED" },
  { label: "Chart question", final: "ESCALATED" },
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
          const status = done ? row.final : "DRAFT";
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
          <span>After pilot</span>
        </div>
      </div>
      <span className="viz-note">applications</span>
    </div>
  );
}

export function ZiplineRoute() {
  const ref = useRef<HTMLDivElement>(null);
  const { active } = useInViewLoop(ref);
  return (
    <div ref={ref} className={`viz viz-zipline ${active ? "is-active" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 300 150" preserveAspectRatio="none">
        <path className="route" d="M24 118 C 90 118, 110 40, 170 46 S 250 100, 276 38" fill="none" stroke="var(--zipline)" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="route-start" />
      <span className="route-end" />
      <span className="route-label route-label-start">Texas A&amp;M</span>
      <span className="route-label route-label-end">Spring 2027</span>
    </div>
  );
}
