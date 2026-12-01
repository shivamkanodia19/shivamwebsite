import { motion } from "framer-motion";
import { StatusStamp, Tile } from "@/components/board";
import "./matic-demos.css";

type Rule = { name: string; body: string };
type Step = { name: string; body: string };

/** "Three rules run before any model." Light tile: a picture, not a demo. */
export function GateTile({ rules }: { rules: Rule[] }) {
  return (
    <Tile span={{ lg: 4, md: 6 }} className="mt-tile">
      <p className="kicker kicker-accent">The safety gate</p>
      <h3 className="mt-title">Three rules run before any model.</h3>
      <ol className="mt-rules">
        {rules.map((rule, i) => (
          <li key={rule.name}>
            <span className="mt-num">{String(i + 1).padStart(2, "0")}</span>
            <span>
              <b>{rule.name}</b>
              {rule.body}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-foot mt-foot-warn">If any rule fires: no draft, straight to the clinician.</p>
    </Tile>
  );
}

/** "Retrieve, don't dump": paired bars, scaled to the reported results. */
export function RetrievalTile() {
  const bars = [
    { name: "Latency", after: 36, delta: "64% lower" },
    { name: "Token cost", after: 18, delta: "82% lower" },
  ];
  return (
    <Tile span={{ lg: 4, md: 6 }} className="mt-tile">
      <div className="mt-head-row">
        <p className="kicker kicker-accent">Retrieve, don&apos;t dump</p>
        <StatusStamp status="REPORTED" />
      </div>
      <h3 className="mt-title">The model only needs the sections a request touches.</h3>
      <div className="mt-bars" role="img" aria-label="Retrieval versus full-chart prompts: latency 64% lower, token cost 82% lower. Full chart is indexed at 100.">
        {bars.map((bar) => (
          <div key={bar.name} className="mt-bar-group">
            <p className="mt-bar-name"><span>{bar.name}</span><b>{bar.delta}</b></p>
            <div className="mt-bar-row">
              <span className="mt-bar-key">Full chart</span>
              <span className="mt-bar-track"><span className="mt-bar mt-bar-before" style={{ width: "100%" }} /></span>
            </div>
            <div className="mt-bar-row">
              <span className="mt-bar-key">Retrieval</span>
              <span className="mt-bar-track">
                <motion.span
                  className="mt-bar mt-bar-after"
                  initial={{ width: "100%" }}
                  whileInView={{ width: `${bar.after}%` }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
                />
              </span>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-foot">Bar lengths scaled to the reported results. Smaller context also makes each draft easier to check against its sources.</p>
    </Tile>
  );
}

/** Exactly-once write-back sequence. */
export function WriteBackTile({ steps }: { steps: Step[] }) {
  return (
    <Tile span={{ lg: 4, md: 6 }} className="mt-tile">
      <p className="kicker kicker-accent">Exactly-once write-back</p>
      <h3 className="mt-title">Nothing is marked sent until it&apos;s confirmed.</h3>
      <ol className="mt-seq">
        {steps.map((step, i) => (
          <li key={step.name}>
            <span className="mt-seq-dot" aria-hidden="true">{i + 1}</span>
            <span>
              <b>{step.name}</b>
              {step.body}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-foot">A double-click or restart can&apos;t double-message a patient, and nothing is marked sent until a read-back confirms it landed.</p>
    </Tile>
  );
}

/** Process strip: dots on a line, no cards. */
export function ShippingStrip({ stops }: { stops: { label: string; status?: string }[] }) {
  return (
    <ol className="mt-strip" aria-label="How PulseMatic went from discovery to physician testing">
      {stops.map((stop) => (
        <li key={stop.label} className={stop.status ? "is-milestone" : ""}>
          <span className="mt-strip-dot" aria-hidden="true" />
          <span className="mt-strip-label">{stop.label}</span>
        </li>
      ))}
    </ol>
  );
}
