import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Segmented } from "@/components/board";
import { beforeSources, pipeline, proposedRules } from "@/data/cases/clinicalhours";
import "./clinicalhours-demos.css";

type View = "both" | "before" | "after";

const NODE_W = 150;
const NODE_GAP = 20;
const ROW_Y = 404;
const NODE_H = 92;

const nodeX = (i: number) => i * (NODE_W + NODE_GAP);

/** Greedy word wrap for SVG labels (keeps text at real size instead of shrinking it). */
function wrap(text: string, max = 18) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > max && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

const SRC_W = 160;
const SRC_H = 34;
const sourcePos = [30, 70, 110, 150, 190].map((y) => ({ x: 10, y }));
const COORD = { x: 470, y: 82, w: 190, h: 66 };
const targets = [140, 96, 132, 104, 120];

/* tangled edges: each source to the coordinator along crossing curves, plus side channels between sources */
const tangle = [
  ...sourcePos.map((p, i) => {
    const cy = p.y + SRC_H / 2;
    const ty = targets[i];
    const bend = i % 2 ? -46 : 46;
    return { d: `M${p.x + SRC_W},${cy} C 280,${cy + bend} 360,${ty - bend * 1.2} ${COORD.x},${ty}`, arrow: true };
  }),
  { d: "M170,47 C 240,62 240,152 170,167", arrow: false },
  { d: "M170,87 C 226,104 226,190 170,207", arrow: false },
  { d: "M170,127 C 214,118 214,58 170,47", arrow: false },
];

const description =
  "Before: email threads, spreadsheets, a calendar, PDF forms and text threads all run through one coordinator by hand. " +
  "After: one role-based workflow. Students join a waitlist or apply without an account, then the clinic moves them through review with full applicant history, interviews synced to its calendar, onboarding with templated email by position, a volunteer schedule, and tracked hours. " +
  "A CSV import brings in existing volunteers. Proposed, not built: trigger, condition, action automations that route complete applications to review, remind after 2 weeks of incomplete onboarding, and send monthly evaluations. An AI credential check is in development.";

