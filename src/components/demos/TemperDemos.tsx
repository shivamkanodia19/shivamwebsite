import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";

/* ---------- Engine roles: four independent loops sharing only Postgres + the broker ---------- */

const ROLES = [
  { id: "orders", every: 30, owns: "Sync fills, reprice or cancel working orders, recover stuck ones", never: "Never submits new orders" },
  { id: "entries", every: 60, owns: "Features, signals, contract pick, submit entries", never: "Never touches existing orders" },
  { id: "exits", every: 60, owns: "Stop, target, trailing and time exits", never: "Never modifies orders" },
  { id: "ledger", every: 60, owns: "Account and position sync, reconciliation, snapshots", never: "Never places orders" },
] as const;

export function EngineRolesDiagram() {
  const reduce = useReducedMotion();
  const [t, setT] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setT((v) => (v + 1) % 120), 250);
    return () => window.clearInterval(id);
  }, [reduce]);

  const seconds = t;
  return (
    <figure className="demo-figure engine-roles">
      <div className="engine-roles-grid" role="img" aria-label="Four engine roles run on their own schedules: orders every 30 seconds, entries, exits and ledger every 60 seconds. Each owns one concern and they share only the database and the broker.">
        {ROLES.map((role) => {
          const phase = (seconds % role.every) / role.every;
          const firing = phase < 0.08;
          return (
            <div key={role.id} className={`engine-lane ${firing ? "is-firing" : ""}`}>
              <div className="engine-lane-head">
                <strong>{role.id}</strong>
                <span>every {role.every}s</span>
              </div>
              <div className="engine-track">
                <i style={{ width: `${phase * 100}%` }} />
              </div>
              <p>{role.owns}</p>
              <small>{role.never}</small>
            </div>
          );
        })}
        <div className="engine-shared">
          <span>Postgres</span>
          <span className="engine-shared-note">compare-and-set writes, one lock row per role</span>
          <span>Alpaca paper broker</span>
        </div>
      </div>
      <figcaption>One writer per concern. A slow or failing role never blocks the others.</figcaption>
    </figure>
  );
}

/* ---------- Reprice ladder: how an entry limit walks from mid to the ask ---------- */

const LADDER = [0, 0.5, 1, 1];
const STEP_MIN = [0, 1, 2, 3];
const ABANDON_MIN = 10;
const ABANDON_ADVERSE = 0.05;

function ladderFraction(minute: number) {
  let f = 0;
  STEP_MIN.forEach((m, i) => {
    if (minute >= m) f = LADDER[i];
  });
  return f;
}

export function RepriceLadderDemo() {
  const [minute, setMinute] = useState(0);
  const [drift, setDrift] = useState(0);
  const bid = 2.4;
  const ask = 2.6;
  const mid = (bid + ask) / 2;
  const reference = mid;

  const state = useMemo(() => {
    const movedBid = bid * (1 + drift);
    const movedAsk = ask * (1 + drift);
    const movedMid = (movedBid + movedAsk) / 2;
    const f = ladderFraction(minute);
    const limit = Math.round((movedMid + f * (movedAsk - movedMid)) * 100) / 100;
    const adverse = (movedMid - reference) / reference;
    if (adverse > ABANDON_ADVERSE) return { limit, movedBid, movedAsk, status: "abandoned", note: `Price ran ${(adverse * 100).toFixed(1)}% past the reference. Entry cancelled, nothing chased.` };
    if (minute >= ABANDON_MIN && limit < movedAsk) return { limit, movedBid, movedAsk, status: "abandoned", note: "Order aged out at 10 minutes and was cancelled." };
    if (limit >= movedAsk) return { limit, movedBid, movedAsk, status: "filled", note: "Limit reached the ask, so the order is marketable and fills at the touch." };
    return { limit, movedBid, movedAsk, status: "working", note: `Resting at ${Math.round(f * 100)}% of the way from mid to ask. Next step in ${Math.max(0, (STEP_MIN.find((m) => m > minute) ?? minute) - minute)} min.` };
  }, [minute, drift]);

  const lo = 2.2;
  const hi = 2.9;
  const pos = (v: number) => `${((v - lo) / (hi - lo)) * 100}%`;

  return (
    <div className="demo-panel reprice-demo">
      <div className="demo-panel-head">
        <p className="eyebrow">Try it · entry order on one option contract</p>
        <span className={`demo-status demo-status-${state.status}`}>{state.status}</span>
      </div>

      <div className="reprice-book" aria-hidden="true">
        <div className="reprice-spread" style={{ left: pos(state.movedBid), width: `calc(${pos(state.movedAsk)} - ${pos(state.movedBid)})` }} />
        <span className="reprice-tag reprice-bid" style={{ left: pos(state.movedBid) }}>bid ${state.movedBid.toFixed(2)}</span>
        <span className="reprice-tag reprice-ask" style={{ left: pos(state.movedAsk) }}>ask ${state.movedAsk.toFixed(2)}</span>
        <span className="reprice-limit" style={{ left: pos(state.limit) }}><b>limit ${state.limit.toFixed(2)}</b></span>
      </div>

      <div className="demo-controls">
        <label>
          <span>Minutes since submit: <b>{minute}</b></span>
          <input type="range" min={0} max={11} step={1} value={minute} onChange={(e) => setMinute(Number(e.target.value))} />
        </label>
        <label>
          <span>Market moves: <b>{drift >= 0 ? "+" : ""}{(drift * 100).toFixed(0)}%</b></span>
          <input type="range" min={-4} max={10} step={1} value={drift * 100} onChange={(e) => setDrift(Number(e.target.value) / 100)} />
        </label>
      </div>
      <p className="demo-note" aria-live="polite">{state.note}</p>
      <p className="demo-fine">Ladder from the live engine: limit steps from mid toward the ask at 0, 1, 2 and 3 minutes, never moves down, cancels after 10 minutes or a 5% adverse move. Prices here are illustrative.</p>
    </div>
  );
}
