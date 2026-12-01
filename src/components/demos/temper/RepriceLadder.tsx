import { useMemo, useState } from "react";
import { DemoReadouts, DemoTile, Segmented, Slider } from "@/components/board";
import "../demos-shared.css";

/*
 * LIVE DEMO 02: the reprice ladder, for an entry (buy) and an exit (sell).
 * Rules are the live engine's: the limit starts at the mid and steps toward the far side at
 * 0, 1, 2 and 3 minutes (0, 50%, 100%, 100% of the way); at most 6 replaces, at least 25s apart.
 * Entries cancel after a 5% adverse move or 10 minutes. Exits are never abandoned.
 * Prices are SYNTHETIC. Upgraded from RepriceLadderDemo in src/components/demos/TemperDemos.tsx.
 */

type Side = "entry" | "exit";
type Status = "working" | "filled" | "abandoned";

const LADDER = [0, 0.5, 1, 1];
const STEP_MIN = [0, 1, 2, 3];
const MAX_REPLACES = 6;
const ABANDON_MIN = 10;
const ABANDON_ADVERSE = 0.05;
const BID = 2.4;
const ASK = 2.6;

function stepIndex(minute: number) {
  let idx = 0;
  STEP_MIN.forEach((m, i) => {
    if (minute >= m) idx = i;
  });
  return idx;
}

const money = (v: number) => `$${v.toFixed(2)}`;

export function RepriceLadder() {
  const [side, setSide] = useState<Side>("entry");
  const [minute, setMinute] = useState(1);
  const [move, setMove] = useState(0);

  const s = useMemo(() => {
    const bid = BID * (1 + move / 100);
    const ask = ASK * (1 + move / 100);
    const mid = (bid + ask) / 2;
    const idx = stepIndex(minute);
    const f = LADDER[idx];
    const replaces = Math.min(MAX_REPLACES, STEP_MIN.filter((m) => m > 0 && m <= minute).length);
    const limit = Math.round((side === "entry" ? mid + f * (ask - mid) : mid - f * (mid - bid)) * 100) / 100;
    // adverse: price rising hurts a buyer, falling hurts a seller
    const adverse = side === "entry" ? move / 100 : -move / 100;
    const touched = side === "entry" ? limit >= ask - 0.001 : limit <= bid + 0.001;

    let status: Status = "working";
    let note: string;
    if (side === "entry") {
      if (adverse > ABANDON_ADVERSE) {
        status = "abandoned";
        note = `Price ran ${(adverse * 100).toFixed(0)}% against the entry. Cancelled and logged with its reason. Nothing chased.`;
      } else if (touched) {
        status = "filled";
        note = "The limit reached the ask, so the order is marketable and fills at the touch.";
      } else if (minute >= ABANDON_MIN) {
        status = "abandoned";
        note = "Unfilled at the time limit. Cancelled and logged.";
      } else {
        note = `Resting ${Math.round(f * 100)}% of the way from mid to ask. Next step at minute ${STEP_MIN[idx + 1] ?? minute}.`;
      }
    } else if (touched) {
      status = "filled";
      note = adverse > ABANDON_ADVERSE
        ? `Price fell ${(adverse * 100).toFixed(0)}%. An entry would have quit here. The exit keeps walking and fills at the bid.`
        : "The limit reached the bid, so the exit fills at the touch.";
    } else {
      note = adverse > ABANDON_ADVERSE
        ? `Price fell ${(adverse * 100).toFixed(0)}%, and the exit keeps working anyway. Exits are never abandoned.`
        : `Resting ${Math.round(f * 100)}% of the way from mid to bid. Next step at minute ${STEP_MIN[idx + 1] ?? minute}.`;
    }
    return { bid, ask, mid, idx, f, limit, replaces, status, note };
  }, [side, minute, move]);

  const lo = 2.1;
  const hi = 2.9;
  const pos = (v: number) => `${((Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * 100}%`;
  const far = side === "entry" ? "ask" : "bid";

  const reset = () => {
    setSide("entry");
    setMinute(1);
    setMove(0);
  };

  return (
    <DemoTile
      span={{ lg: 7, md: 6 }}
      kicker="LIVE DEMO · 02 · REPRICE LADDER"
      title="Walk the price. Never chase it."
      description="One option contract with a synthetic quote. Move time forward, push the market against the order, then compare an entry with an exit."
      onReset={reset}
      caption="What this shows: entries give up, exits never do. The ladder steps and abandon rules are the live engine's. Prices are synthetic."
      className="tp-ladder"
    >
      <div className="tp-ctl">
        <span className="tp-ctl-label">Order</span>
        <Segmented<Side> label="Order side" value={side} onChange={setSide} options={[{ value: "entry", label: "Entry (buy)" }, { value: "exit", label: "Exit (sell)" }]} />
      </div>

      <div className="tp-book-wrap" aria-hidden="true">
        <div className="tp-book-legend">
          <span className="tp-book-bid">bid {money(s.bid)}</span>
          <span className={`tp-book-limit-label is-${s.status}`}>limit {money(s.limit)}</span>
          <span className="tp-book-ask">ask {money(s.ask)}</span>
        </div>
        <div className="tp-book">
          <div className="tp-book-spread" style={{ left: pos(s.bid), width: `calc(${pos(s.ask)} - ${pos(s.bid)})` }} />
          <span className="tp-book-mid" style={{ left: pos(s.mid) }} />
          <span className={`tp-book-limit is-${s.status}`} style={{ left: pos(s.limit) }} />
        </div>
      </div>

      <ol className="tp-steps" aria-label="Ladder steps">
        {LADDER.map((f, i) => (
          <li key={i} className={i === s.idx ? "is-on" : i < s.idx ? "is-past" : ""} aria-current={i === s.idx ? "step" : undefined}>
            <span>minute {STEP_MIN[i]}</span>
            <b>{f === 0 ? "at the mid" : f === 1 ? `at the ${far}` : `${f * 100}% to the ${far}`}</b>
          </li>
        ))}
      </ol>

      <div className="tp-sliders">
        <Slider label="Minutes since submit" min={0} max={11} value={minute} onChange={setMinute} format={(v) => `${v} min`} />
        <Slider label="Market move since submit" min={-8} max={8} value={move} onChange={setMove} format={(v) => `${v > 0 ? "+" : ""}${v}%`} />
      </div>

      <DemoReadouts
        items={[
          { label: "Limit", value: money(s.limit) },
          { label: "Replaces", value: `${s.replaces} of ${MAX_REPLACES}` },
          { label: "Status", value: s.status.charAt(0).toUpperCase() + s.status.slice(1), tone: s.status === "filled" ? "up" : s.status === "abandoned" ? "down" : "default" },
        ]}
        verdict={s.note}
      />
      <p className="tp-fine">
        Live rules: steps at minutes 0, 1, 2 and 3; at most {MAX_REPLACES} replaces, at least 25s apart, on valid price ticks. Entries cancel after a 5% adverse move or {ABANDON_MIN} minutes. Exits never cancel.
      </p>
    </DemoTile>
  );
}
