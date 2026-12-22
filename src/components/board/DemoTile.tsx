import { useId, type CSSProperties, type ReactNode, type Ref } from "react";
import { sentence } from "./sentence";
import { tileProps, type TileSpan } from "./tileProps";
import "./board.css";

type DemoTileProps = {
  /** mono kicker, e.g. "LIVE DEMO · 01 · PRICE ELASTICITY" */
  kicker?: string;
  /** claim-style title, e.g. "Move the price. Watch units and revenue disagree." */
  title: ReactNode;
  /** one sentence under the title */
  description?: ReactNode;
  /** badge text. Default "SYNTHETIC DATA". Never remove it on a demo. */
  tag?: string;
  /** when given, renders a Reset button in the header */
  onReset?: () => void;
  resetLabel?: string;
  /** extra header controls (e.g. a play/pause button), rendered left of Reset */
  headerSlot?: ReactNode;
  /** "What this shows: ..." line under the stage */
  caption?: ReactNode;
  span?: TileSpan;
  rows?: number;
  id?: string;
  className?: string;
  /** ref on the stage, e.g. for useAutoplay */
  bodyRef?: Ref<HTMLDivElement>;
  children: ReactNode;
};

/**
 * Dark "try it" tile. Header = kicker + title + SYNTHETIC DATA tag + Reset slot.
 * Put controls, the stage, and <DemoReadouts> inside as children.
 */
export function DemoTile({ kicker, title, description, tag = "Synthetic data", onReset, resetLabel = "Reset", headerSlot, caption, span = 8, rows, id, className, bodyRef, children }: DemoTileProps) {
  const titleId = useId();
  const t = tileProps({ span, rows, tone: "dark", className: ["demo-tile", className].filter(Boolean).join(" ") });
  return (
    <section {...t} id={id} aria-labelledby={titleId}>
      <header className="demo-head">
        <div className="demo-head-copy">
          <h3 id={titleId} className="demo-title">{title}</h3>
          {description ? <p className="demo-desc">{description}</p> : null}
        </div>
        <div className="demo-head-actions">
          <span className="badge badge-synth">{sentence(tag)}</span>
          {headerSlot}
          {onReset ? (
            <button type="button" className="demo-reset" onClick={onReset}>
              {resetLabel}
            </button>
          ) : null}
        </div>
      </header>
      <div ref={bodyRef} className="demo-body">{children}</div>
      {caption ? <p className="demo-caption">{caption}</p> : null}
    </section>
  );
}

export type Readout = {
  label: string;
  value: ReactNode;
  /** colors the value: "up" green, "down" coral, "hot" accent-hot */
  tone?: "default" | "up" | "down" | "hot";
};

/** 3 or 4 readout cells + a one-line verdict, inside aria-live="polite". */
export function DemoReadouts({ items, verdict, className, quiet = false }: { items: Readout[]; verdict?: ReactNode; className?: string; quiet?: boolean }) {
  return (
    <div className={["demo-readouts", className].filter(Boolean).join(" ")} aria-live={quiet ? "off" : "polite"}>
      {items.length ? <dl style={{ gridTemplateColumns: `repeat(${Math.min(items.length, 4)}, minmax(0, 1fr))` }}>
        {items.map((item) => (
          <div key={item.label} className={`readout readout-${item.tone ?? "default"}`}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl> : null}
      {verdict ? <p className="demo-verdict">{verdict}</p> : null}
    </div>
  );
}

type SegmentedProps<T extends string> = {
  label: string;
  options: { value: T; label: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  /** set true on light tiles */
  light?: boolean;
};

/** Pill segmented control. Each option is a <button aria-pressed>, so it is keyboard-operable. */
export function Segmented<T extends string>({ label, options, value, onChange, light }: SegmentedProps<T>) {
  return (
    <div className={["segmented", light ? "segmented-light" : ""].filter(Boolean).join(" ")} role="group" aria-label={label}>
      {options.map((option) => (
        <button key={option.value} type="button" aria-pressed={option.value === value} onClick={() => onChange(option.value)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

type SliderProps = {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  /** formats the visible value and aria-valuetext */
  format?: (value: number) => string;
  light?: boolean;
};

/** Full-width labelled range input with a large thumb (24px; 44px touch target). */
export function Slider({ label, min, max, step = 1, value, onChange, format = String, light }: SliderProps) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className={["slider", light ? "slider-light" : ""].filter(Boolean).join(" ")}>
      <div className="slider-top">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{format(value)}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={format(value)}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{ "--pct": `${pct}%` } as CSSProperties}
      />
    </div>
  );
}
