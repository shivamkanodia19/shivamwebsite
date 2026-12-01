import { useRef, useState } from "react";
import { useInViewLoop, useLoopTimer } from "@/components/board";
import { engineRoles } from "@/data/cases/temper";

/*
 * FIG. 01: four engine roles, each writing only its own concern in Postgres,
 * each talking to the Alpaca paper account. Cadences are real (orders 30s, the rest 60s).
 * Desktop: SVG. At <=900px the same data renders as stacked cards (no sideways scroll, text >= 12px).
 * Upgraded from the old EngineRolesDiagram in src/components/demos/TemperDemos.tsx.
 */

const W = 1200;
const H = 440;
const ROW_Y = [56, 148, 240, 332];
const ROW_H = 76;
const BROKER = { x: 20, y: 40, w: 180, h: 384 };
const ROLE = { x: 340, w: 300 };
const DB = { x: 760, y: 12, w: 420, h: 416 };
const CONCERN = { x: 784, w: 372 };
/** engine seconds per animation tick (100ms): 1s real = 10s engine */
const STEP = 1;
const WINDOW = 120;

function Lock({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`} aria-hidden="true">
      <path d="M4 9 V6 a5 5 0 0 1 10 0 V9" fill="none" stroke={color} strokeWidth="2" />
      <rect x="1" y="9" width="16" height="12" rx="2.5" fill={color} />
    </g>
  );
}

export function EngineDiagram() {
  const ref = useRef<HTMLDivElement>(null);
  const { active, reduced } = useInViewLoop(ref);
  const [t, setT] = useState(0);
  useLoopTimer(active, 100, () => setT((v) => (v + STEP) % WINDOW));

  return (
    <div ref={ref} className="tp-engine">
      <svg className="tp-engine-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby="tp-engine-title tp-engine-desc">
        <title id="tp-engine-title">Temper engine: four jobs, each the only one that changes its own data</title>
        <desc id="tp-engine-desc">
          One edge function runs four roles on their own schedules. Orders runs every 30 seconds; exits, entries and the ledger run every 60 seconds. Each role holds its own lock row and is the only writer of its own concern in Postgres: working orders, exit plans, signals and entries, and account snapshots. All four talk to the Alpaca paper account.
        </desc>

        {/* Broker */}
        <rect x={BROKER.x} y={BROKER.y} width={BROKER.w} height={BROKER.h} rx="14" className="tp-svg-broker" />
        <text x={BROKER.x + 20} y={BROKER.y + 34} className="tp-svg-kicker">BROKER</text>
        <text x={BROKER.x + 20} y={BROKER.y + 64} className="tp-svg-title">Alpaca</text>
        <text x={BROKER.x + 20} y={BROKER.y + 86} className="tp-svg-sub">paper account</text>
        <text x={BROKER.x + 20} y={BROKER.y + BROKER.h - 44} className="tp-svg-sub">orders, fills,</text>
        <text x={BROKER.x + 20} y={BROKER.y + BROKER.h - 24} className="tp-svg-sub">positions</text>

        {/* Postgres container */}
        <rect x={DB.x} y={DB.y} width={DB.w} height={DB.h} rx="16" className="tp-svg-db" />
        <text x={DB.x + 24} y={DB.y + 28} className="tp-svg-kicker">POSTGRES · SUPABASE · RLS ON EVERY TABLE</text>

        {engineRoles.map((role, i) => {
          const y = ROW_Y[i];
          const cy = y + ROW_H / 2;
          const since = t % role.every;
          const firing = !reduced && since < 4;
          const travel = Math.min(1, since / 4);
          const phase = since / role.every;
          return (
            <g key={role.id} className={firing ? "tp-svg-row is-firing" : "tp-svg-row"}>
              {/* broker edge */}
              <line x1={BROKER.x + BROKER.w} y1={cy} x2={ROLE.x} y2={cy} className="tp-svg-edge-broker" />
              <text x={(BROKER.x + BROKER.w + ROLE.x) / 2} y={cy - 10} textAnchor="middle" className="tp-svg-edge-label">{role.broker}</text>

              {/* role box */}
              <rect x={ROLE.x} y={y} width={ROLE.w} height={ROW_H} rx="12" className="tp-svg-role" style={{ stroke: firing ? role.color : undefined }} />
              <rect x={ROLE.x} y={y} width="6" height={ROW_H} rx="3" fill={role.color} />
              <text x={ROLE.x + 22} y={y + 30} className="tp-svg-role-name">{role.id}</text>
              <text x={ROLE.x + ROLE.w - 18} y={y + 30} textAnchor="end" className="tp-svg-cadence">every {role.every}s</text>
              <rect x={ROLE.x + 22} y={y + 46} width={ROLE.w - 40} height="6" rx="3" className="tp-svg-track" />
              {!reduced ? <rect x={ROLE.x + 22} y={y + 46} width={(ROLE.w - 40) * phase} height="6" rx="3" fill={role.color} /> : null}
              <text x={ROLE.x + 22} y={y + 68} className="tp-svg-sub">{role.never.toLowerCase()}</text>

              {/* write edge */}
              <line x1={ROLE.x + ROLE.w} y1={cy} x2={CONCERN.x - 6} y2={cy} stroke={role.color} strokeWidth="2.5" />
              <path d={`M${CONCERN.x - 14} ${cy - 6} L${CONCERN.x - 4} ${cy} L${CONCERN.x - 14} ${cy + 6}`} fill={role.color} />
              {firing ? <circle cx={ROLE.x + ROLE.w + (CONCERN.x - ROLE.x - ROLE.w - 10) * travel} cy={cy} r="6" fill={role.color} /> : null}
              {firing ? <circle cx={ROLE.x - (ROLE.x - BROKER.x - BROKER.w) * travel} cy={cy} r="5" className="tp-svg-pulse-broker" /> : null}

              {/* concern */}
              <rect x={CONCERN.x} y={y} width={CONCERN.w} height={ROW_H} rx="10" className="tp-svg-concern" />
              <Lock x={CONCERN.x + 18} y={cy - 14} color={role.color} />
              <text x={CONCERN.x + 50} y={cy - 4} className="tp-svg-concern-name">{role.concern}</text>
              <text x={CONCERN.x + 50} y={cy + 18} className="tp-svg-sub">only {role.id} changes this</text>
            </g>
          );
        })}
      </svg>

      {/* Narrow layout: same data, stacked */}
      <ol className="tp-engine-list" aria-label="The four engine roles">
        {engineRoles.map((role) => (
          <li key={role.id} style={{ borderLeftColor: role.color }}>
            <div className="tp-engine-list-head">
              <strong>{role.id}</strong>
              <span>every {role.every}s</span>
            </div>
            <p>{role.owns}.</p>
            <p className="tp-engine-list-meta">
              <span>Only writer of: {role.concern}</span>
              <span>Broker: {role.broker}</span>
              <span>{role.never}</span>
            </p>
          </li>
        ))}
        <li className="tp-engine-list-shared">
          <span>Postgres on Supabase, RLS on every table</span>
          <span>Each job has a lock. Stale updates are rejected.</span>
          <span>Alpaca paper account</span>
        </li>
      </ol>
    </div>
  );
}
