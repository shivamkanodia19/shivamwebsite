import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { DemoReadouts, DemoTile, Segmented, useAutoplay } from "@/components/board";
import { useMeasuredWidth } from "./useMeasuredWidth";
import { LAST_WEEK, SHIFT_WEEK, seriesFor, type Choice } from "./growthData";
import "./clinicalhours-demos.css";
import "../demos-shared.css";

const Y_MAX = 800;

function GrowthChart({ series, choice }: { series: number[]; choice: Choice }) {
  const [ref, width] = useMeasuredWidth<HTMLDivElement>();
  const reduced = useReducedMotion() ?? false;
  const w = Math.max(width, 280);
  const narrow = w < 520;
  const h = narrow ? 260 : 300;
  const m = { l: 44, r: narrow ? 14 : 22, t: 26, b: 26 };
  const lineBottom = h - m.b;
  const plotW = w - m.l - m.r;
  const x = (wk: number) => m.l + (wk / LAST_WEEK) * plotW;
  const y = (users: number) => m.t + (1 - users / Y_MAX) * (lineBottom - m.t);

  const path = (from: number, to: number) =>
    series
      .slice(from, to + 1)
      .map((v, i) => `${i === 0 ? "M" : "L"}${x(from + i).toFixed(1)},${y(v).toFixed(1)}`)
      .join(" ");

  const histPath = path(0, SHIFT_WEEK);
  const tailPath = series.length > SHIFT_WEEK + 1 ? path(SHIFT_WEEK, series.length - 1) : "";
  const ticks = narrow ? [0, 400, 800] : [0, 200, 400, 600, 800];
  const xTicks = narrow ? [0, 6, 13] : [0, 4, 8, 11, 13];
  const desc =
    choice === "focus"
      ? "Cumulative users climb slowly to 400 by week 11, then jump to 700 by week 13 after marketing refocuses on pre-health orgs and peer referrals."
      : choice === "broad"
        ? "Cumulative users climb slowly to 400 by week 11; the dashed line extends the old pace and barely bends."
        : "Cumulative users climb slowly to 400 by week 11, the decision point.";

  return (
    <div ref={ref} className="chg-chart">
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-labelledby="chg-chart-title chg-chart-desc">
        <title id="chg-chart-title">Cumulative users by week since launch</title>
        <desc id="chg-chart-desc">{desc}</desc>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={m.l} x2={w - m.r} y1={y(t)} y2={y(t)} className="chg-grid" />
            <text x={m.l - 8} y={y(t) + 4} className="chg-axis" textAnchor="end">
              {t}
            </text>
          </g>
        ))}
        {xTicks.map((t) => (
          <text key={t} x={x(t)} y={h - 6} className="chg-axis" textAnchor={t === 0 ? "start" : t === LAST_WEEK ? "end" : "middle"}>
            {t === 0 ? "wk 0" : `wk ${t}`}
          </text>
        ))}
        {/* decision line */}
        <line x1={x(SHIFT_WEEK)} x2={x(SHIFT_WEEK)} y1={m.t - 8} y2={lineBottom} className="chg-shift" />
        <text x={x(SHIFT_WEEK) - 6} y={m.t - 12} className="chg-axis chg-shift-label" textAnchor="end">
          {narrow ? "refocus" : "marketing refocused"}
        </text>

        <path d={histPath} className="chg-line" />
        {tailPath ? (
          <motion.path
            key={choice}
            d={tailPath}
            className={choice === "focus" ? "chg-line chg-line-hot" : "chg-line chg-line-broad"}
            initial={reduced ? false : choice === "focus" ? { pathLength: 0 } : { opacity: 0 }}
            animate={choice === "focus" ? { pathLength: 1 } : { opacity: 1 }}
            transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
          />
        ) : null}

        {/* real milestones */}
        <circle cx={x(SHIFT_WEEK)} cy={y(400)} r={6} className="chg-real" />
        <text x={x(SHIFT_WEEK) - 10} y={y(400) - 12} className="chg-note" textAnchor="end">
          400 in 2.5 months
        </text>
        {choice === "focus" ? (
          <g>
            <circle cx={x(LAST_WEEK)} cy={y(700)} r={6} className="chg-real" />
            <text x={x(LAST_WEEK) - 4} y={y(700) - 14} className="chg-note chg-note-hot" textAnchor="end">
              +300 in 2 weeks
            </text>
          </g>
        ) : null}
        {choice === "broad" ? (
          <text x={x(LAST_WEEK)} y={y(series[LAST_WEEK]) - 12} className="chg-note chg-note-faint" textAnchor="end">
            old pace, extended
          </text>
        ) : null}
      </svg>
    </div>
  );
}

export function GrowthDemo() {
  const [choice, setChoice] = useState<Choice>("none");
  const series = seriesFor(choice);
  const bodyRef = useRef<HTMLDivElement>(null);
  const tick = useRef(0);
  // Autoplay: the broad push, then the refocus, then back to the decision.
  const { playing, resume } = useAutoplay(bodyRef, 2800, () => {
    setChoice((["broad", "focus", "none"] as const)[tick.current % 3]);
    tick.current += 1;
  });

  const reset = () => {
    setChoice("none");
    tick.current = 0;
    resume();
  };

  const verdict =
    choice === "none"
      ? "Two and a half months in, with 400 users. Where should the next two weeks of marketing go?"
      : choice === "broad"
        ? "At the old pace, two more weeks add a few dozen users."
        : "This is what we did. It added 300 users in two weeks.";

  return (
    <DemoTile
      span={12}
      bodyRef={bodyRef}
      title="Choose where the marketing goes"
      tag="Illustrative"
      onReset={reset}
      className="chg-demo"
      caption="The 400 and the 300 are real. The weekly shape and the dashed line are illustrative."
    >
      <Segmented<Choice>
        label="Marketing focus"
        options={[
          { value: "broad", label: "Keep it broad" },
          { value: "focus", label: "Student orgs and referrals" },
        ]}
        value={choice}
        onChange={setChoice}
      />
      <DemoReadouts items={[]} verdict={verdict} quiet={playing} />
      <GrowthChart series={series} choice={choice} />
    </DemoTile>
  );
}
