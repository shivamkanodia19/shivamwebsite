import type { ReactNode } from "react";

export type FlowStep = { label: string; sub?: string; tone?: "default" | "hot" | "muted" };

/**
 * One light row of steps joined by a wire. Stands in for a full diagram when the
 * point is only the order things happen in. Hover (or focus within) runs a pulse down the wire.
 */
export function FlowLine({ steps, label, caption }: { steps: FlowStep[]; label: string; caption?: ReactNode }) {
  return (
    <figure className="flowline" role="img" aria-label={`${label}: ${steps.map((s) => s.label).join(", then ")}`}>
      <ol aria-hidden="true">
        {steps.map((step, index) => (
          <li key={step.label} className={`flow-step flow-${step.tone ?? "default"}`} style={{ "--i": index } as React.CSSProperties}>
            <i />
            <strong>{step.label}</strong>
            {step.sub ? <span>{step.sub}</span> : null}
          </li>
        ))}
      </ol>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
