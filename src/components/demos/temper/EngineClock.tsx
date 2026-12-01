import { useMemo, useRef, useState } from "react";
import { DemoReadouts, DemoTile, Segmented, useInViewLoop, useLoopTimer } from "@/components/board";
import { engineRoles, type EngineRoleId } from "@/data/cases/temper";
import "../demos-shared.css";
import "./temper-demos.css";

/*
 * LIVE DEMO 01: run the engine clock.
 * Real cadences (orders 30s, the rest 60s). Pass durations are SYNTHETIC, chosen to show the failure mode.
 * Compare the real design (four independent roles) with the design I rejected (one loop doing everything in order).
 */

type Mode = "roles" | "loop";
type Pace = "normal" | "slow";
type Speed = "1" | "4";

type Pass = { role: EngineRoleId; scheduled: number; start: number; end: number; index: number };

const WINDOW = 120;
const DURATION: Record<EngineRoleId, number> = { orders: 4, exits: 4, entries: 8, ledger: 6 };
const SLOW_ENTRIES = 44;
const LOOP_ORDER: EngineRoleId[] = ["orders", "entries", "exits", "ledger"];

/** Event types only: no tickers, prices or P&L. */
const EVENTS: Record<EngineRoleId, string[]> = {
  orders: ["fills synced", "working order repriced", "stale order cancelled", "stuck order recovered"],
  exits: ["stops and targets checked", "trailing stop raised", "max-hold exit submitted", "expiry sweep run"],
  entries: ["signals scored", "signal skipped, reason logged", "contract selected", "entry order submitted"],
  ledger: ["positions reconciled", "account synced", "snapshot written"],
};

const roleInfo = Object.fromEntries(engineRoles.map((r) => [r.id, r])) as Record<EngineRoleId, (typeof engineRoles)[number]>;

function schedule(mode: Mode, pace: Pace): Pass[] {
  const dur = (role: EngineRoleId) => (role === "entries" && pace === "slow" ? SLOW_ENTRIES : DURATION[role]);
  const passes: Pass[] = [];
  const counts: Record<EngineRoleId, number> = { orders: 0, exits: 0, entries: 0, ledger: 0 };
  if (mode === "roles") {
    for (const role of engineRoles) {
      for (let s = 0; s < WINDOW; s += role.every) {
        passes.push({ role: role.id, scheduled: s, start: s, end: s + dur(role.id), index: counts[role.id]++ });
      }
    }
  } else {
    let cursor = 0;
    for (let s = 0; s < WINDOW; s += 30) {
      cursor = Math.max(cursor, s);
      const seq: EngineRoleId[] = s % 60 === 0 ? LOOP_ORDER : ["orders"];
      for (const role of seq) {
        const start = cursor;
        cursor = start + dur(role);
        passes.push({ role, scheduled: s, start, end: cursor, index: counts[role]++ });
      }
    }
  }
  return passes.sort((a, b) => a.start - b.start);
}

