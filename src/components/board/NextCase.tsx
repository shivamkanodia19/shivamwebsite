import { CaseLink, type CaseProjectId } from "@/components/CaseLink";
import "./board.css";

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
    <CaseLink projectId={projectId} to={to} className={`next-case co-${projectId}`} aria-label={`Next: ${name}`}>
      <span className="kicker kicker-on-dark">{label}</span>
      <span className="next-case-name">{name}</span>
      {line ? <span className="next-case-line">{line}</span> : null}
      <span className="next-case-arrow" aria-hidden="true">→</span>
    </CaseLink>
  );
}
