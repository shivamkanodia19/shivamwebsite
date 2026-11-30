import { Link } from "react-router-dom";
import { TrackedLink } from "@/analytics/TrackedLink";
import { PageShell } from "@/components/PageShell";
import { TradingDiagram } from "@/components/TradingDiagram";

const DASHBOARD_URL = "https://alphaforge-rho.vercel.app";

export function TemperPage() {
  return (
    <PageShell
      meta="Personal build · Live · Paper trading only"
      title="Temper, options bots trading live."
      lede="Three autonomous agents trade options on live market data from a shared paper account. The dashboard below is the live system."
      backTo="/#selected"
      backLabel="All work"
    >
      <dl className="case-ledger case-ledger-top" aria-label="At a glance">
        <div><dt>Agents</dt><dd>3 autonomous options traders</dd></div>
        <div><dt>Market data</dt><dd>Live</dd></div>
        <div><dt>Capital</dt><dd>Shared paper account, no real money</dd></div>
        <div><dt>Dashboard</dt><dd>Public, embedded below</dd></div>
      </dl>

      <section id="options-bots" className="case-block" aria-labelledby="temper-live-title">
        <div className="case-block-head">
          <p className="eyebrow">Live dashboard</p>
          <h2 id="temper-live-title">Watch the bots trade</h2>
        </div>
        <div className="bots-frame">
          <div className="bots-chrome">
            <div className="bots-dots" aria-hidden="true"><span /><span /><span /></div>
            <span className="bots-url">alphaforge-rho.vercel.app · paper trading</span>
            <span className="bots-live"><i aria-hidden="true" />Paper · live embed</span>
          </div>
          <iframe
            className="bots-iframe"
            src={DASHBOARD_URL}
            title="Temper paper-trading options bot portfolios"
            loading="lazy"
            referrerPolicy="no-referrer"
            sandbox="allow-scripts allow-same-origin allow-popups"
          />
        </div>
        <p className="bots-fallback">If the embed doesn't load, open the full dashboard.</p>
        <TrackedLink
          className="bots-link"
          href={DASHBOARD_URL}
          target="_blank"
          rel="noopener noreferrer"
          tracking={{ eventName: "element_clicked", properties: { element_id: "temper-bots", label: "Temper", section_id: "options-bots", destination_type: "external" } }}
        >
          Open the full dashboard <b aria-hidden="true">↗</b>
        </TrackedLink>
      </section>

      <section className="case-block" aria-labelledby="temper-rails-title">
        <div className="case-block-head">
          <p className="eyebrow">Related build</p>
          <h2 id="temper-rails-title">Agents propose, rails decide</h2>
        </div>
        <div className="temper-related">
          <div className="temper-diagram"><TradingDiagram /></div>
          <div>
            <p>My separate stock and options trader puts a deterministic risk engine between the agents and the market. Agents suggest trades; the risk engine has the final say on every order.</p>
            <p className="temper-receipts">294 unit tests · 0 live orders without manual confirmation</p>
            <Link className="case-back" to="/projects">See all projects →</Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
