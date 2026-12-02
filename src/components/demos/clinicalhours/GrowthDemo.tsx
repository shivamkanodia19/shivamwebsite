import { useCallback, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { DemoReadouts, DemoTile, Segmented, Slider, useAutoplay, type Readout } from "@/components/board";
import { useMeasuredWidth } from "./useMeasuredWidth";
import { LAST_WEEK, SHIFT_WEEK, queries, seriesFor, type Choice, type QueryId } from "./growthData";
import "./clinicalhours-demos.css";
import "../demos-shared.css";

const Y_MAX = 800;

function GrowthChart({ series, choice, week }: { series: number[]; choice: Choice; week: number }) {
  const [ref, width] = useMeasuredWidth<HTMLDivElement>();
  const reduced = useReducedMotion() ?? false;
  const w = Math.max(width, 280);
  const narrow = w < 520;
  const h = narrow ? 260 : 300;
  const m = { l: 44, r: narrow ? 14 : 22, t: 26, b: 26 };
  const barBand = 54;
  const lineBottom = h - m.b - barBand - 26;
  const plotW = w - m.l - m.r;
  const x = (wk: number) => m.l + (wk / LAST_WEEK) * plotW;
  const y = (users: number) => m.t + (1 - users / Y_MAX) * (lineBottom - m.t);
  const barTop = lineBottom + 26;
  const barBottom = h - m.b;

  const path = (from: number, to: number) =>
    series
      .slice(from, to + 1)
      .map((v, i) => `${i === 0 ? "M" : "L"}${x(from + i).toFixed(1)},${y(v).toFixed(1)}`)
      .join(" ");

  const histPath = path(0, SHIFT_WEEK);
  const tailPath = series.length > SHIFT_WEEK + 1 ? path(SHIFT_WEEK, series.length - 1) : "";
  const adds = series.map((v, i) => (i === 0 ? 0 : v - series[i - 1]));
  const maxAdd = 180;
  const barW = Math.max(6, Math.min(18, plotW / (LAST_WEEK + 1) - 8));
  const ticks = narrow ? [0, 400, 800] : [0, 200, 400, 600, 800];
  const xTicks = narrow ? [0, 6, 13] : [0, 4, 8, 11, 13];
  const cursorV = series[Math.min(week, series.length - 1)];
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
        <line x1={m.l} x2={w - m.r} y1={barBottom} y2={barBottom} className="chg-grid" />
        {xTicks.map((t) => (
          <text key={t} x={x(t)} y={h - 6} className="chg-axis" textAnchor={t === 0 ? "start" : t === LAST_WEEK ? "end" : "middle"}>
            {t === 0 ? "wk 0" : `wk ${t}`}
          </text>
        ))}
        <text x={m.l} y={barTop + 4} className="chg-axis chg-axis-faint">
          added per week
        </text>

        {/* decision line */}
        <line x1={x(SHIFT_WEEK)} x2={x(SHIFT_WEEK)} y1={m.t - 8} y2={barBottom} className="chg-shift" />
        <text x={x(SHIFT_WEEK) - 6} y={m.t - 12} className="chg-axis chg-shift-label" textAnchor="end">
          {narrow ? "refocus" : "marketing refocused"}
        </text>

        {/* weekly adds */}
        {adds.map((a, i) =>
          i === 0 ? null : (
            <rect
              key={i}
              x={x(i) - barW / 2}
              width={barW}
              y={barBottom - (a / maxAdd) * (barBottom - barTop - 4)}
              height={(a / maxAdd) * (barBottom - barTop - 4)}
              rx={2}
              className={["chg-bar", i > SHIFT_WEEK && choice === "focus" ? "is-hot" : "", i === week ? "is-cursor" : ""].filter(Boolean).join(" ")}
            />
          ),
        )}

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

        {/* cursor */}
        <line x1={x(week)} x2={x(week)} y1={y(cursorV)} y2={lineBottom} className="chg-cursor" />
        <circle cx={x(week)} cy={y(cursorV)} r={5} className="chg-cursor-dot" />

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
      <ul className="chg-legend" aria-hidden="true">
        <li>
          <i className="chg-key chg-key-real" /> real milestone
        </li>
        <li>
          <i className="chg-key chg-key-line" /> shape illustrative
        </li>
        <li>
          <i className="chg-key chg-key-dash" /> old pace, extended
        </li>
      </ul>
    </div>
  );
}

