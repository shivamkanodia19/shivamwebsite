import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "framer-motion";
import "./board.css";

type Side = { label?: string; detail?: string; content: ReactNode };

type CompareSliderProps = {
  /** Shown on the left, revealed as the handle moves right. */
  before: Side;
  /** Shown on the right, under the before panel. */
  after: Side;
  /** Accessible name for the slider handle, e.g. "Compare the old and new console". */
  label: string;
  /** Starting position, 0 (all after) to 100 (all before). Default 50. */
  initial?: number;
  className?: string;
};

const clamp = (n: number) => Math.min(100, Math.max(0, n));
const NARROW = "(max-width: 600px)";

/* Phones: a split view cuts stacked content down the middle, so the slider becomes a two-way toggle. */
function useNarrow() {
  const [narrow, setNarrow] = useState(() => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(NARROW).matches);
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia(NARROW);
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return narrow;
}
const EASE = [0.2, 0.8, 0.2, 1] as const;
const INTERACTIVE = "button, a, input, select, textarea, label, summary, [role='slider'], [tabindex]:not([tabindex='-1'])";

/**
 * Drag-to-compare. Two panels share one frame; a vertical divider decides how much of the before panel shows.
 * Drag the handle or divider, tap empty space in a panel to jump there, or use the keyboard on the handle
 * (arrows step 5, Shift+arrows step 20, Home/End go to the ends). Jumps glide on a tween, never a spring.
 * Panels can hold any content; interactive content in the visible panel stays clickable.
 */
