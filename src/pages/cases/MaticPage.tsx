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
        problem="Physicians lose hours to refill requests, lab results and chart updates."
        did="Led the build of PulseMatic, from talking to physicians through integration into Provider AI. It drafts the reply, and a physician approves every message."
        result="In testing, physicians approved 90% of drafts on the first pass. We project it gives each of them about 90 minutes back a day."
        tools="Python, Google ADK, Vertex AI, RAG, Cloud Run, Firestore"
      />

      <TryFirst lead="Raise the potassium and see when the draft stops.">
        <Board>
          <InboxSimulator />
        </Board>
      </TryFirst>

      <Chapter id="safety" title="Safety rules run first">
        <p>
          If a result looks dangerous, a clinician sees it before any AI does. For everything else, the model reads only the parts of the chart it
          needs. That made it 64% faster and 82% cheaper than sending the full chart.
        </p>
      </Chapter>

      <Chapter id="redesign" title="One patient at a time" visual={<PanelsToPeople />}>
        <p>Our first version went lab by lab, and physicians pushed back. We rebuilt it around the patient, so their job went from writing messages to approving them.</p>
      </Chapter>

      <NextCase projectId="legends" to="/work/legends" name="Legends Global" line="Pricing and menus for AT&T Stadium." />
    </CaseLayout>
  );
}
