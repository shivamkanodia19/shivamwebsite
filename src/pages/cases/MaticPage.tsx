import { TrackedLink } from "@/analytics/TrackedLink";
import { Board, CaseBrief, CaseCover, CaseLayout, Chapter, NextCase, TryFirst } from "@/components/board";
import { InboxSimulator } from "@/components/demos/matic/InboxSimulator";
import { PanelsToPeople } from "@/components/demos/matic/PanelsToPeople";
import { caseStudies } from "@/data/caseStudies";
import "./matic.css";

const study = caseStudies.matic;

export function MaticPage() {
  return (
    <CaseLayout accent="matic" current="matic" title="Matic, PulseMatic case study | Shivam Kanodia">
      <div className="mc-cover">
        <CaseCover
          logo={{ src: study.logo, alt: "Matic logo", invert: true }}
          role={study.role}
          when={`${study.when}, ${study.place}`}
          thesis="An AI inbox for physicians."
          actions={
            <TrackedLink
              href={study.site}
              target="_blank"
              rel="noopener noreferrer"
              tracking={{ eventName: "element_clicked", properties: { element_id: "case-matic-site", label: "Matic site", section_id: "work", destination_type: "external" } }}
            >
              {study.siteLabel} <span className="arr arr-ne" aria-hidden="true">↗</span>
            </TrackedLink>
          }
        />
      </div>

      <CaseBrief
        did="Led the build of PulseMatic, which drafts replies to lab results, refill requests and chart updates. A physician approves every one."
        result="In testing, physicians approved 90% of drafts on the first pass. We project it gives each of them about 90 minutes back a day."
        tools="Python, Google ADK, Vertex AI, RAG, Cloud Run, Firestore"
      />

      <TryFirst lead="Raise the potassium and see when the draft stops.">
        <Board>
          <InboxSimulator />
        </Board>
      </TryFirst>

      <Chapter id="redesign" title="The console" visual={<PanelsToPeople />}>
        <p>Redesigned around the patient, with each person's results, trends and draft in one view.</p>
      </Chapter>

      <NextCase projectId="legends" to="/work/legends" name="Legends Global" line="F&B pricing analysis at AT&T Stadium." />
    </CaseLayout>
  );
}