export function GrowthDemo() {
  const [query, setQuery] = useState<QueryId>("signups");
  const [choice, setChoice] = useState<Choice>("none");
  const [week, setWeek] = useState<number>(SHIFT_WEEK);

  const series = seriesFor(choice);
  const maxWeek = series.length - 1;
  const wk = Math.min(week, maxWeek);
  const users = series[wk];
  const added = wk === 0 ? 0 : users - series[wk - 1];
  const afterShift = wk > SHIFT_WEEK;

  const choose = useCallback((next: Choice) => {
    setChoice(next);
    setWeek(LAST_WEEK);
  }, []);

  const bodyRef = useRef<HTMLDivElement>(null);
  const tick = useRef(0);
  // Autoplay: read each query, try the broad push, then the refocus, then start over.
  const script: (() => void)[] = [
    () => setQuery("referral"),
    () => setQuery("retention"),
    () => choose("broad"),
    () => choose("focus"),
    () => {
      setQuery("signups");
      setChoice("none");
      setWeek(SHIFT_WEEK);
    },
  ];
  const { playing, resume } = useAutoplay(bodyRef, 2800, () => {
    script[tick.current % script.length]();
    tick.current += 1;
  });

  const reset = () => {
    setQuery("signups");
    setChoice("none");
    setWeek(SHIFT_WEEK);
    tick.current = 0;
    resume();
  };

  const q = queries[query];
  const maxVal = Math.max(...q.rows.map((r) => r.value));

  const readouts: Readout[] = [
    { label: "Week", value: wk },
    { label: "Users", value: users.toLocaleString("en-US"), tone: afterShift && choice === "focus" ? "hot" : "default" },
    { label: "Added that week", value: `+${added}`, tone: afterShift && choice === "focus" ? "up" : "default" },
    { label: "Focus", value: afterShift ? (choice === "focus" ? "Orgs + referrals" : "Broad") : "Broad" },
  ];

  const verdict =
    choice === "none"
      ? "Week 11: 400 users in the first 2.5 months. Read the queries, then pick where the next two weeks of outreach go."
      : choice === "broad"
        ? "At the old pace, two more weeks add a few dozen users. The line barely bends."
        : "300 users in 2 weeks, after 400 in the first 2.5 months. This is the call we made.";

  return (
    <DemoTile
      span={12}
      bodyRef={bodyRef}
      title="Read the queries. Then make the call."
      onReset={reset}
      className="chg-demo"
      caption={
        <>
          Real: 400 users in the first 2.5 months, then +300 in the 2 weeks after the refocus. The weekly shape, query results and dashed line are synthetic.
          The 1,000+ total came later.
        </>
      }
    >
      <div className="chg-layout">
        <div className="chg-top">
          <section className="chg-panel" aria-labelledby="chg-q-title">
            <p id="chg-q-title" className="chg-step">
              <span>1</span> Query the data
            </p>
            <Segmented<QueryId>
              label="Query"
              options={(Object.keys(queries) as QueryId[]).map((id) => ({ value: id, label: queries[id].label }))}
              value={query}
              onChange={setQuery}
            />
            <p className="chg-sql">
              <code>{q.sql}</code>
            </p>
            <table className="chg-table">
              <caption className="sr-only">
                {q.label} by source, {q.unit}. Synthetic.
              </caption>
              <tbody>
                {q.rows.map((row) => (
                  <tr key={row.source} className={row.picked ? "is-picked" : undefined}>
                    <th scope="row">{row.source}</th>
                    <td>
                      <span className="chg-row-bar" aria-hidden="true">
                        <i style={{ width: `${(row.value / maxVal) * 100}%` }} />
                      </span>
                    </td>
                    <td className="chg-row-val">{row.value}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="chg-unit">{q.unit}</p>
          </section>

          <section className="chg-panel chg-call" aria-labelledby="chg-call-title">
            <p id="chg-call-title" className="chg-step">
              <span>2</span> Make the call
            </p>
            <p className="chg-call-q">Where do the next two weeks of outreach go?</p>
            <Segmented<Choice>
              label="Outreach focus for weeks 12 and 13"
              options={[
                { value: "broad", label: "Keep it broad" },
                { value: "focus", label: "Pre-health orgs + referrals" },
              ]}
              value={choice}
              onChange={choose}
            />
            <p className="chg-call-note">
              {choice === "none"
                ? "Social posts bring the most signups. Check who refers friends and who stays before you pick."
                : choice === "focus"
                  ? "Fewer signups, but these students bring friends and stick around."
                  : "Volume stays spread across channels, including the ones that don't refer or retain."}
            </p>
          </section>
        </div>

        <div className="chg-results">
          <div className="demo-panel chg-stage">
            <GrowthChart series={series} choice={choice} week={wk} />
            {/* The scrubber spans the same weeks as the chart axis (0 to LAST_WEEK); weeks past the data stay locked until a focus is picked. */}
            <Slider
              label="Scrub the week"
              min={0}
              max={LAST_WEEK}
              value={wk}
              onChange={(v) => setWeek(Math.min(v, maxWeek))}
              format={(v) => `Week ${v} of ${LAST_WEEK}`}
            />
            {maxWeek < LAST_WEEK ? (
              <p className="chg-scrub-note">
                Weeks {maxWeek + 1} and {LAST_WEEK} fill in once you pick where outreach goes.
              </p>
            ) : null}
          </div>

          <DemoReadouts items={readouts} verdict={verdict} quiet={playing} />
        </div>
      </div>
    </DemoTile>
  );
}
