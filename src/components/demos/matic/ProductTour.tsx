import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { easeInOut, interpolate, motion, useMotionValue } from "framer-motion";
import { useInViewLoop } from "@/components/board/useInViewLoop";
import "./product-tour.css";

// SYNTHETIC: invented patients, results and draft text. Illustrative only, not real data.
// Never use the en dash or em dash characters in this file's strings.

/** One loop, in seconds. Every fade below is a CSS clamp() window on --t (see product-tour.css). */
const LOOP = 14;
/** The frame shown for reduced motion: everything done, before the loop fades out. */
const FINAL = 12.4;

type Row = {
  id: string;
  kind: "Lab" | "Refill";
  title: string;
  /** appears in the queue (beat 1) */
  appear: number;
  /** the safety gate resolves it (beat 2) */
  gate: number;
  /** ticks green (beat 3); omitted for the escalated row */
  approve?: number;
  escalate?: boolean;
};

type Group = { patient: string; initials: string; appear: number; rows: Row[] };

const CLICK_ROW = 7.0;
const CLICK_APPROVE = 8.4;
const CLICK_BULK = 9.6;
const STAMP = 11.0;
/** the gate has finished: the bar switches to the summary, bulk approve wakes up */
const SWEPT = 5.6;
/** the whole frame fades out before the loop restarts */
const FADE_OUT = 13.3;

/** Timings handed to CSS, so the clamp() windows and the cursor share one source. */
const TIMING_VARS = {
  "--c-row": CLICK_ROW,
  "--c-approve": CLICK_APPROVE,
  "--c-bulk": CLICK_BULK,
  "--stamp": STAMP,
  "--swept": SWEPT,
  "--fade-out": FADE_OUT,
};

const GROUPS: Group[] = [
  {
    patient: "Patient A",
    initials: "PA",
    appear: 0.5,
    rows: [
      { id: "a1", kind: "Lab", title: "Lipid panel", appear: 0.8, gate: 4.2, approve: CLICK_APPROVE + 0.1 },
      { id: "a2", kind: "Lab", title: "A1c", appear: 1.3, gate: 4.5, approve: CLICK_BULK + 0.2 },
    ],
  },
  {
    patient: "Patient B",
    initials: "PB",
    appear: 1.8,
    rows: [
      { id: "b1", kind: "Lab", title: "Potassium", appear: 2.1, gate: 4.8, escalate: true },
      { id: "b2", kind: "Lab", title: "CBC", appear: 2.6, gate: 5.1, approve: CLICK_BULK + 0.45 },
    ],
  },
  {
    patient: "Patient C",
    initials: "PC",
    appear: 3.1,
    rows: [{ id: "c1", kind: "Refill", title: "Lisinopril 10 mg", appear: 3.4, gate: 5.4, approve: CLICK_BULK + 0.7 }],
  },
];

const BEATS = [
  { n: "1", label: "The sweep fills the queue", from: 0, to: 4.1 },
  { n: "2", label: "The safety gate holds a critical lab", from: 4.1, to: 6.6 },
  { n: "3", label: "The physician approves every reply", from: 6.6, to: LOOP },
];

type Point = { x: number; y: number };
type Targets = { rest: Point; row: Point; approve: Point; bulk: Point };

const vars = (v: Record<string, number | string>) => v as CSSProperties;

function centerOf(el: HTMLElement | null, base: DOMRect, dx = 0.5, dy = 0.55): Point {
  if (!el) return { x: base.width * 0.8, y: base.height * 0.8 };
  const r = el.getBoundingClientRect();
  return { x: r.left - base.left + r.width * dx, y: r.top - base.top + r.height * dy };
}

