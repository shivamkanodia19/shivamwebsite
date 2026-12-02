import { useRef, useState } from "react";
import { useAutoplay } from "@/components/board";
import { CompareSlider } from "@/components/board";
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

function ConsoleBar({ version, note }: { version: string; note: string }) {
  return (
    <div className="pp-bar" aria-hidden="true">
      <span className="pp-dots"><i /><i /><i /></span>
      <span className="pp-bar-name">Clinician console · {version}</span>
      <span className="pp-bar-note">{note}</span>
    </div>
  );
}

/** v1: one lab, one message. Twelve identical rows, each with its own draft button. */
export function ConsoleBefore() {
  return (
    <div className="pp-win pp-before">
      <ConsoleBar version="v1" note="lab by lab" />
      <div className="pp-win-body">
        <p className="pp-pane-label">Inbox · one row per result</p>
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
    </div>
  );
}

/** v2: grouped by patient, abnormal first, three panes. Pick a patient to see their results. */
export function ConsoleAfter() {
  const sorted = [...PATIENTS].sort((a, b) => abnormal(b) - abnormal(a));
  const [active, setActive] = useState("A");
  const patient = PATIENTS.find((p) => p.id === active) ?? PATIENTS[0];
  const ref = useRef<HTMLDivElement>(null);
  // Autoplay: walk the patient list top to bottom until someone picks one.
  const { playing } = useAutoplay(ref, 2400, () => {
    const i = sorted.findIndex((p) => p.id === active);
    setActive(sorted[(i + 1) % sorted.length].id);
  });

  return (
    <div ref={ref} className="pp-win pp-after">
      <ConsoleBar version="v2" note="patient by patient" />
      <div className="pp-win-body">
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
          <div className="pp-results" aria-live={playing ? "off" : "polite"}>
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

/** FIG. 02 body: v1 lab-by-lab list and v2 patient-by-patient console in one frame, compared with a drag handle. */
export function PanelsToPeople() {
  return (
    <div className="pp" role="group" aria-label="Before and after: the clinician console">
      <p className="sr-only">
        Before: twelve identical lab rows, each with its own draft button, so twelve items meant twelve separate messages. After: a three-pane console grouped by patient, abnormal patients first, so the same twelve items become four patients reviewed one at a time.
      </p>
      <CompareSlider
        label="Compare the lab-by-lab console with the patient-by-patient console"
        before={{ label: "Before", detail: "v1 · lab by lab", content: <ConsoleBefore /> }}
        after={{ label: "After", detail: "v2 · patient by patient", content: <ConsoleAfter /> }}
      />
      <p className="pp-note">
        <span>v1 → v2</span> rebuilt after physician and team review
      </p>
    </div>
  );
}
