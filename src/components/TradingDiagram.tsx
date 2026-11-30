export function TradingDiagram() {
  return (
    <svg
      className="build-diagram"
      viewBox="0 0 440 240"
      role="img"
      aria-label="An agent proposes a trade, a risk engine decides, and it becomes an order or a no-trade"
    >
      <defs>
        <marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path className="marker-edge" d="M0 0 L7 4 L0 8 z" fill="var(--muted)" />
        </marker>
        <marker id="ahp" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path className="marker-pass" d="M0 0 L7 4 L0 8 z" fill="var(--ink)" />
        </marker>
        <marker id="ahb" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path className="marker-block" d="M0 0 L7 4 L0 8 z" fill="var(--faint)" />
        </marker>
      </defs>
      <path className="edge" d="M110 120 H154" markerEnd="url(#ah)" />
      <path className="edge edge-pass" d="M288 112 C312 98 320 78 330 70" markerEnd="url(#ahp)" />
      <path className="edge edge-block" d="M288 128 C312 142 320 162 330 170" markerEnd="url(#ahb)" />
      <text className="edge-tag t-pass" x="305" y="88">PASS</text>
      <text className="edge-tag t-faint" x="303" y="158">BLOCK</text>
      <rect className="node" x="10" y="98" width="100" height="44" rx="9" />
      <text x="60" y="124">AGENT</text>
      <rect className="node node-gate" x="158" y="88" width="130" height="64" rx="9" />
      <text x="223" y="124">RISK ENGINE</text>
      <rect className="node" x="332" y="46" width="98" height="42" rx="9" />
      <text x="381" y="72">ORDER</text>
      <rect className="node node-faint" x="332" y="152" width="98" height="42" rx="9" />
      <text className="t-faint" x="381" y="178">NO-TRADE</text>
    </svg>
  );
}