const clock = (s: number) => {
  const v = Math.max(0, Math.floor(s));
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}`;
};

function prefersReduced() {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

export function EngineClock() {
  const ref = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("roles");
  const [pace, setPace] = useState<Pace>("normal");
  const [speed, setSpeed] = useState<Speed>("1");
  const [playing, setPlaying] = useState(() => !prefersReduced());
  const [t, setT] = useState(() => (prefersReduced() ? WINDOW - 1 : 0));
  const { inView } = useInViewLoop(ref);

  useLoopTimer(inView && playing, 100, () => setT((v) => (v + Number(speed) >= WINDOW ? 0 : v + Number(speed))));

  const passes = useMemo(() => schedule(mode, pace), [mode, pace]);
  const inWindow = passes.filter((p) => p.start < WINDOW);
  const late = (role: EngineRoleId) => Math.max(0, ...passes.filter((p) => p.role === role).map((p) => p.start - p.scheduled));
  const exitDelay = late("exits");
  const ordersDelay = late("orders");
  const pushedOut = passes.filter((p) => p.start >= WINDOW).length > 0;

  const recent = inWindow.filter((p) => p.start <= t).slice(-5).reverse();

  /** Per-role status label: "running" during a pass, else seconds until its next pass starts. */
  const nextLabel = (role: EngineRoleId) => {
    const mine = inWindow.filter((p) => p.role === role);
    if (mine.some((p) => p.start <= t && t < p.end)) return "running now";
    const next = mine.find((p) => p.start > t);
    const wait = next ? next.start - t : mine.length ? WINDOW - t + mine[0].start : 0;
    return `next run in ${Math.max(1, Math.ceil(wait))}s`;
  };

  const reset = () => {
    setMode("roles");
    setPace("normal");
    setSpeed("1");
    setT(prefersReduced() ? WINDOW - 1 : 0);
    setPlaying(!prefersReduced());
  };

  let verdict: string;
  if (mode === "roles" && pace === "normal") verdict = "Orders runs every 30s. The other three run every 60s. Each one only changes its own data.";
  else if (mode === "roles") verdict = "Entries is slow, and nothing else notices. Exits still check every minute. Orders still runs every 30s.";
  else if (pace === "normal") verdict = `One loop works while everything is fast, but the stop check already waits ${exitDelay}s behind entries.`;
  else verdict = `One slow entries pass pushes the stop check back ${exitDelay}s and makes an orders pass ${ordersDelay}s late.${pushedOut ? " The last orders pass falls out of the window entirely." : ""}`;

  const pct = (s: number) => `${(Math.min(s, WINDOW) / WINDOW) * 100}%`;

  return (
    <DemoTile
      span={{ lg: 8, md: 6 }}
      kicker="LIVE DEMO · 01 · ENGINE CLOCK"
      title="Slow one role down. See who waits."
      description="Two minutes of engine time. One real second is ten engine seconds. Switch to the design I rejected, then slow down entries."
      tag="SYNTHETIC · REAL CADENCES"
      onReset={reset}
      caption="What this shows: with separate roles, a slow step only slows itself. Pass durations are synthetic. The 30s and 60s cadences are the live engine's."
      className="tp-clock"
    >
      <div ref={ref} className="tp-clock-controls">
        <div className="tp-ctl">
          <span className="tp-ctl-label">Architecture</span>
          <Segmented<Mode> label="Architecture" value={mode} onChange={setMode} options={[{ value: "roles", label: "Four roles (built)" }, { value: "loop", label: "One loop (rejected)" }]} />
        </div>
        <div className="tp-ctl">
          <span className="tp-ctl-label">Entries pass</span>
          <Segmented<Pace> label="Entries pass speed" value={pace} onChange={setPace} options={[{ value: "normal", label: "Normal" }, { value: "slow", label: "Slow" }]} />
        </div>
      </div>

      <div className="tp-lanes">
        <div className="tp-transport">
          <p className="tp-lanes-clock" aria-hidden="true">
            <span>engine clock</span> <b>{clock(t)}</b>
          </p>
          <div className="tp-transport-btns">
            <button type="button" className="demo-btn" onClick={() => setPlaying((p) => !p)} aria-pressed={playing}>
              {playing ? "Pause" : "Play"}
            </button>
            <button type="button" className="demo-btn" onClick={() => setT((v) => Math.min(WINDOW - 1, Math.floor(v / 10) * 10 + 10))} aria-label="Step forward 10 engine seconds">
              +10s
            </button>
            <Segmented<Speed> label="Playback speed" value={speed} onChange={setSpeed} options={[{ value: "1", label: "1x" }, { value: "4", label: "4x" }]} />
          </div>
        </div>
        <div role="img" aria-label={`Timeline of engine passes over two minutes in the ${mode === "roles" ? "four-role" : "one-loop"} design. ${verdict}`}>
        <div className="tp-lanes-axis" aria-hidden="true">
          {[0, 30, 60, 90, 120].map((s) => (
            <span key={s} className={s % 60 ? "tp-axis-minor" : undefined} style={{ left: pct(s) }}>{clock(s)}</span>
          ))}
        </div>
        {engineRoles.map((role) => (
          <div key={role.id} className="tp-lane">
            <span className="tp-lane-name">
              {role.id}
              <small>{mode === "roles" ? `every ${role.every}s` : role.id === "orders" ? "loop, 30s" : "loop, 60s"}</small>
              <small className="tp-lane-next">{nextLabel(role.id)}</small>
            </span>
            <div className="tp-lane-track">
              {[30, 60, 90].map((s) => <i key={s} className="tp-lane-grid" style={{ left: pct(s) }} />)}
              {inWindow
                .filter((p) => p.role === role.id)
                .map((p) => (
                  <span key={`${p.role}-${p.index}`}>
                    {p.start > p.scheduled ? (
                      <b className="tp-lane-wait" style={{ left: pct(p.scheduled), width: `calc(${pct(p.start)} - ${pct(p.scheduled)})` }} />
                    ) : null}
                    <b
                      className={`tp-lane-bar tp-bar-${p.role} ${p.start <= t ? "is-done" : ""}`}
                      style={{ left: pct(p.start), width: `max(6px, calc(${pct(p.end)} - ${pct(p.start)}))` }}
                    />
                  </span>
                ))}
              <i className="tp-lane-head" style={{ left: pct(t) }} />
            </div>
          </div>
        ))}
        </div>
        <div className="tp-lanes-key" aria-hidden="true">
          <span><i className="tp-key-bar" /> pass running</span>
          <span><i className="tp-key-wait" /> waiting past its schedule</span>
        </div>
      </div>

      <div className="tp-log" aria-label="Engine log, newest first">
        <div className="tp-log-row tp-log-headrow" aria-hidden="true">
          <span>time</span><span>role</span><span>writes to</span><span>event</span>
        </div>
        <ol>
          {recent.length === 0 ? <li className="tp-log-row tp-log-empty">Waiting for the first pass</li> : null}
          {recent.map((p) => {
            const ev = EVENTS[p.role];
            const lateBy = p.start - p.scheduled;
            return (
              <li key={`${p.role}-${p.index}`} className="tp-log-row">
                <span>{clock(p.start)}</span>
                <span className={`tp-log-role tp-log-${p.role}`}>{p.role}</span>
                <span>{roleInfo[p.role].concern}</span>
                <span>
                  {ev[p.index % ev.length]}
                  {lateBy > 0 ? <span className="tp-log-late"> late {lateBy}s</span> : null}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <DemoReadouts
        items={[
          { label: "Worst stop-check delay", value: `${exitDelay}s`, tone: exitDelay > 0 ? "down" : "up" },
          { label: "Worst orders delay", value: `${ordersDelay}s`, tone: ordersDelay > 0 ? "down" : "up" },
          { label: "Who can change an order", value: mode === "roles" ? "Orders job only" : "One loop, everything" },
        ]}
        verdict={verdict}
      />
    </DemoTile>
  );
}
