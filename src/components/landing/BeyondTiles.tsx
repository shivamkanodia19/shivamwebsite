import { useRef, useState } from "react";
import { TrackedLink } from "@/analytics/TrackedLink";
import { tileProps } from "@/components/board/tileProps";
import { useInViewLoop, useLoopTimer } from "@/components/board/useInViewLoop";
import { AvfTile, VeloTile } from "@/components/landing/AvfVelo";
import "@/components/board/board.css";
import "./beyond.css";

const engineLog = [
  ["orders", "fill synced"],
  ["entries", "signal skipped, reason logged"],
  ["exits", "trailing stop checked"],
  ["orders", "reprice step 1 of 6"],
  ["ledger", "positions reconciled"],
  ["entries", "contract selected"],
  ["exits", "max-hold exit planned"],
  ["ledger", "snapshot written"],
] as const;

const lanes = [
  { role: "orders", cadence: "30s", period: 2.2 },
  { role: "exits", cadence: "60s", period: 4.4 },
  { role: "entries", cadence: "60s", period: 4.4 },
  { role: "ledger", cadence: "60s", period: 4.4 },
] as const;

function TemperTile() {
  const ref = useRef<HTMLDivElement>(null);
  const { active, reduced } = useInViewLoop(ref);
  const [head, setHead] = useState(0);
  useLoopTimer(active, 1400, () => setHead((value) => (value + 1) % engineLog.length));
  const rows = Array.from({ length: 4 }, (_, i) => engineLog[(head + engineLog.length - i) % engineLog.length]);
  return (
    <TrackedLink href="https://alphaforge-rho.vercel.app" target="_blank" rel="noopener noreferrer" tracking={{ eventName: "element_clicked", properties: { element_id: "temper-bots", label: "Temper", section_id: "selected", destination_type: "external" } }} {...tileProps({ span: { lg: 7, md: 6 }, lift: true, className: `temper-tile ${active ? "is-active" : ""}` })}>
      <p className="kicker temper-kicker"><i className="kicker-dot" aria-hidden="true" />Live · paper trading only</p>
      <h3 className="beyond-title">Temper</h3>
      <p className="temper-copy">
        My options strategy lab. It runs live on an Alpaca paper account and shows every trade, plus why a signal didn't become an order.
      </p>
      <div ref={ref} className="temper-log" aria-hidden="true">
        <p className="kicker">Engine log · illustrative, event types only</p>
        <ul>
          {(reduced ? engineLog.slice(0, 4) : rows).map(([role, event], i) => (
            <li key={`${head}-${i}`}>
              <b>{role}</b>
              <span>{event}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="temper-lanes" aria-hidden="true">
        {lanes.map((lane, index) => (
          <div key={lane.role} className="temper-lane">
            <span>{lane.role}</span>
            <div className="temper-track">
              <i style={{ animationDuration: `${lane.period}s`, animationDelay: `${-index * 0.9}s` }} />
              {lane.role === "orders" ? <i style={{ animationDuration: `${lane.period}s`, animationDelay: `${-lane.period / 2}s` }} /> : null}
            </div>
            <b>{lane.cadence}</b>
          </div>
        ))}
      </div>
      <p className="temper-foot">
        <span>Four jobs on their own timers. Each piece of data has one owner.</span>
        <span className="beyond-open">See it live <span aria-hidden="true">↗</span></span>
      </p>
    </TrackedLink>
  );
}

function ResearchTile() {
  return (
    <TrackedLink
      href="/img/research-poster.jpg"
      target="_blank"
      rel="noopener noreferrer"
      {...tileProps({ span: { lg: 5, md: 6 }, lift: true, className: "research-tile" })}
      tracking={{ eventName: "element_clicked", properties: { element_id: "research-poster", label: "Research poster", section_id: "selected", destination_type: "project" } }}
    >
      <div className="research-copy">
        <p className="kicker">Research · Texas A&amp;M</p>
        <h3 className="beyond-title beyond-title-sm">Cattle futures forecasting</h3>
        <p>
          A cattle-economics tool with 65 inputs, plus forecasts for CME cattle futures. SARIMA is a model that learns seasonal price patterns. An ensemble blends it with other models. I presented it at Student Research Week.
        </p>
        <span className="beyond-open">View the poster <span aria-hidden="true">↗</span></span>
      </div>
      <div className="research-poster">
        <img src="/img/research-poster.jpg" alt="Cattle futures forecasting research poster" width="483" height="378" loading="lazy" />
      </div>
    </TrackedLink>
  );
}

/** The four larger pieces outside the internships: venture fund, hackathon build, trading lab, research. */
export function BeyondBoard() {
  return (
    <div className="board">
      <AvfTile />
      <VeloTile />
      <TemperTile />
      <ResearchTile />
    </div>
  );
}