export function CompareSlider({ before, after, label, initial = 50, className }: CompareSliderProps) {
  const reduced = useReducedMotion() ?? false;
  const frameRef = useRef<HTMLDivElement>(null);
  const beforeRef = useRef<HTMLDivElement>(null);
  const afterRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; moved: boolean; onHandle: boolean } | null>(null);
  const pos = useMotionValue(clamp(initial));
  /* Where the divider is headed. Keyboard steps build on this, so quick repeated presses never drop a step mid-glide. */
  const targetRef = useRef(clamp(initial));
  const [value, setValue] = useState(Math.round(clamp(initial)));
  const [dragging, setDragging] = useState(false);
  const narrow = useNarrow();
  const beforeId = useId();
  const afterId = useId();

  const clip = useTransform(pos, (p) => `inset(0 ${100 - p}% 0 0)`);
  const left = useTransform(pos, (p) => `${p}%`);
  /* Keep the round handle fully inside the frame at the ends; the line itself still goes to the edge. */
  const handleShift = useTransform(pos, (p) => {
    const width = frameRef.current?.offsetWidth ?? 0;
    const at = (p / 100) * width;
    const inset = 26;
    if (width === 0) return 0;
    if (at < inset) return inset - at;
    if (at > width - inset) return width - inset - at;
    return 0;
  });
  useMotionValueEvent(pos, "change", (p) => setValue(Math.round(p)));

  /* A panel that is fully covered leaves the tab order and the accessibility tree's interactive set. */
  useEffect(() => {
    const toggle = (node: HTMLDivElement | null, hidden: boolean) => {
      if (!node) return;
      if (hidden) node.setAttribute("inert", "");
      else node.removeAttribute("inert");
    };
    toggle(beforeRef.current, value <= 0);
    toggle(afterRef.current, value >= 100);
  }, [value]);

  const glideTo = useCallback(
    (target: number) => {
      const next = clamp(target);
      targetRef.current = next;
      if (reduced) pos.set(next);
      else animate(pos, next, { type: "tween", duration: 0.32, ease: EASE });
    },
    [pos, reduced],
  );

  const pctFromClientX = (clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return pos.get();
    return clamp(((clientX - rect.left) / rect.width) * 100);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (narrow || event.button !== 0) return;
    const target = event.target as HTMLElement;
    const onHandle = Boolean(target.closest(".compare-divider"));
    if (!onHandle && target.closest(INTERACTIVE)) return;
    drag.current = { id: event.pointerId, x: event.clientX, moved: false, onHandle };
    if (onHandle) {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
      (frameRef.current?.querySelector(".compare-handle") as HTMLElement | null)?.focus({ preventScroll: true });
    }
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    if (!state || state.id !== event.pointerId) return;
    if (!state.onHandle) {
      if (Math.abs(event.clientX - state.x) > 6) state.moved = true;
      return;
    }
    state.moved = true;
    pos.stop();
    const next = pctFromClientX(event.clientX);
    targetRef.current = next;
    pos.set(next);
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    if (!state || state.id !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (!state.onHandle && !state.moved) glideTo(pctFromClientX(event.clientX));
  };

  const onPointerCancel = () => {
    drag.current = null;
    setDragging(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 20 : 5;
    const now = targetRef.current;
    let next: number | null = null;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = now - step;
    else if (event.key === "ArrowRight" || event.key === "ArrowUp") next = now + step;
    else if (event.key === "PageDown") next = now - 20;
    else if (event.key === "PageUp") next = now + 20;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = 100;
    if (next === null) return;
    event.preventDefault();
    glideTo(Math.round(next));
  };

  const showSide = (side: "before" | "after") => {
    const next = side === "before" ? 100 : 0;
    if (narrow) {
      pos.stop();
      targetRef.current = next;
      pos.set(next);
    } else glideTo(next);
  };
  const showingBefore = value >= 50;

  const beforeLabel = before.label ?? "Before";
  const afterLabel = after.label ?? "After";
  const valueText =
    value >= 100 ? `Showing only ${beforeLabel}` : value <= 0 ? `Showing only ${afterLabel}` : `${value}% ${beforeLabel}, ${100 - value}% ${afterLabel}`;

  return (
    <div className={["compare", dragging ? "is-dragging" : "", narrow ? "compare-narrow" : "", className].filter(Boolean).join(" ")}>
      <div className="compare-bar">
        <button
          type="button"
          className={`compare-side compare-side-before ${showingBefore ? "is-leading" : ""}`}
          onClick={() => showSide("before")}
          aria-label={`Show only ${beforeLabel}`}
          aria-pressed={narrow ? showingBefore : undefined}
          aria-controls={beforeId}
        >
          <span className="compare-tag">{beforeLabel}</span>
          {before.detail ? <span className="compare-detail">{before.detail}</span> : null}
        </button>
        <span className="compare-hint" aria-hidden="true">
          drag to compare
        </span>
        <button
          type="button"
          className={`compare-side compare-side-after ${!showingBefore ? "is-leading" : ""}`}
          onClick={() => showSide("after")}
          aria-label={`Show only ${afterLabel}`}
          aria-pressed={narrow ? !showingBefore : undefined}
          aria-controls={afterId}
        >
          {after.detail ? <span className="compare-detail">{after.detail}</span> : null}
          <span className="compare-tag">{afterLabel}</span>
        </button>
      </div>

      <div
        ref={frameRef}
        className="compare-frame"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      >
        <div ref={afterRef} id={afterId} className="compare-panel compare-panel-after" role="group" aria-label={afterLabel} hidden={narrow && showingBefore}>
          {after.content}
        </div>
        <motion.div
          ref={beforeRef}
          id={beforeId}
          className="compare-panel compare-panel-before"
          role="group"
          aria-label={beforeLabel}
          hidden={narrow && !showingBefore}
          style={narrow ? undefined : { clipPath: clip, WebkitClipPath: clip }}
        >
          {before.content}
        </motion.div>

        {narrow ? null : (
        <motion.div className="compare-divider" style={{ left }}>
          <span className="compare-line" aria-hidden="true" />
          <motion.div
            className="compare-handle"
            role="slider"
            tabIndex={0}
            aria-label={label}
            aria-orientation="horizontal"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={value}
            aria-valuetext={valueText}
            aria-controls={`${beforeId} ${afterId}`}
            onKeyDown={onKeyDown}
            style={{ x: handleShift }}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M9 6 3 12l6 6M15 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.div>
        </motion.div>
        )}
      </div>
    </div>
  );
}
