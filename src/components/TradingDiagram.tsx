/**
 * Small agent -> risk engine -> order / no-trade flow for the Projects page.
 * HTML instead of a scaled SVG so the labels stay at 12px or larger in a narrow card.
 */
export function TradingDiagram() {
  return (
    <div
      className="build-diagram"
      role="img"
      aria-label="An agent proposes a trade, a risk engine decides, and it becomes an order or a no-trade"
    >
      <div className="bd-row" aria-hidden="true">
        <span className="bd-node">AGENT</span>
        <span className="bd-arrow">→</span>
        <span className="bd-node bd-gate">RISK ENGINE</span>
      </div>
      <div className="bd-split" aria-hidden="true">
        <span className="bd-branch">
          <span className="bd-tag">PASS ↓</span>
          <span className="bd-node">ORDER</span>
        </span>
        <span className="bd-branch bd-faint">
          <span className="bd-tag">BLOCK ↓</span>
          <span className="bd-node">NO-TRADE</span>
        </span>
      </div>
    </div>
  );
}