export function BeforeAfterFlow() {
  const [view, setView] = useState<View>("both");
  const reduced = useReducedMotion() ?? false;
  const dimBefore = view === "after";
  const dimAfter = view === "before";

  return (
    <div className="chf">
      <div className="chf-controls">
        <Segmented<View>
          light
          label="Highlight"
          options={[
            { value: "both", label: "Both" },
            { value: "before", label: "Before" },
            { value: "after", label: "After" },
          ]}
          value={view}
          onChange={setView}
        />
      </div>

      {/* Desktop: one SVG. */}
      <svg className="chf-svg" viewBox="0 0 1000 604" role="img" aria-labelledby="chf-title chf-desc">
        <title id="chf-title">The volunteer desk, before and after ClinicalHours</title>
        <desc id="chf-desc">{description}</desc>
        <defs>
          <marker id="chf-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" className="chf-arrowhead" />
          </marker>
          <marker id="chf-arrow-muted" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" className="chf-arrowhead-muted" />
          </marker>
        </defs>

        {/* ---------- BEFORE ---------- */}
        <g className={`chf-before ${dimBefore ? "is-dim" : ""}`}>
          <text x={0} y={16} className="chf-section">BEFORE · MANUAL COORDINATION</text>
          {tangle.map((edge) => (
            <path key={edge.d} d={edge.d} className="chf-tangle" markerEnd={edge.arrow ? "url(#chf-arrow-muted)" : undefined} />
          ))}
          {beforeSources.map((label, i) => (
            <g key={label}>
              <rect x={sourcePos[i].x} y={sourcePos[i].y} width={SRC_W} height={SRC_H} rx={9} className="chf-src" />
              <text x={sourcePos[i].x + SRC_W / 2} y={sourcePos[i].y + 22} className="chf-src-label" textAnchor="middle">
                {label}
              </text>
            </g>
          ))}
          <rect x={COORD.x} y={COORD.y} width={COORD.w} height={COORD.h} rx={12} className="chf-coord" />
          <text x={COORD.x + 18} y={COORD.y + 28} className="chf-node-label">Coordinator</text>
          <text x={COORD.x + 18} y={COORD.y + 48} className="chf-node-sub">every step, by hand</text>
          <text x={710} y={100} className="chf-aside">Recruiting ran on email threads</text>
          <text x={710} y={122} className="chf-aside">and spreadsheets, stitched together</text>
          <text x={710} y={144} className="chf-aside">by hand.</text>
        </g>

        <line x1={0} x2={1000} y1={234} y2={234} className="chf-divider" />

        {/* ---------- AFTER ---------- */}
        <g className={`chf-after ${dimAfter ? "is-dim" : ""}`}>
          <text x={0} y={266} className="chf-section chf-section-accent">AFTER · ONE ROLE-BASED WORKFLOW</text>
          <text x={1000} y={266} className="chf-section chf-section-accent" textAnchor="end">
            BCS Free Health Clinic moved its full program here
          </text>

          {/* proposed automations */}
          <g className="chf-proposed">
            <rect x={160} y={284} width={680} height={92} rx={12} className="chf-proposed-box" />
            <text x={176} y={305} className="chf-proposed-head">PROPOSED AUTOMATIONS (NEXT) · TRIGGER → CONDITION → ACTION</text>
            {proposedRules.map((rule, i) => {
              const rx = 176 + i * 222;
              return (
                <g key={rule.trigger}>
                  <text x={rx} y={330} className="chf-rule">{rule.trigger}</text>
                  <text x={rx} y={348} className="chf-rule chf-rule-muted">→ {rule.condition}</text>
                  <text x={rx} y={366} className="chf-rule chf-rule-muted">→ {rule.action}</text>
                </g>
              );
            })}
            <line x1={nodeX(1) + NODE_W / 2} x2={nodeX(1) + NODE_W / 2} y1={376} y2={ROW_Y - 2} className="chf-dashed" />
          </g>

          {/* pipeline edges */}
          {pipeline.slice(0, -1).map((stage, i) => (
            <motion.line
              key={stage.id}
              x1={nodeX(i) + NODE_W}
              x2={nodeX(i + 1) - 2}
              y1={ROW_Y + NODE_H / 2}
              y2={ROW_Y + NODE_H / 2}
              className="chf-flow"
              markerEnd="url(#chf-arrow)"
              initial={reduced ? false : { pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.35, delay: 0.25 + i * 0.18 }}
            />
          ))}

          {/* pipeline nodes */}
          {pipeline.map((stage, i) => {
            const x = nodeX(i);
            const subLines = wrap(stage.sub, 19);
            return (
              <g key={stage.id} className={`chf-stage chf-stage-${stage.portal}`}>
                <rect x={x} y={ROW_Y} width={NODE_W} height={NODE_H} rx={12} />
                <text x={x + 14} y={ROW_Y + 22} className="chf-portal">
                  {stage.portal === "student" ? "STUDENT PORTAL" : "ADMIN PORTAL"}
                </text>
                <text x={x + 14} y={ROW_Y + 45} className="chf-node-label">{stage.label}</text>
                {subLines.map((line, li) => (
                  <text key={line} x={x + 14} y={ROW_Y + 65 + li * 16} className="chf-node-sub">
                    {line}
                  </text>
                ))}
              </g>
            );
          })}

          {/* in development + input */}
          <line x1={nodeX(3) + NODE_W / 2} x2={nodeX(3) + NODE_W / 2} y1={ROW_Y + NODE_H} y2={530} className="chf-dashed" />
          <rect x={nodeX(3) - 12} y={530} width={NODE_W + 12} height={62} rx={12} className="chf-dev" />
          <text x={nodeX(3) + 2} y={552} className="chf-portal">IN DEVELOPMENT</text>
          <text x={nodeX(3) + 2} y={576} className="chf-node-label chf-node-label-sm chf-node-label-muted">AI credential check</text>

          <line x1={nodeX(4) + NODE_W / 2} x2={nodeX(4) + NODE_W / 2} y1={530} y2={ROW_Y + NODE_H + 2} className="chf-input" markerEnd="url(#chf-arrow)" />
          <rect x={nodeX(4)} y={530} width={NODE_W + 12} height={62} rx={12} className="chf-csv" />
          <text x={nodeX(4) + 14} y={554} className="chf-node-label chf-node-label-sm">CSV import</text>
          <text x={nodeX(4) + 14} y={574} className="chf-node-sub">existing volunteers</text>
        </g>
      </svg>

      {/* Narrow screens: the same content as stacked lists, so nothing shrinks or scrolls sideways. */}
      <div className="chf-list">
        <section className={`chf-list-before ${dimBefore ? "is-dim" : ""}`}>
          <p className="chf-list-head">Before · manual coordination</p>
          <ul className="chf-chips">
            {beforeSources.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <p className="chf-list-coord">
            <span aria-hidden="true">↓</span> One coordinator, every step by hand
          </p>
        </section>
        <section className={`chf-list-after ${dimAfter ? "is-dim" : ""}`}>
          <p className="chf-list-head chf-list-head-accent">After · one role-based workflow</p>
          <ol className="chf-steps">
            {pipeline.map((stage) => (
              <li key={stage.id} className={`chf-step chf-step-${stage.portal}`}>
                <span className="chf-portal-tag">{stage.portal === "student" ? "Student portal" : "Admin portal"}</span>
                <strong>{stage.label}</strong>
                <span>{stage.sub}</span>
              </li>
            ))}
          </ol>
          <p className="chf-list-note">CSV import brings in existing volunteers. AI credential check: in development.</p>
          <div className="chf-list-proposed">
            <p className="chf-list-head">Proposed automations (next)</p>
            <ul>
              {proposedRules.map((r) => (
                <li key={r.trigger}>
                  {r.trigger} → {r.condition} → {r.action}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