function Arrow() {
  return (
    <svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true" focusable="false">
      <path d="M1.5 1.5v16.2l4.1-3.9 2.7 6.2 3-1.3-2.7-6.1h5.8z" fill="var(--ink)" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Self-playing tour of the patient-by-patient console, in three beats.
 * One requestAnimationFrame clock writes --t on the root; CSS windows do the fades, and the
 * cursor reads the same clock through framer-motion keyframe interpolation.
 */
export function ProductTour() {
  const rootRef = useRef<HTMLDivElement>(null);
  const winRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const approveRef = useRef<HTMLSpanElement>(null);
  const bulkRef = useRef<HTMLSpanElement>(null);

  const { active, reduced } = useInViewLoop(rootRef, { amount: 0.3 });
  const [paused, setPaused] = useState(false);
  const [targets, setTargets] = useState<Targets | null>(null);

  const tRef = useRef(reduced ? FINAL : 0);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);
  const opacity = useMotionValue(0);

  const cursorFns = useRef<((t: number) => void) | null>(null);

  // Cursor keyframes, rebuilt whenever the layout (and so the target positions) changes.
  useEffect(() => {
    if (!targets) return;
    const { rest, row, approve, bulk } = targets;
    const times = [0, 5.8, 6.9, 7.3, 8.25, 8.65, 9.45, 9.9, 11.0, LOOP];
    const path = [rest, rest, row, row, approve, approve, bulk, bulk, rest, rest];
    const ease = Array(times.length - 1).fill(easeInOut);
    const fx = interpolate(times, path.map((p) => p.x), { ease });
    const fy = interpolate(times, path.map((p) => p.y), { ease });
    const dips = [CLICK_ROW, CLICK_APPROVE, CLICK_BULK];
    const fs = interpolate(
      dips.flatMap((c) => [c - 0.1, c, c + 0.14]),
      dips.flatMap(() => [1, 0.92, 1]),
    );
    const fo = interpolate([5.5, 5.9, 10.7, 11.2], [0, 1, 1, 0]);
    cursorFns.current = (t: number) => {
      x.set(fx(t));
      y.set(fy(t));
      scale.set(fs(t));
      opacity.set(fo(t));
    };
    cursorFns.current(tRef.current);
  }, [targets, x, y, scale, opacity]);

  const apply = useCallback((t: number) => {
    tRef.current = t;
    rootRef.current?.style.setProperty("--t", t.toFixed(3));
    cursorFns.current?.(t);
  }, []);

  // Measure click targets relative to the window frame.
  useLayoutEffect(() => {
    const win = winRef.current;
    if (!win) return;
    const measure = () => {
      const base = win.getBoundingClientRect();
      setTargets({
        rest: { x: base.width - 34, y: base.height - 30 },
        row: centerOf(rowRef.current, base, 0.42, 0.6),
        approve: centerOf(approveRef.current, base),
        bulk: centerOf(bulkRef.current, base),
      });
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(win);
    return () => ro.disconnect();
  }, []);

  // Reduced motion: the complete final frame, no cursor.
  useEffect(() => {
    if (reduced) apply(FINAL);
  }, [reduced, apply]);

  // The single clock. Runs only on screen, with the tab visible, and not paused.
  const running = active && !paused;
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100) / 1000;
      last = now;
      apply((tRef.current + dt) % LOOP);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, apply]);

  const replay = () => {
    apply(0);
    setPaused(false);
  };

  const rowsFlat = GROUPS.flatMap((g) => g.rows);
  const routine = rowsFlat.filter((r) => !r.escalate).length - 1;

  return (
    <div ref={rootRef} className={`pt${reduced ? " is-reduced" : ""}`} style={vars({ ...TIMING_VARS, "--t": reduced ? FINAL : 0 })}>
      <div className="pt-head">
        <span className="pt-tag">Illustrative · synthetic data</span>
        {!reduced ? (
          <div className="pt-controls">
            <button type="button" className="pt-btn" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play the console tour" : "Pause the console tour"}>
              <span className="pt-btn-icon" aria-hidden="true">
                {paused ? (
                  <svg viewBox="0 0 12 12"><path d="M3 1.8v8.4L10 6z" fill="currentColor" /></svg>
                ) : (
                  <svg viewBox="0 0 12 12"><path d="M2.5 1.8h2.5v8.4H2.5zM7 1.8h2.5v8.4H7z" fill="currentColor" /></svg>
                )}
              </span>
              {paused ? "Play" : "Pause"}
            </button>
            <button type="button" className="pt-btn" onClick={replay} aria-label="Replay the console tour from the start">
              <span className="pt-btn-icon" aria-hidden="true">
                <svg viewBox="0 0 12 12"><path d="M6 2a4 4 0 1 1-3.7 2.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path d="M1.6 1.6v3.4h3.4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </span>
              Replay
            </button>
          </div>
        ) : null}
      </div>

      <p className="sr-only">
        An illustrative tour of the PulseMatic physician console with synthetic data. The sweep fills the queue, grouped by
        patient. The safety gate escalates a critical potassium result with no draft, while the routine items get a draft. The
        physician reviews one draft, approves it, bulk-approves the routine ones, and each reply is written back and read back
        to confirm.
      </p>

      <div ref={winRef} className="pt-win" aria-hidden="true">
        <div className="pt-bar">
          <span className="pt-dots"><i /><i /><i /></span>
          <span className="pt-bar-name">PulseMatic · physician console</span>
          <span className="pt-bar-status">
            <span className="pt-x pt-sweep">Sweep running</span>
            <span className="pt-x pt-swept">5 items · 1 escalated</span>
          </span>
        </div>

        <div className="pt-body">
          <div className="pt-queue">
            <div className="pt-qhead">
              <span className="pt-label"><span className="pt-label-wide">Inbox · </span>by patient</span>
              <span ref={bulkRef} className="pt-bulk">
                <span className="pt-x pt-bulk-a">Approve routine ({routine})</span>
                <span className="pt-x pt-bulk-b">✓ {routine} approved</span>
              </span>
            </div>
            {GROUPS.map((g) => (
              <div key={g.patient} className="pt-group">
                <div className="pt-patient pt-in" style={vars({ "--s": g.appear })}>
                  <span className="pt-avatar">{g.initials}</span>
                  <span className="pt-pname">{g.patient}</span>
                  <span className="pt-count">{g.rows.length} {g.rows.length === 1 ? "item" : "items"}</span>
                </div>
                {g.rows.map((r) => (
                  <div
                    key={r.id}
                    ref={r.id === "a1" ? rowRef : undefined}
                    className={`pt-row pt-in${r.escalate ? " is-esc" : ""}${r.id === "a1" ? " is-picked" : ""}`}
                    style={vars({ "--s": r.appear, "--g": r.gate, "--a": r.approve ?? 99 })}
                  >
                    <span className="pt-row-tint" />
                    <span className="pt-kind">{r.kind}</span>
                    <span className="pt-title">
                      {r.title}
                      {r.escalate ? <span className="pt-why">Critical value</span> : null}
                    </span>
                    <span className="pt-status">
                      <span className="pt-x pt-st pt-st-wait">Checking</span>
                      {r.escalate ? (
                        <span className="pt-x pt-st pt-st-esc">Escalated · no draft</span>
                      ) : (
                        <>
                          <span className="pt-x pt-st pt-st-draft">Draft ready</span>
                          <span className="pt-x pt-st pt-st-ok">✓ Approved</span>
                        </>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="pt-review">
            <p className="pt-x pt-empty">Pick an item to review its draft.</p>
            <div className="pt-x pt-draft">
              <p className="pt-label">Draft · Patient A · Lipid panel</p>
              <p className="pt-based">
                <span>Retrieved</span> Lipid trend · Last visit plan · Med list
              </p>
              <p className="pt-text">
                Good news: your cholesterol is right where your doctor wanted it, about the same as last time. Keep taking your
                current medicine.
              </p>
              <div className="pt-actions">
                <span className="pt-ghost">Edit</span>
                <span ref={approveRef} className="pt-approve">
                  <span className="pt-x pt-approve-a">Approve</span>
                  <span className="pt-x pt-approve-b">✓ Approved</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-foot">
          <span className="pt-foot-note">Physician approves every reply</span>
          <span className="pt-stamp">Written back · confirmed</span>
        </div>

        {targets && !reduced ? (
          <>
            {[
              { c: CLICK_ROW, p: targets.row },
              { c: CLICK_APPROVE, p: targets.approve },
              { c: CLICK_BULK, p: targets.bulk },
            ].map(({ c, p }) => (
              <span key={c} className="pt-ring" style={vars({ "--c": c, left: `${p.x}px`, top: `${p.y}px` })} />
            ))}
            <motion.div className="pt-cursor" style={{ x, y, scale, opacity }}>
              <Arrow />
            </motion.div>
          </>
        ) : null}
      </div>

      <ol className="pt-beats" aria-hidden="true">
        {BEATS.map((b) => (
          <li key={b.n} style={vars({ "--from": b.from, "--to": b.to })}>
            <span className="pt-beat-n">{b.n}</span>
            {b.label}
          </li>
        ))}
      </ol>
    </div>
  );
}
