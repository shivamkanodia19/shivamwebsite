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
          thesis={<>Next: helping drone delivery <em>grow.</em></>}
          lede={<>{ziplineCompanyLine} This spring I join its Commercial Operations team in Austin. I haven't started yet, so this page is about how I think, not what I've done there.</>}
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
        title={<>What I'm walking <em>in with.</em></>}
        visual={
          <Board>
            <Tile span={12} tone="paper" className="zp-quote">
              <PullQuote cite="My framework, step one">Identify the problem, then diagnose what drives it.</PullQuote>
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
        <p>
          Every job this year started the same way. At Legends that meant asking which prices actually move demand. At Matic it meant working out what
          physicians needed to trust. At ClinicalHours it meant noticing that clinics, not students, were the bottleneck.
        </p>
        <p>
          For a delivery business I'd start with three questions: how do we get more orders, how do we get more merchants, and how do we make each delivery
          cost less? Then I'd test the answer with a small pilot and a clear KPI before scaling it.
        </p>
      </Chapter>

      {/* 02 */}
      <Chapter
        id="framework"
        number="02"
        title={<>How I think about growing a <em>delivery business.</em></>}
        visual={
          <Board>
            <Figure
              span={12}
              number="01"
              label="MY FRAMEWORK"
              title="A KPI tree for a delivery business"
              description="My framework, not Zipline data. Generic on purpose: the same tree works for any business that delivers orders."
              badge="illustrative"
              legend={[
                { label: "drives (multiply or subtract)", kind: "solid" },
                { label: "caps (a constraint, not a sum)", kind: "dashed" },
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
        <p>
          A delivery business makes money when enough orders clear a margin that covers its fixed costs. That sentence is already a tree. Profit splits
          into contribution margin and fixed costs. Margin splits into orders and margin per order. Orders are capped by whichever runs out first: people
          wanting deliveries, or merchants able to fill them.
        </p>
        <p>
          That gives three ways to grow: more demand, more supply, better unit economics. The tree's job is to say which one is binding before anyone
          spends money on the other two.
        </p>
      </Chapter>

      {/* 03 */}
      <Chapter
        id="try"
        number="03"
        title={<>Move a <em>lever.</em></>}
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
                <li>Supply = merchants × {ORDERS_PER_MERCHANT} orders a month each. The cap is invented to make the constraint visible.</li>
                <li>Deliberately simple. A real model would add zones, time of day, and capacity per site.</li>
              </ul>
            </Tile>
            <Tile span={{ lg: 5, md: 6 }} tone="paper" className="zp-look">
              <p className="kicker kicker-accent">What to look for</p>
              <ul>
                <li><strong>Demand-limited:</strong> adding merchants shows "no effect". Growth has to come from customers or frequency.</li>
                <li><strong>Supply-limited:</strong> the demand levers go flat, and unfilled orders pile up.</li>
                <li><strong>Price isn't free:</strong> a higher revenue per order also costs orders, so it only wins when the margin gain beats the volume loss.</li>
              </ul>
            </Tile>
          </Board>
        }
      >
        <p>
          Here is the same tree with made-up numbers. Move one input and watch where it lands. Two things tend to surprise people: adding merchants does
          nothing while demand is the limit, and raising the price per order costs orders.
        </p>
      </Chapter>

      {/* 04 */}
      <Chapter
        id="prove"
        number="04"
        title={<>Prove it <em>small,</em> then scale.</>}
        visual={<DecisionTable rows={ziplineDecisions} headers={["The call I'd make", "What I'd give up", "Why"]} />}
      >
        <p>
          A tree only tells you where to look. I'd prove the answer small before scaling it: one zone, a few weeks, one KPI written down in advance, and a
          matched zone as the control. These are the calls I'd make, and what each one costs.
        </p>
      </Chapter>

      <div className="zp-closing">
        <NotClaiming items={ziplineNotClaiming} />
        <StackLine label="What I'm bringing" items={ziplineStack} />
      </div>

      <NextCase projectId="matic" to="/work/matic" name="Matic" line="An AI inbox for physicians that knows when not to write." />
    </CaseLayout>
  );
}
