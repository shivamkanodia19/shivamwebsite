import { CompareSlider, StatusStamp } from "@/components/board";
import { beforeSources, pipeline, proposedRules } from "@/data/cases/clinicalhours";
import "./clinicalhours-demos.css";

/* Converging curves from each source chip to the coordinator. Drawn in a 100 x 100 box stretched to fit. */
const SOURCE_Y = [10, 30, 50, 70, 90];
const tangle = SOURCE_Y.map((y, i) => `M0,${y} C 40,${y + (i % 2 ? -24 : 24)} 60,${50 + (i - 2) * 6} 100,${50 + (i - 2) * 4}`);

/** Before: five channels, one person stitching them together by hand. */
export function DeskBefore() {
  return (
    <div className="chd chd-before">
      <p className="chd-head">Before · manual coordination</p>
      <div className="chd-tangle">
        <ul className="chd-sources">
          {beforeSources.map((source) => (
            <li key={source}>{source}</li>
          ))}
        </ul>
        <span className="chd-lines" aria-hidden="true">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            {tangle.map((d) => (
              <path key={d} d={d} vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
        </span>
        <span className="chd-down" aria-hidden="true">
          ↓
        </span>
        <div className="chd-coord">
          <strong>Coordinator</strong>
          <span>every step, by hand</span>
        </div>
      </div>
      <p className="chd-aside">Recruiting ran on email threads and spreadsheets, stitched together by hand.</p>
    </div>
  );
}

/** After: one role-based workflow. Shipped stages are solid; proposed and in-development items stay dashed. */
export function DeskAfter() {
  return (
    <div className="chd chd-after">
      <div className="chd-headrow">
        <p className="chd-head chd-head-accent">After · one role-based workflow</p>
        <p className="chd-where">BCS Free Health Clinic moved its full program here</p>
      </div>
      <ol className="chd-stages">
        {pipeline.map((stage) => (
          <li key={stage.id} className={`chd-stage chd-stage-${stage.portal}`}>
            <span className="chd-portal">{stage.portal === "student" ? "Student portal" : "Admin portal"}</span>
            <strong>{stage.label}</strong>
            <span className="chd-sub">{stage.sub}</span>
          </li>
        ))}
      </ol>
      <div className="chd-extras">
        <div className="chd-chip chd-chip-csv">
          <strong>CSV import</strong>
          <span>existing volunteers</span>
        </div>
        <div className="chd-chip chd-chip-dev">
          <strong>AI credential check</strong>
          <StatusStamp status="IN DEVELOPMENT" dashed />
        </div>
      </div>
      <div className="chd-proposed">
        <div className="chd-proposed-head">
          <p>Proposed automations (next) · trigger → condition → action</p>
          <StatusStamp status="PROPOSED" dashed />
        </div>
        <ul>
          {proposedRules.map((rule) => (
            <li key={rule.trigger}>
              <span>{rule.trigger}</span>
              <span>→ {rule.condition}</span>
              <span>→ {rule.action}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** FIG. 02 body: the clinic's manual desk and the ClinicalHours volunteer desk in one frame, compared with a drag handle. */
export function DeskCompare() {
  return (
    <div className="chd-wrap" role="group" aria-label="The volunteer desk, before and after ClinicalHours">
      <CompareSlider
        label="Compare the manual volunteer desk with the ClinicalHours volunteer desk"
        before={{ label: "Before", detail: "email threads and spreadsheets", content: <DeskBefore /> }}
        after={{ label: "After", detail: "one recruiting path", content: <DeskAfter /> }}
      />
    </div>
  );
}
