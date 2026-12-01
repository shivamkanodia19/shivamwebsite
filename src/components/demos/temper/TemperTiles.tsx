import { TrackedLink } from "@/analytics/TrackedLink";
import { Tile } from "@/components/board";
import { TEMPER_DASHBOARD_URL, temperFailureModes } from "@/data/cases/temper";

/** Chapter 01: the anatomy of one trade record. Field names only, no prices. */
export function TradeAnatomy() {
  const rows = [
    { k: "Signal", v: "How far the score cleared its threshold, which sets the size" },
    { k: "Contract", v: "The option contract the entries role picked" },
    { k: "Entry", v: "A limit order that walks from the mid, and the fill it got" },
    { k: "Exit plan", v: null, chips: ["stop", "target", "trailing stop", "max hold"] },
    { k: "Exit", v: "Which rule fired, saved as the exit reason" },
    { k: "P&L", v: "On the paper account, never real money" },
  ];
  return (
    <Tile span={{ lg: 7, md: 6 }} className="tp-anatomy">
      <div className="tp-tile-head">
        <p className="kicker kicker-accent">Every trade shows</p>
        <span className="badge badge-synth">ILLUSTRATIVE</span>
      </div>
      <h3 className="tp-tile-title">One trade, start to finish.</h3>
      <ol className="tp-anatomy-list">
        {rows.map((row) => (
          <li key={row.k}>
            <span className="tp-anatomy-k">{row.k}</span>
            {row.chips ? (
              <span className="tp-anatomy-v">
                <span className="tp-chips">
                  {row.chips.map((c) => <span key={c} className="tp-chip">{c}</span>)}
                </span>
                <span className="tp-anatomy-note">set when the position opens</span>
              </span>
            ) : (
              <span className="tp-anatomy-v">{row.v}</span>
            )}
          </li>
        ))}
      </ol>
    </Tile>
  );
}

/** Chapter 01: the signals that did not become orders, with the real reasons. */
export function SkippedSignals() {
  const rows = [
    { why: "Score under the threshold", then: "No order. The size would be zero." },
    { why: "Price ran away before the fill", then: "Entry cancelled. Nothing chased." },
    { why: "Entry sat unfilled too long", then: "Entry cancelled at the time limit." },
  ];
  return (
    <Tile span={{ lg: 5, md: 6 }} tone="paper" className="tp-skipped">
      <p className="kicker kicker-accent">And every non-trade</p>
      <h3 className="tp-tile-title">Why a signal did not become an order.</h3>
      <ul>
        {rows.map((r) => (
          <li key={r.why}>
            <strong>{r.why}</strong>
            <span>{r.then}</span>
          </li>
        ))}
      </ul>
      <p className="tp-tile-foot">Each one is logged with its reason, so a quiet day is explainable instead of mysterious.</p>
    </Tile>
  );
}

/** Chapter 02: failure modes and the guardrail that answers each. */
export function FailureModes() {
  return (
    <Tile span={{ lg: 4, md: 6 }} tone="paper" className="tp-failures">
      <p className="kicker kicker-accent">Failure modes it is built for</p>
      <ul>
        {temperFailureModes.map((f) => (
          <li key={f.risk}>
            <strong>{f.risk}</strong>
            <span>{f.guard}</span>
          </li>
        ))}
      </ul>
      <p className="tp-tile-foot">Each failure mode has a named guardrail.</p>
    </Tile>
  );
}

/** Chapter 04: the live production dashboard, sandboxed, with a fallback link. */
export function DashboardEmbed() {
  return (
    <Tile span={{ lg: 8, md: 6 }} flush className="tp-embed">
      <div className="tp-embed-bar">
        <span className="tp-embed-dots" aria-hidden="true"><i /><i /><i /></span>
        <span className="tp-embed-url">alphaforge-rho.vercel.app</span>
        <span className="tp-embed-live"><i aria-hidden="true" />Paper · live embed</span>
      </div>
      <div className="tp-embed-stage">
        <div className="tp-embed-placeholder" aria-hidden="true">
          <strong>Loading the live dashboard</strong>
          <span>If it stays empty, use the link below to open it in its own tab.</span>
        </div>
        <iframe
          className="tp-embed-frame"
          src={TEMPER_DASHBOARD_URL}
          title="Temper live paper-trading dashboard"
          loading="lazy"
          referrerPolicy="no-referrer"
          sandbox="allow-scripts allow-same-origin allow-popups"
        />
      </div>
      <div className="tp-embed-foot">
        <p>If the embed does not load, open the dashboard in its own tab.</p>
        <TrackedLink
          className="tp-embed-link"
          href={TEMPER_DASHBOARD_URL}
          target="_blank"
          rel="noopener noreferrer"
          tracking={{ eventName: "element_clicked", properties: { element_id: "temper-bots", label: "Temper", section_id: "options-bots", destination_type: "external" } }}
        >
          Open the full dashboard <span aria-hidden="true">↗</span>
        </TrackedLink>
      </div>
    </Tile>
  );
}

/** Chapter 04: what the dashboard shows, plus the side lab. */
export function DashboardNotes() {
  return (
    <Tile span={{ lg: 4, md: 6 }} tone="paper" className="tp-dash-notes">
      <p className="kicker kicker-accent">What you are looking at</p>
      <ul>
        <li>Positions and fills on the Alpaca paper account</li>
        <li>Each position&apos;s exit plan, and the reason it closed</li>
        <li>The signals that did not become orders, with their reasons</li>
      </ul>
      <div className="tp-side-lab">
        <p className="kicker">Side lab</p>
        <p>
          A Kalshi edge engine runs every minute on <strong>simulated positions only</strong>, replaying NBA game signals. It is public on the dashboard&apos;s markets page.
        </p>
      </div>
    </Tile>
  );
}
