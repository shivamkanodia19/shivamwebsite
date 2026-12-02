import { useMemo, useRef, useState } from "react";
import { DemoReadouts, DemoTile, Segmented, Slider, useAutoplay } from "@/components/board";
import {
  ELASTICITY,
  REF_PRICE,
  defaultInputs,
  draftPilot,
  evaluate,
  formatInt,
  leverByKey,
  levers,
  money,
  presets,
  signedMoney,
  tornado,
  type Branch,
  type Inputs,
  type LeverKey,
} from "./model";
import "./zipline-demos.css";
import "../demos-shared.css";

/* SYNTHETIC - every number in this demo is made up. */

type NodeId = "profit" | "cm" | "fixed" | "orders" | "margin" | "demand" | "supply" | "rev" | "var";

/** Which tree nodes a lever reaches when it moves. */
const reach: Record<LeverKey, NodeId[]> = {
  customers: ["demand", "orders", "cm", "profit"],
  frequency: ["demand", "orders", "cm", "profit"],
  merchants: ["supply", "orders", "cm", "profit"],
  revenue: ["rev", "demand", "orders", "margin", "cm", "profit"],
  varCost: ["var", "margin", "cm", "profit"],
  fixed: ["fixed", "profit"],
};

const groups: { branch: Branch; label: string }[] = [
  { branch: "demand", label: "Demand" },
  { branch: "supply", label: "Supply" },
  { branch: "economics", label: "Unit economics" },
];

function matchPreset(inputs: Inputs) {
  return presets.find((p) => (Object.keys(p.inputs) as LeverKey[]).every((k) => p.inputs[k] === inputs[k]))?.id ?? "";
}

