import { CaseLink, type CaseProjectId } from "@/components/CaseLink";
import "./board.css";

/** The page turns this color as the link to the next case arrives, so one case runs into the next. */
const pageColor: Partial<Record<CaseProjectId, string>> = { matic: "#E4ECF9", legends: "#ECECE9", clinicalhours: "#FAE8E4" };

type NextCaseProps = {
  projectId: CaseProjectId;
  to: string;
  /** "Legends Global" (accessible name becomes "Next: Legends Global") */
  name: string;
  /** one line under the name */
  line?: string;
  label?: string;
};

/** Full-width dark footer link to the next case. */
export function NextCase({ projectId, to, name, line, label = "Next case" }: NextCaseProps) {
  return (
    <CaseLink projectId={projectId} to={to} className={`next-case co-${projectId}`} aria-label={`Next: ${name}`} data-page={pageColor[projectId]}>
      <span className="kicker kicker-on-dark">{label}</span>
      <span className="next-case-name">{name}</span>
      {line ? <span className="next-case-line">{line}</span> : null}
      <span className="next-case-arrow" aria-hidden="true">→</span>
    </CaseLink>
  );
}
