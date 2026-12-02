import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { DemoReadouts, DemoTile, Segmented, Slider, useAutoplay } from "@/components/board";
import { CHART_SECTIONS, DEFAULT_INPUTS, INBOX, INDEX, KIND_LABEL, REFILL_BANDS, triage, type DemoInputs, type InboxItem } from "./inboxData";
import "./matic-demos.css";
import "../demos-shared.css";

type Mode = "retrieval" | "full";
type Review = "approved" | "flagged";
type StageState = "idle" | "active" | "done" | "fired" | "skipped";

const STAGES = ["Detect", "Gate", "Retrieve", "Draft", "Stage"] as const;
const STAGE_MS = 140;

/**
 * LIVE DEMO "Triage the inbox": the same draft-vs-escalate call PulseMatic makes.
 * Synthetic queue of 6 items; a deterministic gate; full-chart vs retrieval toggle.
 */
export function InboxSimulator() {
  const reduced = useReducedMotion() ?? false;
  const [mode, setMode] = useState<Mode>("retrieval");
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
    const lastStage = results[item.id].outcome === "escalate" ? 1 : STAGES.length - 1;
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
    setMode("retrieval");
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
  const escalated = result.outcome === "escalate";

  const stageState = (index: number): StageState => {
    if (sweepingThis && sweep) {
      if (index < sweep.stage) return "done";
      if (index === sweep.stage) return escalated && index === 1 ? "fired" : "active";
      return "idle";
    }
    if (!isProcessed) return "idle";
    if (escalated) return index === 0 ? "done" : index === 1 ? "fired" : "skipped";
    return "done";
  };

  const drafted = INBOX.filter((i) => processed.has(i.id) && results[i.id].outcome === "draft");
  const escalatedItems = INBOX.filter((i) => processed.has(i.id) && results[i.id].outcome === "escalate");
  const approvedCount = Object.values(review).filter((r) => r === "approved").length;
  const routinePending = drafted.filter((i) => !review[i.id]);

  const approveAllRoutine = () => {
    setReview((prev) => {
      const next = { ...prev };
      for (const i of routinePending) next[i.id] = "approved";
      return next;
    });
  };

  const showResult = isProcessed && !sweepingThis;
  const sectionsSent = !showResult ? null : escalated ? 0 : mode === "full" ? CHART_SECTIONS.length : item.sections.length;
  const index = INDEX[mode];

  const readouts = [
    { label: "Sections sent", value: sectionsSent === null ? "..." : `${sectionsSent} of ${CHART_SECTIONS.length}` },
    { label: "Token index", value: !showResult ? "..." : escalated ? "0" : String(index.tokens) },
    { label: "Latency index", value: !showResult ? "..." : escalated ? "rules" : String(index.latency) },
    { label: "Outcome", value: !showResult ? "..." : escalated ? "Escalated" : "Drafted", tone: !showResult ? undefined : escalated ? ("down" as const) : ("up" as const) },
  ];

  let verdict: string;
  if (!showResult) verdict = sweep ? "Sweeping the inbox, one item at a time." : "Pick an item or run the sweep.";
  else if (result.outcome === "escalate") verdict = `Rule fired before any model ran: ${result.rule}. No draft; a clinician sees it first.`;
  else if (mode === "retrieval") verdict = `Retrieval sent ${item.sections.length} of ${CHART_SECTIONS.length} sections. Same draft, 82% fewer tokens.`;
  else verdict = `Full chart sent all ${CHART_SECTIONS.length} sections for a draft that used ${item.sections.length}.`;

  return (
    <DemoTile
      span={12}
      bodyRef={bodyRef}
      title="Draft it, or hand it to a physician?"
      description="The gate is just rules, so you can predict every call it makes."
      tag="SYNTHETIC DATA · RATIOS AS REPORTED"
      onReset={reset}
      caption={
        <>
          Synthetic patients and an illustrative refill protocol. Token and latency readouts are scaled to the reported cuts.
        </>
      }
      className="mx-demo"
    >
      <div className="mx-controls">
        <button type="button" className="mx-run" onClick={runSweep} disabled={!!sweep}>
          <span aria-hidden="true" className="mx-run-dot" />
          {sweep ? "Sweeping..." : "Run sweep"}
        </button>
        <div className="mx-control-group">
          <span className="mx-control-label" id="mx-context-label">Context</span>
          <Segmented<Mode>
            label="Context sent to the model"
            value={mode}
            onChange={setMode}
            options={[
              { value: "full", label: "Full chart" },
              { value: "retrieval", label: "Retrieval" },
            ]}
          />
        </div>
      </div>

      <div className="mx-stage">
        {/* Queue */}
        <div className="mx-queue">
          <div className="mx-queue-head">
            <span>Inbox queue</span>
            <span className="mx-counts">
              <b className="mx-c-draft">{drafted.length}</b> drafted · <b className="mx-c-esc">{escalatedItems.length}</b> escalated
            </span>
          </div>
          <ul role="list">
            {INBOX.map((row) => {
              const r = results[row.id];
              const done = processed.has(row.id);
              const rv = review[row.id];
              const status = !done ? (sweep && INBOX[sweep.index]?.id === row.id ? "SWEEPING" : "NEW") : r.outcome === "escalate" ? "Escalated" : rv === "approved" ? "Approved" : rv === "flagged" ? "FLAGGED" : "Drafted";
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
                      <span className="mx-row-kind">{KIND_LABEL[row.kind]} · {row.patient}</span>
                      <span className="mx-row-title">{row.title}</span>
                    </span>
                    <span className="mx-pill">{status}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mx-bulk">
            <button type="button" className="demo-btn" onClick={approveAllRoutine} disabled={!!sweep || routinePending.length === 0}>
              Approve all routine
            </button>
            <p className="mx-approved" aria-live={playing ? "off" : "polite"}>
              Approved instead of written: <b>{approvedCount}</b>
            </p>
          </div>
        </div>

        {/* Detail */}
        <div className="mx-detail">
          <ol className="mx-pipe" aria-label={`Pipeline for ${item.patient}`}>
            {STAGES.map((stage, i) => {
              const s = stageState(i);
              return (
                <li key={stage} className={`mx-pipe-step mx-pipe-${s}`}>
                  <span className="mx-pipe-name">{stage}</span>
                  <span className="mx-pipe-state">{s === "fired" ? "rule fired" : s === "skipped" ? "skipped" : s === "done" ? "done" : s === "active" ? "running" : ""}</span>
                </li>
              );
            })}
          </ol>

          <div className="mx-item-head">
            <p className="mx-item-kicker">{KIND_LABEL[item.kind]} · {item.patient}</p>
            <h4 className="mx-item-title">{item.title}</h4>
            <p className="mx-item-summary">{result.summary}</p>
          </div>

          <ItemControl item={item} inputs={inputs} onChange={(patch) => changeInputs(patch, item.id)} disabled={!!sweep} />

          <div className="mx-chart" aria-label="Chart sections sent to the model">
            <p className="mx-chart-head">
              <span>Chart sections</span>
              <span>{showResult ? (escalated ? "nothing sent to a model" : mode === "full" ? "full chart" : "retrieved") : ""}</span>
            </p>
            <ul role="list">
              {CHART_SECTIONS.map((section) => {
                const lit = (showResult || (sweepingThis && sweep.stage >= 2)) && !escalated && (mode === "full" || item.sections.includes(section));
                const relevant = item.sections.includes(section);
                return (
                  <li key={section} className={["mx-sec", lit ? "is-lit" : "", lit && mode === "full" && !relevant ? "is-waste" : ""].filter(Boolean).join(" ")}>
                    {section}
                  </li>
                );
              })}
            </ul>
          </div>

          {showResult ? (
            result.outcome === "escalate" ? (
              <div className="mx-out mx-out-esc">
                <p className="mx-out-kicker">
                  <span className="mx-rule">Rule fired: {result.rule}</span>
                </p>
                <p className="mx-out-body">Routed to the clinician with no draft. The model never saw this item.</p>
              </div>
            ) : (
              <div className={`mx-out mx-out-draft ${review[item.id] ? `is-${review[item.id]}` : ""}`}>
                <p className="mx-out-kicker">
                  <span>Draft for physician review</span>
                  {result.note ? <span className="mx-note">{result.note}</span> : null}
                </p>
                <p className="mx-out-body">{result.draft}</p>
                <div className="mx-based">
                  <span>Based on:</span>
                  {item.basedOn.map((b) => (
                    <span key={b} className="mx-chip">{b}</span>
                  ))}
                </div>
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
              <p className="mx-out-body">{sweep ? "In the pipeline..." : "Not swept yet."}</p>
            </div>
          )}
        </div>
      </div>

      <DemoReadouts items={readouts} verdict={verdict} quiet={playing} />
    </DemoTile>
  );
}

function ItemControl({ item, inputs, onChange, disabled }: { item: InboxItem; inputs: DemoInputs; onChange: (patch: Partial<DemoInputs>) => void; disabled: boolean }) {
  if (!item.control) return <p className="mx-hint">No inputs on this item. Pick Patient B, C or D to move the gate.</p>;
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
          <p className="mx-hint">Illustrative protocol, not any clinic's real one.</p>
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
