/*
 * FIG. 02: confidence sizing, c = clamp((score - threshold) / (maxScore - threshold)).
 * The formula is the live engine's; the axes are unscaled (illustrative).
 */
export function SizingRamp() {
  const x0 = 44;
  const x1 = 324;
  const yTop = 26;
  const yBase = 170;
  const th = 150;
  const mx = 268;
  return (
    <div className="tp-ramp">
      <svg viewBox="0 0 340 214" role="img" aria-labelledby="tp-ramp-title tp-ramp-desc">
        <title id="tp-ramp-title">Confidence sizing</title>
        <desc id="tp-ramp-desc">
          Position size against signal score. Below the threshold the size is zero and no order is placed; the skipped signal is logged with its reason. Between the threshold and the maximum score, size rises in a straight line. At the maximum score and above, size is capped at a full position.
        </desc>
        <rect x={x0} y={yTop} width={th - x0} height={yBase - yTop} className="tp-ramp-skip" />
        <text x={(x0 + th) / 2} y={yTop + 52} textAnchor="middle" className="tp-ramp-skip-text">no order</text>
        <text x={(x0 + th) / 2} y={yTop + 70} textAnchor="middle" className="tp-ramp-skip-sub">logged</text>
        <line x1={x0} y1={yBase} x2={x1} y2={yBase} className="tp-ramp-axis" />
        <line x1={x0} y1={yTop} x2={x0} y2={yBase} className="tp-ramp-axis" />
        <line x1={x0} y1={yTop + 6} x2={x1} y2={yTop + 6} className="tp-ramp-cap" />
        <path d={`M${x0} ${yBase} L${th} ${yBase} L${mx} ${yTop + 6} L${x1} ${yTop + 6}`} className="tp-ramp-line" />
        <circle cx={th} cy={yBase} r="5" className="tp-ramp-dot" />
        <circle cx={mx} cy={yTop + 6} r="5" className="tp-ramp-dot" />
        <text x={th} y={yBase + 22} textAnchor="middle" className="tp-ramp-label">threshold</text>
        <text x={mx} y={yBase + 22} textAnchor="middle" className="tp-ramp-label">max score</text>
        <text x={x1} y={yBase + 40} textAnchor="end" className="tp-ramp-axis-text">signal score</text>
        <text x={x0 + 8} y={yTop - 8} className="tp-ramp-axis-text">size</text>
        <text x={x1} y={yTop - 8} textAnchor="end" className="tp-ramp-axis-text">full</text>
      </svg>
      <p className="tp-formula">
        <code>c = clamp((score - threshold) / (maxScore - threshold))</code>
      </p>
    </div>
  );
}
