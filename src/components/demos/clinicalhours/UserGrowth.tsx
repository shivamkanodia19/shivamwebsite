import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useInViewLoop } from "@/components/board/useInViewLoop";
import "./user-growth.css";

/**
 * ClinicalHours sign-ups, from the resume facts: 400 users in the first 2.5 months after the January 2026 launch,
 * then +300 in two weeks after refocusing on pre-health orgs and peer referrals, and 1,000+ today.
 * Day positions: launch 0, 2.5 months = day 75, +2 weeks = day 89. The last segment is dashed because only "1,000+" is known.
 * Directory figure is the live ClinicalHours directory (get_directory_stats), data as of 2026-12-01.
 */
const W = 520;
const H = 220;
const PAD = { l: 8, r: 8, t: 18, b: 34 };
const maxDay = 130;
const maxUsers = 1100;
const x = (d: number) => PAD.l + (d / maxDay) * (W - PAD.l - PAD.r);
const y = (u: number) => H - PAD.b - (u / maxUsers) * (H - PAD.t - PAD.b);

const solid = [
  [0, 0],
  [20, 70],
  [45, 190],
  [75, 400],
  [89, 700],
] as const;
const dashed = [
  [89, 700],
  [130, 1000],
] as const;
const path = (pts: readonly (readonly [number, number])[]) => pts.map(([d, u], i) => `${i ? "L" : "M"}${x(d).toFixed(1)} ${y(u).toFixed(1)}`).join(" ");
const area = `${path(solid)} L${x(89).toFixed(1)} ${y(0).toFixed(1)} L${x(0).toFixed(1)} ${y(0).toFixed(1)} Z`;

const marks = [
  { d: 75, u: 400, label: "400", note: "first 2.5 months" },
  { d: 89, u: 700, label: "+300", note: "in 2 weeks" },
  { d: 130, u: 1000, label: "1,000+", note: "today" },
];

type Props = { tone?: "light" | "dark"; showDirectory?: boolean };

export function UserGrowth({ tone = "light", showDirectory = true }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = useReducedMotion() ?? false;
  const draw = reduced || inView;
  const { active } = useInViewLoop(ref, { amount: 0.3 });
  const live = draw && active && !reduced;
  return (
    <div ref={ref} className={`ug ug-${tone}`}>
      <div className="ug-head">
        <p className="ug-kicker">Students signed up</p>
        <p className="ug-big">1,000+</p>
      </div>
      <svg className="ug-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="ClinicalHours sign-ups: 400 in the first 2.5 months after the January 2026 launch, then 300 more in two weeks after we refocused on pre-health orgs and peer referrals, and over 1,000 today.">
        <line className="ug-axis" x1={PAD.l} x2={W - PAD.r} y1={y(0)} y2={y(0)} />
        <motion.path className="ug-area" d={area} initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: draw ? 1 : 0 }} transition={{ duration: 0.8, delay: 0.6 }} />
        <motion.path className="ug-line" d={path(solid)} initial={{ pathLength: reduced ? 1 : 0 }} animate={{ pathLength: draw ? 1 : 0 }} transition={{ duration: 1.4, ease: "easeOut" }} />
        <motion.path className="ug-line ug-line-dash" d={path(dashed)} initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: draw ? 1 : 0 }} transition={{ duration: 0.6, delay: 1.3 }} />
        <rect className="ug-band" x={x(75)} width={x(89) - x(75)} y={PAD.t} height={y(0) - PAD.t} />
        {marks.map((m, i) => (
          <motion.g key={m.label} initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: draw ? 1 : 0 }} transition={{ duration: 0.4, delay: 0.9 + i * 0.3 }}>
            <circle className="ug-dot" cx={x(m.d)} cy={y(m.u)} r={5} />
            {/* the last point's value is already the big number in the header */}
            {i < 2 ? <text className="ug-label" x={x(m.d) - 10} y={y(m.u) - 12} textAnchor="end">{m.label}</text> : null}
          </motion.g>
        ))}
        {live ? (
          <g aria-hidden="true">
            {/* a spark rides the growth line on a loop */}
            <circle className="ug-spark" r={4}>
              <animateMotion dur="3.2s" repeatCount="indefinite" path={path([...solid, ...dashed.slice(1)])} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".45 0 .55 1" />
            </circle>
            {/* "today" breathes */}
            <circle className="ug-ring" cx={x(130)} cy={y(1000)} r={6} />
          </g>
        ) : null}
        <text className="ug-tick" x={x(0)} y={H - 10}>Jan 2026 launch</text>
        <text className="ug-tick" x={x(82)} y={H - 10} textAnchor="middle">refocus</text>
        <text className="ug-tick" x={W - PAD.r} y={H - 10} textAnchor="end">today</text>
      </svg>
      <ul className="ug-notes">
        {marks.map((m) => (
          <li key={m.note}><b>{m.label}</b> {m.note}</li>
        ))}
      </ul>
      {showDirectory ? (
        <p className="ug-dir">
          <span>Live directory</span> 26,000+ US hospitals, health centers and hospices indexed today
        </p>
      ) : null}
    </div>
  );
}
