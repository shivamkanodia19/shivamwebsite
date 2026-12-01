import { useRef } from "react";
import { useInViewLoop } from "@/components/board";

const PATH = "M 34 112 C 104 18, 196 132, 286 44";

/**
 * Cover aside visual: a dashed flight path from Texas A&M to Austin.
 * Decorative (aria-hidden); the facts list next to it carries the content.
 * Loops only on screen; static final frame under reduced motion.
 */
export function FlightPath() {
  const ref = useRef<HTMLDivElement>(null);
  const { active } = useInViewLoop(ref);
  return (
    <div ref={ref} className={`zl-flight ${active ? "is-active" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 320 150" focusable="false">
        <defs>
          <pattern id="zl-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" className="zl-hatch-line" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="320" height="150" fill="url(#zl-hatch)" />
        <path d={PATH} className="zl-flight-path" />
        <circle cx="34" cy="112" r="5" className="zl-flight-origin" />
        <circle cx="286" cy="44" r="7" className="zl-flight-dest" />
        <circle cx="286" cy="44" r="13" className="zl-flight-ring" />
        <text x="22" y="138" className="zl-flight-label">TEXAS A&amp;M</text>
        <text x="298" y="22" textAnchor="end" className="zl-flight-label zl-flight-label-hot">AUSTIN · SPRING 2027</text>
        {active ? (
          <g className="zl-drone">
            <path d="M -9 0 Q 0 -5 9 0 Q 0 5 -9 0 Z" />
            <animateMotion dur="5s" repeatCount="indefinite" rotate="auto" path={PATH} keyPoints="0;1;1" keyTimes="0;0.8;1" calcMode="linear" />
          </g>
        ) : (
          <g className="zl-drone" transform="translate(286 44) rotate(-30)">
            <path d="M -9 0 Q 0 -5 9 0 Q 0 5 -9 0 Z" />
          </g>
        )}
      </svg>
    </div>
  );
}
