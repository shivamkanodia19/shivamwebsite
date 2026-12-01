import { useState } from "react";
import "./matic-demos.css";

// SYNTHETIC: 12 illustrative lab items across 4 made-up patients. Not real data.
type Result = { panel: string; flag?: "H" | "L" };
type Patient = { id: string; name: string; results: Result[]; summary: string; spark: number[] };

const PATIENTS: Patient[] = [
  {
    id: "A",
    name: "Patient A",
    results: [{ panel: "Lipid", flag: "H" }, { panel: "CMP", flag: "H" }, { panel: "A1c", flag: "H" }],
    summary: "Three results above range; A1c and LDL both up since the last panel.",
    spark: [6, 5, 7, 8, 7, 10],
  },
  {
    id: "B",
    name: "Patient B",
    results: [{ panel: "CBC" }, { panel: "TSH", flag: "L" }, { panel: "Potassium" }],
    summary: "TSH slightly low; CBC and potassium normal.",
    spark: [7, 7, 6, 6, 5, 4],
  },
  {
    id: "C",
    name: "Patient C",
    results: [{ panel: "Lipid" }, { panel: "CMP" }, { panel: "CBC" }],
    summary: "All three results normal and steady.",
    spark: [5, 6, 5, 5, 6, 5],
  },
  {
    id: "D",
    name: "Patient D",
    results: [{ panel: "A1c" }, { panel: "TSH" }, { panel: "CMP" }],
    summary: "All three results normal; A1c improving.",
    spark: [9, 8, 8, 7, 6, 6],
  },
];

const BEFORE_ROWS = [
  "Lipid · Patient A", "CBC · Patient B", "CMP · Patient A", "Lipid · Patient C", "TSH · Patient B", "A1c · Patient D",
  "CMP · Patient C", "A1c · Patient A", "Potassium · Patient B", "TSH · Patient D", "CBC · Patient C", "CMP · Patient D",
];

function abnormal(p: Patient) {
  return p.results.filter((r) => r.flag).length;
}

function Spark({ values }: { values: number[] }) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 100},${28 - ((v - min) / (max - min || 1)) * 24}`).join(" ");
  return (
    <svg viewBox="0 0 100 32" className="pp-spark" aria-hidden="true" preserveAspectRatio="none">
      <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** FIG. 02 body: v1 lab-by-lab list vs. v2 patient-by-patient three-pane console. */
export function PanelsToPeople() {
  const sorted = [...PATIENTS].sort((a, b) => abnormal(b) - abnormal(a));
  const [active, setActive] = useState("A");
  const patient = PATIENTS.find((p) => p.id === active) ?? PATIENTS[0];

  return (
    <div className="pp" role="group" aria-label="Before and after: the clinician console">
      <p className="sr-only">
        Before: twelve identical lab rows, each with its own draft button, so twelve items meant twelve separate messages. After: a three-pane console grouped by patient, abnormal patients first, so the same twelve items become four patients reviewed one at a time.
      </p>
      <div className="pp-col pp-before" aria-hidden="true">
        <p className="pp-label"><span>Before · v1</span><span>lab by lab</span></p>
        <ul className="pp-rows">
          {BEFORE_ROWS.map((row) => (
            <li key={row}>
              <span>{row}</span>
              <span className="pp-draft">Draft</span>
            </li>
          ))}
        </ul>
        <p className="pp-foot">12 items → 12 messages</p>
      </div>

      <div className="pp-arrow" aria-hidden="true">
        <span>after physician and team review</span>
        <svg viewBox="0 0 40 16" width="40" height="16"><path d="M0 8h36M30 2l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
      </div>

      <div className="pp-col pp-after">
        <p className="pp-label"><span>After · v2</span><span>patient by patient</span></p>
        <div className="pp-console">
          <ul className="pp-patients" aria-label="Patients, abnormal first">
            {sorted.map((p) => {
              const n = abnormal(p);
              return (
                <li key={p.id}>
                  <button type="button" aria-pressed={p.id === active} className={n ? "has-abn" : ""} onClick={() => setActive(p.id)}>
                    <b>{p.id}</b>
                    <span>{n ? `${n} abnormal` : "routine"}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="pp-results" aria-live="polite">
            <p className="pp-pane-label">{patient.name} · grouped results</p>
            <ul>
              {patient.results.map((r) => (
                <li key={r.panel} className={r.flag ? "is-abn" : ""}>
                  <span>{r.panel}</span>
                  <span className="pp-flag">{r.flag ?? "ok"}</span>
                </li>
              ))}
            </ul>
            <p className="pp-summary">{patient.summary}</p>
            <div className="pp-actions" aria-hidden="true">
              <span>Approve</span><span>Edit</span><span>Flag</span><span>Dismiss</span>
            </div>
          </div>
          <div className="pp-chart" aria-hidden="true">
            <p className="pp-pane-label">Chart</p>
            {patient.results.map((r, i) => (
              <div key={r.panel} className={`pp-chart-row ${r.flag ? "is-abn" : ""}`}>
                <span>{r.panel}</span>
                <Spark values={[...patient.spark.slice(i), ...patient.spark.slice(0, i)]} />
              </div>
            ))}
          </div>
        </div>
        <p className="pp-foot">12 items → 4 patients</p>
      </div>
    </div>
  );
}
