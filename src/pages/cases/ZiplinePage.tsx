import { TrackedLink } from "@/analytics/TrackedLink";
import {
  Board,
  CaseCover,
  CaseLayout,
  Chapter,
  DecisionTable,
  NextCase,
  NotClaiming,
  StackLine,
  Tile,
  TryFirst,
} from "@/components/board";
import { FlightPath } from "@/components/demos/zipline/FlightPath";
import { LeverDemo } from "@/components/demos/zipline/LeverDemo";
import { ELASTICITY, ORDERS_PER_MERCHANT, REF_PRICE } from "@/components/demos/zipline/model";
import { caseStudies } from "@/data/caseStudies";
import {
  ziplineCompanyLine,
  ziplineDecisions,
  ziplineFacts,
  ziplineMeta,
  ziplineNotClaiming,
  ziplineStack,
} from "@/data/cases/zipline";
import "./zipline.css";

/* Not a case study: no project claims. The framework is "how I think about it", never Zipline data. */

const study = caseStudies.zipline;

export function ZiplinePage() {
  return (
    <CaseLayout accent="zipline" current="zipline" title="Zipline, incoming | Shivam Kanodia">
      <div className="zp-cover">
        <CaseCover
          tone="tint"
          logo={{ src: study.logo, alt: "Zipline logo", square: true }}
          meta={ziplineMeta}
          thesis="Next: commercial operations for drone delivery in Austin."
          lede={<>{ziplineCompanyLine} I join its Commercial Operations team in Austin in spring 2027. I haven't started yet, so this page is how I'd think about the job.</>}
          stamp="Starts Spring 2027"
          actions={
            <TrackedLink
              href={study.site}
              target="_blank"
              rel="noopener noreferrer"
              className="zp-site"
              tracking={{ eventName: "element_clicked", properties: { element_id: "case-zipline-site", label: "Zipline site", section_id: "work", destination_type: "external" } }}
            >
              {study.siteLabel} <span aria-hidden="true">↗</span>
            </TrackedLink>
          }
          aside={
            <div className="zp-role">
              <FlightPath />
              <dl className="zp-facts">
                {ziplineFacts.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          }
        />
      </div>

      <TryFirst lead="Same driver tree, illustrative numbers. Move one lever and watch where it lands.">
        <Board>
            <LeverDemo />
          </Board>
      </TryFirst>

      <Chapter
        id="prove"
        kicker="If I were starting tomorrow"
        title="Prove it small, then scale."
        visual={<DecisionTable rows={ziplineDecisions} headers={["The call I'd make", "What I'd give up", "Why"]} />}
      >
        <p>The tree tells you where to look. Then test it: one zone, a few weeks, one KPI picked in advance, a matched control.</p>
      </Chapter>

      <div className="zp-closing">
        <NotClaiming items={ziplineNotClaiming} />
        <StackLine label="Skills I'd bring" items={ziplineStack} />
      </div>

      <NextCase projectId="matic" to="/work/matic" name="Matic" line="An AI inbox that drafts replies. A physician approves each one." />
    </CaseLayout>
  );
}
