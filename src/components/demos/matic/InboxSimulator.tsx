import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { DemoTile, Segmented, Slider, useAutoplay } from "@/components/board";
import { DEFAULT_INPUTS, INBOX, INDEX, KIND_LABEL, REFILL_BANDS, triage, type DemoInputs, type InboxItem } from "./inboxData";
import "./matic-demos.css";
import "../demos-shared.css";

type Review = "approved" | "flagged";

/** Detect, gate, retrieve, draft, stage. An escalated item stops at the gate. */
const STAGE_COUNT = 5;
const STAGE_MS = 140;

/**
 * LIVE DEMO "Triage the inbox": the same draft-vs-escalate call PulseMatic makes.
 * Synthetic queue of 6 items and a deterministic gate.
 */
export function InboxSimulator() {
  const reduced = useReducedMotion() ?? false;
  const [inputs, setInputs] = useState<DemoInputs>(DEFAULT_INPUTS);
  const [selected, setSelected] = useState<string>("b");
  const [processed, setProcessed] = useState<Set<string>>(() => new Set(INBOX.map((i) => i.id)));
  const [sweep, setSweep] = useState<{ index: number; stage: number } | null>(null);
  const [review, setReview] = useState<Record<string, Review>>({});

  const results = useMemo(() => Object.fromEntries(INBOX.map((item) => [item.id, triage(item, inputs)])), [inputs]);

  // Sweep animation: walk each item through the stages; an escalated item stops at the gate.
  useEffect(() => {
    if (!sweep) return;
    const item = INBOX[sweep.index];
    if (!item) {
      setSweep(null);
      return;
    }
    const lastStage = results[item.id].outcome === "escalate" ? 1 : STAGE_COUNT - 1;
    const id = window.setTimeout(() => {
      if (sweep.stage >= lastStage) {
        setProcessed((prev) => new Set(prev).add(item.id));
        const nextIndex = sweep.index + 1;
        if (nextIndex >= INBOX.length) {
          setSweep(null);
        } else {
          setSelected(INBOX[nextIndex].id);
          setSweep({ index: nextIndex, stage: 0 });
        }
      } else {
        setSweep({ index: sweep.index, stage: sweep.stage + 1 });
      }
    }, STAGE_MS);
    return () => window.clearTimeout(id);
  }, [sweep, results]);

  const runSweep = () => {
    setReview({});
    if (reduced) {
      setProcessed(new Set(INBOX.map((i) => i.id)));
      return;
    }
    setProcessed(new Set());
    setSelected(INBOX[0].id);
    setSweep({ index: 0, stage: 0 });
  };

  const bodyRef = useRef<HTMLDivElement>(null);
  const idle = useRef(0);
  // Autoplay: run the sweep, let the finished inbox sit for a few seconds, run it again.
  const { playing, resume } = useAutoplay(bodyRef, 1000, () => {
    if (sweep) return;
    idle.current += 1;
    if (idle.current >= 4) {
      idle.current = 0;
      runSweep();
    }
  });

  const reset = () => {
    idle.current = 0;
    resume();
    setSweep(null);
    setInputs(DEFAULT_INPUTS);
    setSelected("b");
    setProcessed(new Set(INBOX.map((i) => i.id)));
    setReview({});
  };

  const changeInputs = useCallback((patch: Partial<DemoInputs>, itemId: string) => {
    setInputs((prev) => ({ ...prev, ...patch }));
    // a changed input re-opens the item for review
    setReview((prev) => {
      if (!prev[itemId]) return prev;
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  }, []);

  const item = INBOX.find((i) => i.id === selected) ?? INBOX[0];
  const result = results[item.id];
  const sweepingThis = sweep && INBOX[sweep.index]?.id === item.id;
  const isProcessed = processed.has(item.id);

  const drafted = INBOX.filter((i) => processed.has(i.id) && results[i.id].outcome === "draft");
  const escalatedItems = INBOX.filter((i) => processed.has(i.id) && results[i.id].outcome === "escalate");

  const showResult = isProcessed && !sweepingThis;

  return (
    <DemoTile
      span={12}
      bodyRef={bodyRef}
      title="What gets a draft, and what goes to a clinician"
      tag="SYNTHETIC DATA"
      onReset={reset}
      caption="Made-up patients and an example refill policy."
      className="mx-demo"
    >
      <div className="mx-controls">
        <button type="button" className="mx-run" onClick={runSweep} disabled={!!sweep}>
          <span aria-hidden="true" className="mx-run-dot" />
          {sweep ? "Running" : "Run the inbox"}
        </button>
      </div>

      <div className="mx-stage">
        {/* Queue */}
        <div className="mx-queue">
          <div className="mx-queue-head">
            <span>Inbox queue</span>
            <span className="mx-counts">
              <b className="mx-c-draft">{drafted.length}</b> drafted, <b className="mx-c-esc">{escalatedItems.length}</b> escalated
            </span>
          </div>
          <ul role="list">
            {INBOX.map((row) => {
              const r = results[row.id];
              const done = processed.has(row.id);
              const rv = review[row.id];
              const status = !done ? (sweep && INBOX[sweep.index]?.id === row.id ? "Reading" : "New") : r.outcome === "escalate" ? "Escalated" : rv === "approved" ? "Approved" : rv === "flagged" ? "Flagged" : "Drafted";
              return (
                <li key={row.id}>
                  <button
                    type="button"
                    className={`mx-row mx-row-${status.toLowerCase()}`}
                    aria-pressed={row.id === selected}
                    onClick={() => !sweep && setSelected(row.id)}
                    disabled={!!sweep && row.id !== selected}
                  >
                    <span className="mx-avatar" aria-hidden="true">{row.initials}</span>
                    <span className="mx-row-text">
                      <span className="mx-row-kind">{KIND_LABEL[row.kind]}, {row.patient}</span>
                      <span className="mx-row-title">{row.title}</span>
                    </span>
                    <span className="mx-pill">{status}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Detail */}
        <div className="mx-detail" aria-live={playing ? "off" : "polite"}>
          <div className="mx-item-head">
            <p className="mx-item-kicker">{KIND_LABEL[item.kind]}, {item.patient}</p>
            <h4 className="mx-item-title">{item.title}</h4>
            <p className="mx-item-summary">{result.summary}</p>
          </div>

          <ItemControl item={item} inputs={inputs} onChange={(patch) => changeInputs(patch, item.id)} disabled={!!sweep} />

          {showResult ? (
            result.outcome === "escalate" ? (
              <div className="mx-out mx-out-esc">
                <p className="mx-out-kicker">
                  <span className="mx-rule">Stopped: {result.rule}</span>
                </p>
                <p className="mx-out-body">No draft. This goes straight to a clinician.</p>
              </div>
            ) : (
              <div className={`mx-out mx-out-draft ${review[item.id] ? `is-${review[item.id]}` : ""}`}>
                <p className="mx-out-kicker">
                  <span>Draft for physician review</span>
                  {result.note ? <span className="mx-note">{result.note}</span> : null}
                </p>
                <p className="mx-out-body">{result.draft}</p>
                <div className="mx-actions">
                  <button type="button" className="mx-approve" aria-pressed={review[item.id] === "approved"} onClick={() => setReview((p) => ({ ...p, [item.id]: "approved" }))}>
                    {review[item.id] === "approved" ? "Approved" : "Approve"}
                  </button>
                  <button type="button" className="demo-btn" aria-pressed={review[item.id] === "flagged"} onClick={() => setReview((p) => ({ ...p, [item.id]: "flagged" }))}>
                    {review[item.id] === "flagged" ? "Flagged" : "Flag"}
                  </button>
                </div>
              </div>
            )
          ) : (
            <div className="mx-out mx-out-wait">
              <p className="mx-out-body">{sweep ? "Reading..." : "Not read yet."}</p>
            </div>
          )}
        </div>
      </div>

    </DemoTile>
  );
}

function ItemControl({ item, inputs, onChange, disabled }: { item: InboxItem; inputs: DemoInputs; onChange: (patch: Partial<DemoInputs>) => void; disabled: boolean }) {
  if (!item.control) return <p className="mx-hint">Pick Patient B, C or D to change the facts.</p>;
  return (
    <fieldset className="mx-control" disabled={disabled}>
      <legend className="sr-only">Inputs for {item.patient}</legend>
      {item.control === "potassium" ? (
        <>
          <Slider label="Potassium (mmol/L)" min={3.5} max={7} step={0.1} value={inputs.potassium} onChange={(v) => onChange({ potassium: Math.round(v * 10) / 10 })} format={(v) => v.toFixed(1)} />
          <p className="mx-scale"><span>3.5 to 5.0 normal</span><span>above 5.0 flagged H</span><span>6.0+ critical HH</span></p>
        </>
      ) : null}
      {item.control === "visitDays" ? (
        <>
          <Slider label="Days since last visit" min={0} max={365} step={5} value={inputs.visitDays} onChange={(v) => onChange({ visitDays: v })} format={(v) => `${v} days`} />
          <p className="mx-scale">
            <span>under {REFILL_BANDS.bridge}: refill</span>
            <span>{REFILL_BANDS.bridge} to {REFILL_BANDS.route}: 30-day bridge</span>
            <span>over {REFILL_BANDS.route}: physician</span>
          </p>
        </>
      ) : null}
      {item.control === "controlled" ? (
        <div className="mx-toggle-row">
          <span className="mx-control-label">Controlled substance?</span>
          <Segmented<"no" | "yes">
            label="Is this refill a controlled substance?"
            value={inputs.controlled ? "yes" : "no"}
            onChange={(v) => onChange({ controlled: v === "yes" })}
            options={[
              { value: "no", label: "No" },
              { value: "yes", label: "Yes" },
            ]}
          />
        </div>
      ) : null}
    </fieldset>
  );
}
