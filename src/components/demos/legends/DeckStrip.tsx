import "./legendsDemos.css";

/** Wireframe slide thumbnails (not real slides). Signals deck structure without leaking content. */
const slides = [
  { label: "Agenda", kind: "agenda" },
  { label: "01 New concepts", kind: "qmr" },
  { label: "02 Fan-friendly pricing", kind: "qmr" },
  { label: "03 Menu boards", kind: "qmr" },
  { label: "Next steps", kind: "next" },
] as const;

function Wire({ kind }: { kind: (typeof slides)[number]["kind"] }) {
  if (kind === "agenda") {
    return (
      <svg viewBox="0 0 160 90" aria-hidden="true">
        <rect x="10" y="10" width="60" height="8" rx="2" className="w-ink" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <circle cx="16" cy={34 + i * 14} r="3" className="w-hot" />
            <rect x="24" y={31 + i * 14} width={80 - i * 10} height="6" rx="2" className="w-line" />
          </g>
        ))}
      </svg>
    );
  }
  if (kind === "next") {
    return (
      <svg viewBox="0 0 160 90" aria-hidden="true">
        <rect x="10" y="10" width="54" height="8" rx="2" className="w-ink" />
        <path d="M 14 62 L 50 48 L 86 40 L 140 26" className="w-stroke" />
        {[14, 50, 86, 140].map((x, i) => (
          <circle key={x} cx={x} cy={[62, 48, 40, 26][i]} r="4" className={i === 3 ? "w-hot" : "w-ink"} />
        ))}
        <rect x="10" y="74" width="90" height="5" rx="2" className="w-line" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 160 90" aria-hidden="true">
      <rect x="10" y="10" width="70" height="8" rx="2" className="w-ink" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={10 + i * 48} y="28" width="44" height="52" rx="4" className={i === 2 ? "w-tint" : "w-box"} />
          <rect x={16 + i * 48} y="34" width="22" height="4" rx="1" className={i === 2 ? "w-hot" : "w-ink"} />
          <rect x={16 + i * 48} y="44" width="32" height="4" rx="1" className="w-line" />
          <rect x={16 + i * 48} y="52" width="26" height="4" rx="1" className="w-line" />
          <rect x={16 + i * 48} y="60" width="30" height="4" rx="1" className="w-line" />
        </g>
      ))}
    </svg>
  );
}

export function DeckStrip() {
  return (
    <div
      className="lgd-deck"
      role="img"
      aria-label="Five wireframe slides: an agenda, then one question, method and recommendation slide for each of the three projects, then next steps. Wireframes, not the real slides."
    >
      {slides.map((slide) => (
        <div key={slide.label} className="lgd-slide">
          <div className="lgd-slide-frame">
            <Wire kind={slide.kind} />
          </div>
          <span className="lgd-slide-label">{slide.label}</span>
          {slide.kind === "qmr" ? <span className="lgd-slide-sub">question · method · recommendation</span> : null}
        </div>
      ))}
    </div>
  );
}
