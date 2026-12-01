import { motion, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import { caseStudies, type CaseSlug } from "@/data/caseStudies";

/** Months from Dec 2025 (0) to the end of May 2027 (18). */
const SPAN = 18;

type Segment = { slug: CaseSlug; start: number; end: number; lane: 0 | 1; next?: boolean };

const segments: Segment[] = [
  { slug: "clinicalhours", start: 0, end: 6, lane: 0 },
  { slug: "matic", start: 6, end: 9, lane: 0 },
  { slug: "legends", start: 6, end: 9, lane: 1 },
  { slug: "zipline", start: 13, end: 18, lane: 0, next: true },
];

const ticks = [
  { at: 0, label: "Dec 2025" },
  { at: 6, label: "Jun 2026" },
  { at: 9, label: "Aug 2026" },
  { at: 13, label: "Spring 2027" },
];

const pct = (months: number) => `${(months / SPAN) * 100}%`;

type WorkTimelineProps = {
  progress: MotionValue<number>;
  linked: CaseSlug | null;
  onLink: (slug: CaseSlug | null) => void;
};

/**
 * Thin editorial rail above the experience cards. The ink line fills as the
 * section scrolls through the viewport; each stint takes full color once the
 * line reaches it. Hovering or focusing a stint marks its card, and the cards
 * mark their stint back (shared state in ExperienceBlock).
 */
export function WorkTimeline({ progress, linked, onLink }: WorkTimelineProps) {
  const reduced = useReducedMotion() ?? false;

  const goTo = (slug: CaseSlug) => {
    const card = document.getElementById(slug);
    if (!card) return;
    card.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
    card.focus({ preventScroll: true });
  };

  return (
    <div className={`tl ${linked ? "has-linked" : ""}`} role="group" aria-label="Timeline, December 2025 to spring 2027">
      <div className="tl-lanes">
        {segments.map((seg) => (
          <TimelineSegment
            key={seg.slug}
            seg={seg}
            progress={progress}
            reduced={reduced}
            linked={linked === seg.slug}
            onLink={onLink}
            onPick={goTo}
          />
        ))}
      </div>
      <div className="tl-rail" aria-hidden="true">
        <motion.i className="tl-progress" style={{ scaleX: reduced ? 1 : progress }} />
        {ticks.map((tick) => <b key={tick.at} className="tl-notch" style={{ left: pct(tick.at) }} />)}
      </div>
      <div className="tl-ticks" aria-hidden="true">
        {ticks.map((tick) => (
          <span key={tick.at} className={`tl-tick tl-tick-${tick.at}`} style={{ left: pct(tick.at) }}>{tick.label}</span>
        ))}
      </div>
    </div>
  );
}

type SegmentProps = {
  seg: Segment;
  progress: MotionValue<number>;
  reduced: boolean;
  linked: boolean;
  onLink: (slug: CaseSlug | null) => void;
  onPick: (slug: CaseSlug) => void;
};

function TimelineSegment({ seg, progress, reduced, linked, onLink, onPick }: SegmentProps) {
  const study = caseStudies[seg.slug];
  const at = seg.start / SPAN;
  const opacity = useTransform(progress, [Math.max(0, at - 0.04), at + 0.01], [0.45, 1]);
  return (
    <motion.button
      type="button"
      className={`tl-seg tl-seg-${seg.slug} tl-lane-${seg.lane} ${seg.next ? "tl-seg-next" : ""} ${linked ? "is-linked" : ""}`}
      style={{ left: pct(seg.start), width: pct(seg.end - seg.start), opacity: reduced || linked ? 1 : opacity }}
      aria-label={`${study.company}, ${seg.next ? "next, " : ""}${study.when}. Show the card.`}
      onMouseEnter={() => onLink(seg.slug)}
      onMouseLeave={() => onLink(null)}
      onFocus={() => onLink(seg.slug)}
      onBlur={() => onLink(null)}
      onClick={() => onPick(seg.slug)}
    >
      <span className="tl-seg-text">
        <strong>{study.company}</strong>
        {seg.next ? <em>Next</em> : null}
        <small>{study.when}</small>
      </span>
      <i className="tl-bar" aria-hidden="true" />
    </motion.button>
  );
}
