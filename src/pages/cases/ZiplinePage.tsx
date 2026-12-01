import { TrackedLink } from "@/analytics/TrackedLink";
import {
  Board,
  CaseCover,
  CaseLayout,
  Chapter,
  ChapterNav,
  DecisionTable,
  Figure,
  NextCase,
  NotClaiming,
  PullQuote,
  StackLine,
  SystemMap,
  Tile,
  tileProps,
} from "@/components/board";
import { CaseLink } from "@/components/CaseLink";
import { FlightPath } from "@/components/demos/zipline/FlightPath";
import { LeverDemo } from "@/components/demos/zipline/LeverDemo";
import { ELASTICITY, ORDERS_PER_MERCHANT, REF_PRICE } from "@/components/demos/zipline/model";
import { caseStudies } from "@/data/caseStudies";
import {
  kpiTree,
  methodSteps,
  sameFirstMove,
  ziplineChapters,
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
          lede={<>{ziplineCompanyLine} I join its Commercial Operations team in Austin this spring. I haven't started yet, so this page is how I'd think about the job.</>}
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

      <ChapterNav items={ziplineChapters} />

      {/* 01 */}
      <Chapter
        id="walking-in"
        number="01"
        title="What I'm walking in with."
        visual={
          <Board>
            <Tile span={12} tone="paper" className="zp-quote">
              <PullQuote cite="Step one, every time">Name the problem first. Then find what drives it.</PullQuote>
            </Tile>
            {sameFirstMove.map((item) => (
              <CaseLink key={item.projectId} projectId={item.projectId} to={item.to} {...tileProps({ span: { lg: 4, md: 6 }, lift: true, className: "zp-move" })}>
                <p className="kicker kicker-accent">{item.company}</p>
                <h3 className="zp-move-q">{item.question}</h3>
                <p className="zp-move-line">{item.line}</p>
                <span className="zp-move-cta">
                  Read the case <span aria-hidden="true">→</span>
                </span>
              </CaseLink>
            ))}
          </Board>
        }
      >
        <p>Every job this year started the same way: find the real problem before building anything.</p>
        <p>For delivery, that means more orders, more merchants or cheaper deliveries. Then I'd test it small.</p>
      </Chapter>

      {/* 02 */}
      <Chapter
        id="framework"
        number="02"
        title="How I think about growing a delivery business."
        visual={
          <Board>
            <Figure
              span={12}
              number="01"
              label="MY FRAMEWORK"
              title="A KPI tree for a delivery business"
              description="My framework, not Zipline data."
              badge="illustrative"
              legend={[
                { label: "drives (multiply or subtract)", kind: "solid" },
                { label: "caps (sets a ceiling)", kind: "dashed" },
                { label: "grow demand", kind: "dot", color: "var(--series-units)" },
                { label: "grow supply", kind: "dot", color: "var(--clinical-text)" },
                { label: "improve economics", kind: "dot", color: "var(--zipline-text)" },
              ]}
            >
              <SystemMap config={kpiTree} filters />
            </Figure>
            <Tile span={12} tone="white" className="zp-method">
              <p className="kicker kicker-accent">The method, in four steps</p>
              <ol className="zp-steps">
                {methodSteps.map((s) => (
                  <li key={s.n}>
                    <span className="zp-step-n" aria-hidden="true">{s.n}</span>
                    <h3>{s.title}</h3>
                    <p>{s.body}</p>
                  </li>
                ))}
              </ol>
            </Tile>
          </Board>
        }
      >
        <p>Delivery makes money when enough orders clear their margin and cover fixed costs. Orders stop at whichever runs out first: demand or merchants.</p>
        <p>The tree tells you which one is the bottleneck before you spend money on the wrong thing.</p>
      </Chapter>

      {/* 03 */}
      <Chapter
        id="try"
        number="03"
        title="Move a lever."
        visual={
          <Board>
            <LeverDemo />
            <Tile span={{ lg: 7, md: 6 }} tone="white" className="zp-math">
              <p className="kicker kicker-accent">The model, in one line</p>
              <p className="zp-formula">
                <span>profit</span> = min(<span>demand</span>, <span>supply</span>) × (<span>revenue</span> - <span>variable cost</span>) - <span>fixed costs</span>
              </p>
              <ul className="zp-math-notes">
                <li>Demand = customers × orders per customer, adjusted for price with a made-up elasticity of {ELASTICITY.toFixed(1)} from ${REF_PRICE} an order.</li>
                <li>Supply = merchants × {ORDERS_PER_MERCHANT} orders a month each. The cap is made up.</li>
                <li>Simple on purpose. A real model adds zones, time of day and site capacity.</li>
              </ul>
            </Tile>
            <Tile span={{ lg: 5, md: 6 }} tone="paper" className="zp-look">
              <p className="kicker kicker-accent">What to look for</p>
              <ul>
                <li><strong>Demand-limited:</strong> merchants show "no effect".</li>
                <li><strong>Supply-limited:</strong> demand levers go flat and unfilled orders pile up.</li>
                <li><strong>Price isn't free:</strong> charging more loses orders.</li>
              </ul>
            </Tile>
          </Board>
        }
      >
        <p>Same tree, made-up numbers. Move one input and watch where it lands.</p>
      </Chapter>

      {/* 04 */}
      <Chapter
        id="prove"
        number="04"
        title="Prove it small, then scale."
        visual={<DecisionTable rows={ziplineDecisions} headers={["The call I'd make", "What I'd give up", "Why"]} />}
      >
        <p>The tree tells you where to look. Then test it: one zone, a few weeks, one KPI picked in advance, a matched control.</p>
      </Chapter>

      <div className="zp-closing">
        <NotClaiming items={ziplineNotClaiming} />
        <StackLine label="What I'm bringing" items={ziplineStack} />
      </div>

      <NextCase projectId="matic" to="/work/matic" name="Matic" line="An AI inbox for physicians. Rules keep risky items out of the drafts." />
    </CaseLayout>
  );
}
