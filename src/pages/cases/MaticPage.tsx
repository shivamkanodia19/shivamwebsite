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
  StackLine,
  StatusStamp,
  SystemMap,
  Tile,
  TryFirst,
} from "@/components/board";
import { InboxSimulator } from "@/components/demos/matic/InboxSimulator";
import { PanelsToPeople } from "@/components/demos/matic/PanelsToPeople";
import { ProductTour } from "@/components/demos/matic/ProductTour";
import { ShippingStrip } from "@/components/demos/matic/ShippingStrip";
import { caseStudies } from "@/data/caseStudies";
import {
  handoff,
  maticChapters,
  maticDecisions,
  maticFlow,
  maticMeta,
  maticNotClaiming,
  maticOwned,
  maticReceipts,
  maticStack,
  shippingStops,
} from "@/data/cases/matic";
import "./matic.css";

const study = caseStudies.matic;

export function MaticPage() {
  return (
    <CaseLayout
      accent="matic"
      current="matic"
      title="Matic, PulseMatic case study | Shivam Kanodia"
    >
      <div className="mc-cover">
        <CaseCover
          logo={{ src: study.logo, alt: "Matic logo", invert: true }}
          meta={maticMeta}
          thesis={
            <>
              An AI inbox for physicians. Rules keep risky items out of the drafts.
            </>
          }
          lede="Physicians spend a lot of their day on refill requests, lab results and chart updates. I led the build of PulseMatic, which drafts that work for them. Rules decide what's safe to draft, and a physician approves every message."
          receipts={maticReceipts}
          owned={{ items: maticOwned }}
          actions={
            <TrackedLink
              className="mc-site"
              href={study.site}
              target="_blank"
              rel="noopener noreferrer"
              tracking={{
                eventName: "element_clicked",
                properties: {
                  element_id: "case-matic-site",
                  label: "Matic site",
                  section_id: "work",
                  destination_type: "external",
                },
              }}
            >
              {study.siteLabel} <span aria-hidden="true">↗</span>
            </TrackedLink>
          }
        />
      </div>

      <TryFirst lead="Run the sweep. Then push potassium out of range or mark a refill as controlled, and watch the gate take it from the model.">
        <Board>
          <InboxSimulator />
        </Board>
      </TryFirst>

      <ChapterNav items={maticChapters} />

      {/* 01: text beside the console tour; the full system map sits one click away. */}
      <section id="how" className="chapter mc-chapter mc-split" aria-labelledby="how-title">
        <div className="mc-split-text">
          <div className="chapter-head">
            <p className="kicker kicker-accent">Chapter 01</p>
            <h2 id="how-title" className="chapter-title">Rules first. Then the model.</h2>
          </div>
          <div className="chapter-prose">
            <p>
              Each refill or lab note is small. Together they eat hours. I came
              in focused on speed and cost, but physicians wanted to trust it
              first.
            </p>
            <p>
              So PulseMatic is a scheduled sweep, not a chatbot. Rules decide
              safety before any model runs, and the model only sees the chart
              sections a request touches.
            </p>
          </div>
          <dl className="mc-scope">
            <div>
              <dt>In scope</dt>
              <dd>Lab results, refill requests, chart updates</dd>
            </div>
            <div className="is-out">
              <dt>Held back</dt>
              <dd>Open-ended patient cases. They branch too many ways to automate safely.</dd>
            </div>
          </dl>
        </div>
        <div className="mc-split-visual">
          <Board>
            <Tile span={{ lg: 12, md: 6 }} className="mc-tour-tile">
              <p className="kicker kicker-accent">The console, in one sweep</p>
              <ProductTour />
            </Tile>
          </Board>
        </div>
        <details className="mc-map">
          <summary>
            <span className="mc-map-title">See the full system map</span>
            <span className="mc-map-note">gate, retrieval, review, exactly-once write-back</span>
            <span className="mc-map-icon" aria-hidden="true" />
          </summary>
          <Board>
            <Figure
              number="01"
              label="SYSTEM MAP"
              title="One sweep through the inbox."
              badge="illustrative"
              legend={[
                { label: "automated", kind: "solid" },
                { label: "retrieval path", kind: "solid", color: "var(--accent-hot)" },
                { label: "human decision / before", kind: "dashed" },
                { label: "escalation", kind: "escalate" },
              ]}
            >
              <SystemMap config={maticFlow} stepper />
            </Figure>
          </Board>
        </details>
      </section>

      {/* 02 */}
      <Chapter
        id="redesign"
        number="02"
        className="mc-chapter"
        title={<>Physicians think in patients.</>}
        visual={
          <Board>
            <Figure
              number="02"
              label="CONSOLE REDESIGN"
              title="One patient at a time, not one lab at a time."
              description="Same twelve synthetic results, before and after. Compare the two, then pick a patient."
              badge="synthetic"
            >
              <PanelsToPeople />
            </Figure>
          </Board>
        }
      >
        <p>
          The first console went lab by lab: one result, one message.
          Physicians and the team pushed back in review.
        </p>
        <p>
          So we rebuilt it around the patient. The physician&apos;s job went
          from writing messages to approving them.
        </p>
      </Chapter>

      {/* 03 */}
      <section id="shipping" className="chapter mc-chapter mc-split" aria-labelledby="shipping-title">
        <div className="mc-split-text">
          <div className="chapter-head">
            <p className="kicker kicker-accent">Chapter 03</p>
            <h2 id="shipping-title" className="chapter-title">From prototype to physician testing.</h2>
          </div>
          <div className="chapter-prose">
            <p>
              I turned what physicians told me into user stories, and we
              shipped in Agile sprints through CI/CD on Cloud Run, with
              automated accuracy checks.
            </p>
            <p>
              Before I left, I wrote down the why behind it, so the next
              engineer isn&apos;t stuck reading code.
            </p>
          </div>
        </div>
        <div className="mc-split-visual">
          <Board>
            <Tile span={{ lg: 12, md: 6 }} className="mc-ship">
              <div className="mc-ship-head">
                <p className="kicker kicker-accent">How it shipped</p>
                <StatusStamp status="IN PHYSICIAN TESTING" />
              </div>
              <ShippingStrip stops={shippingStops} />
              <div className="mc-handoff">
                <p className="kicker">What I handed off</p>
                <ul>
                  {handoff.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </Tile>
          </Board>
        </div>
      </section>

      <section className="mc-decisions" aria-labelledby="mc-decisions-title">
        <h2 id="mc-decisions-title" className="kicker kicker-accent">
          The calls I made, and what they cost
        </h2>
        <DecisionTable rows={maticDecisions} />
      </section>

      <div className="mc-closing">
        <NotClaiming items={maticNotClaiming} />
        <StackLine items={maticStack} />
      </div>

      <NextCase
        projectId="legends"
        to="/work/legends"
        name="Legends Global"
        line="Pricing, menus and new concepts for AT&T Stadium & the Dallas Cowboys."
      />
    </CaseLayout>
  );
}