export function LeverDemo() {
  const [inputs, setInputs] = useState<Inputs>(defaultInputs);
  const [moved, setMoved] = useState<LeverKey | null>(null);
  // The pilot card starts filled so the panel never opens on an empty slot; it redraws as levers move.
  const [pilotOn, setPilotOn] = useState(true);

  const out = useMemo(() => evaluate(inputs), [inputs]);
  const sens = useMemo(() => tornado(inputs), [inputs]);
  const pilot = useMemo(() => draftPilot(inputs), [inputs]);
  const maxSwing = Math.max(1, ...sens.map((s) => Math.max(Math.abs(s.down), Math.abs(s.up))));
  const lit = new Set<NodeId>(moved ? reach[moved] : []);
  const supplyBinds = out.constraint === "supply-limited";

  const set = (key: LeverKey, value: number) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
    setMoved(key);
  };
  const bodyRef = useRef<HTMLDivElement>(null);
  const glide = useRef({ target: 1, hold: 0 });
  // Autoplay: glide the levers from one scenario to the next, hold, then move on.
  const { playing, resume } = useAutoplay(bodyRef, 110, () => {
    const g = glide.current;
    if (g.hold > 0) {
      g.hold -= 1;
      return;
    }
    const target = presets[g.target].inputs;
    let done = true;
    let biggest: LeverKey | null = null;
    let gap = 0;
    const next = { ...inputs };
    for (const spec of levers) {
      const k = spec.key;
      const diff = target[k] - inputs[k];
      const span = spec.max - spec.min;
      if (Math.abs(diff) > span * 0.004) {
        done = false;
        const stepped = inputs[k] + diff * 0.14;
        next[k] = Math.abs(target[k] - stepped) < span * 0.004 ? target[k] : stepped;
        if (Math.abs(diff) / span > gap) {
          gap = Math.abs(diff) / span;
          biggest = k;
        }
      } else next[k] = target[k];
    }
    setInputs(next);
    if (biggest) setMoved(biggest);
    if (done) {
      g.target = (g.target + 1) % presets.length;
      g.hold = 22;
    }
  });
  const reset = () => {
    setInputs(defaultInputs);
    setMoved(null);
    setPilotOn(true);
    glide.current = { target: 1, hold: 0 };
    resume();
  };

  const verdict = supplyBinds
    ? `Supply-limited: ${formatInt(out.unfilled)} orders a month go unfilled. More customers won't help.`
    : out.marginPerOrder <= 0
      ? "Every order loses money. More volume just makes the loss bigger. Fix unit economics first."
      : `Demand-limited: merchants could fill ${formatInt(out.cap - out.demand)} more orders a month. More merchants won't help.`;

  const node = (id: NodeId, label: string, value: string, extra?: { tag?: string; tone?: "up" | "down"; dim?: boolean }) => (
    <div className={["zl-node", lit.has(id) ? "is-lit" : "", extra?.dim ? "is-dim" : ""].filter(Boolean).join(" ")}>
      <span className="zl-node-label">
        {label}
        {extra?.tag ? <span className="zl-node-tag">{extra.tag}</span> : null}
      </span>
      <span className={`zl-node-value ${extra?.tone ? `is-${extra.tone}` : ""}`}>{value}</span>
    </div>
  );

  return (
    <DemoTile
      span={12}
      bodyRef={bodyRef}
      title="Move a lever. See what it actually changes."
      description="Six illustrative inputs, same tree as Fig. 01."
      onReset={reset}
      caption="Illustrative numbers. Nothing here is Zipline data."
      className="zl-demo"
    >
      <div className="zl-presets">
        <span className="zl-presets-label">Start from</span>
        <Segmented
          label="Start from a scenario"
          options={presets.map((p) => ({ value: p.id, label: p.label }))}
          value={matchPreset(inputs)}
          onChange={(id) => {
            const p = presets.find((x) => x.id === id);
            if (p) {
              setInputs(p.inputs);
              setMoved(null);
            }
          }}
        />
      </div>

      <div className="zl-lab">
        <div className="zl-controls">
          {groups.map((g) => (
            <fieldset key={g.branch} className={`zl-group zl-group-${g.branch}`}>
              <legend>{g.label}</legend>
              {levers
                .filter((l) => l.branch === g.branch)
                .map((l) => (
                  <Slider key={l.key} label={l.label} min={l.min} max={l.max} step={l.step} value={inputs[l.key]} onChange={(v) => set(l.key, v)} format={l.format} />
                ))}
            </fieldset>
          ))}
        </div>

        <div className="zl-live">
          <div className="zl-live-head">
            <p className="kicker kicker-on-dark">The tree, live</p>
            <span className={`zl-chip ${supplyBinds ? "is-supply" : "is-demand"}`} aria-live={playing ? "off" : "polite"}>
              {supplyBinds ? "supply-limited" : "demand-limited"}
            </span>
          </div>
          <div className="zl-tree" role="group" aria-label="KPI tree with live values">
            {node("profit", "Operating profit", money(out.profit), { tone: out.profit >= 0 ? "up" : "down" })}
            <div className="zl-branch">
              {node("cm", "Contribution margin", money(out.contribution))}
              <div className="zl-branch">
                {node("orders", "Orders fulfilled / month", formatInt(out.orders))}
                <div className="zl-branch">
                  {node("demand", "Demand", formatInt(out.demand), { tag: supplyBinds ? undefined : "binding", dim: supplyBinds })}
                  {node("supply", "Supply cap", formatInt(out.cap), { tag: supplyBinds ? "binding" : undefined, dim: !supplyBinds })}
                </div>
                {node("margin", "Margin per order", `$${out.marginPerOrder.toFixed(2)}`, { tone: out.marginPerOrder > 0 ? undefined : "down" })}
                <div className="zl-branch">
                  {node("rev", "Revenue per order", `$${inputs.revenue.toFixed(2)}`)}
                  {node("var", "Variable cost per order", `$${inputs.varCost.toFixed(2)}`)}
                </div>
              </div>
              {node("fixed", "Fixed costs / month", money(-inputs.fixed))}
            </div>
          </div>
          <p className="zl-live-note">
            Demand also reacts to price: an illustrative elasticity of {ELASTICITY.toFixed(1)} from ${REF_PRICE} an order
            {inputs.revenue !== REF_PRICE ? `, so demand is at ${Math.round(out.priceFactor * 100)}% of the $${REF_PRICE} level.` : "."}
          </p>
        </div>
      </div>

      <DemoReadouts
        quiet={playing}
        items={[
          { label: "Orders / mo", value: formatInt(out.orders) },
          { label: "Margin / order", value: `$${out.marginPerOrder.toFixed(2)}`, tone: out.marginPerOrder > 0 ? "default" : "down" },
          { label: "Contribution", value: money(out.contribution) },
          { label: "Op. profit / mo", value: money(out.profit), tone: out.profit >= 0 ? "default" : "down" },
        ]}
        verdict={verdict}
      />

      <div className="zl-bottom">
        <section className="zl-tornado" aria-labelledby="zl-tornado-title">
          <div className="zl-sub-head">
            <h4 id="zl-tornado-title">Which 10% move matters most?</h4>
            <ul className="zl-tornado-legend" aria-hidden="true">
              <li><i className="is-down" /> lever -10%</li>
              <li><i className="is-up" /> lever +10%</li>
            </ul>
          </div>
          <ol
            className="zl-bars"
            role="img"
            aria-label={`Profit change from a 10% move in each lever, largest first: ${sens.map((s) => `${leverByKey[s.key].short} ${signedMoney(s.down)} or ${signedMoney(s.up)}`).join("; ")}.`}
          >
            {sens.map((s) => {
              const spec = leverByKey[s.key];
              const none = Math.abs(s.down) < 50 && Math.abs(s.up) < 50;
              const bar = (delta: number, dir: "down" | "up") => {
                const w = (Math.abs(delta) / maxSwing) * 50;
                const side = delta >= 0 ? "right" : "left";
                return <span className={`zl-bar is-${dir} is-${side}`} style={{ width: `${w}%` }} />;
              };
              return (
                <li key={s.key} className={none ? "is-none" : ""}>
                  <span className="zl-bar-label">{spec.short}</span>
                  <span className="zl-bar-track" aria-hidden="true">
                    {bar(s.down, "down")}
                    {bar(s.up, "up")}
                    <span className="zl-bar-axis" />
                  </span>
                  <span className="zl-bar-value">
                    {none ? "no effect" : `${signedMoney(s.down)} / ${signedMoney(s.up)}`}
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="zl-sub-note">Monthly profit change per 10% move. Biggest first.</p>
        </section>

        <section className="zl-pilot" aria-labelledby="zl-pilot-title">
          <div className="zl-sub-head">
            <h4 id="zl-pilot-title">Then prove it small.</h4>
          </div>
          <button type="button" className="zl-pilot-btn" aria-pressed={pilotOn} onClick={() => setPilotOn((v) => !v)}>
            {pilotOn ? "Hide the pilot" : "Pilot it"}
          </button>
          <div className="zl-pilot-out" aria-live={playing ? "off" : "polite"}>
            {pilotOn ? (
              <>
                <p className="zl-pilot-lever">
                  Best testable lever: <strong>{leverByKey[pilot.lever].short}</strong>
                  {pilot.gain > 0 ? <span> ({signedMoney(pilot.gain)} a month at 10%)</span> : null}
                </p>
                {pilot.note ? <p className="zl-pilot-note">{pilot.note}</p> : null}
                <p className="zl-pilot-plan">{pilot.plan}</p>
              </>
            ) : (
              <p className="zl-pilot-empty">Picks the best lever a one-zone pilot can test and writes the plan.</p>
            )}
          </div>
        </section>
      </div>
    </DemoTile>
  );
}
