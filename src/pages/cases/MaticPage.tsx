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
  StatusStamp,
  SystemMap,
  Tile,
} from "@/components/board";
import { InboxSimulator } from "@/components/demos/matic/InboxSimulator";
import {
  GateTile,
  RetrievalTile,
  ShippingStrip,
  WriteBackTile,
} from "@/components/demos/matic/MaticTiles";
import { PanelsToPeople } from "@/components/demos/matic/PanelsToPeople";
import { caseStudies } from "@/data/caseStudies";
import {
  gateRules,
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
  writeBackSteps,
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
              An AI inbox for physicians that knows when not to write.
            </>
          }
          lede="Physicians end their day buried in refill requests, lab results and chart updates. I led the build of PulseMatic, integrated into Provider AI, to take that inbox on. Rules decide what's safe to draft, and a physician approves every message."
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

      <ChapterNav items={maticChapters} />

      {/* 01 */}
      <Chapter
        id="problem"
        number="01"
        title={
          <>
            Small tasks, hours of them.
          </>
        }
        visual={
          <Board>
            <Tile span={{ lg: 7, md: 6 }} className="mc-quote-tile">
              <PullQuote cite="What I learned sitting with physicians">
                Physicians cared more about whether they could trust the output,
                whether it fit their workflow, and whether it actually saved
                them time.
              </PullQuote>
            </Tile>
            <Tile span={{ lg: 5, md: 6 }} tone="paper" className="mc-scope">
              <p className="kicker kicker-accent">Where I drew the line</p>
              <h3 className="mc-tile-title">Labs and refills first.</h3>
              <dl className="mc-scope-list">
                <div>
                  <dt>In scope</dt>
                  <dd>
                    Lab results that need a note to the patient, refill
                    requests, chart updates
                  </dd>
                </div>
                <div className="is-out">
                  <dt>Held back</dt>
                  <dd>
                    Open-ended patient cases. Customer-ops walkthroughs showed
                    they branch too many ways to automate safely.
                  </dd>
                </div>
              </dl>
              <p className="mc-tile-foot">
                The rule I designed around: a wrong message to a patient is
                way worse than a slow one.
              </p>
            </Tile>
          </Board>
        }
      >
        <p>
          Each refill or lab note is small. Together they eat hours. My job was
          to build the part of Matic&apos;s Provider AI that takes the inbox on.
        </p>
        <p>
          I came in focused on speed, reliability and cost. Then I sat with
          physicians, and that changed. They wanted to trust it first.
        </p>
      </Chapter>

      {/* 02 */}
      <Chapter
        id="how"
        number="02"
        title={
          <>
            Rules first. Then the model.
          </>
        }
        visual={
          <Board>
            <Figure
              number="01"
              label="SYSTEM MAP"
              title="One sweep through the inbox."
              description="Every item takes the same path. Safety is decided before the model writes anything. A physician always sits between the model and the patient."
              badge="illustrative"
              legend={[
                { label: "automated", kind: "solid" },
                {
                  label: "retrieval path",
                  kind: "solid",
                  color: "var(--accent-hot)",
                },
                { label: "human decision / before", kind: "dashed" },
                { label: "escalation", kind: "escalate" },
              ]}
            >
              <SystemMap config={maticFlow} stepper />
              <p className="mc-rail">
                <span>
                  Integrated into Provider AI, Matic&apos;s flagship product
                </span>
                <span>Shipped through CI/CD on Cloud Run</span>
              </p>
            </Figure>
            <GateTile rules={gateRules} />
            <RetrievalTile />
            <WriteBackTile steps={writeBackSteps} />
          </Board>
        }
      >
        <p>
          PulseMatic is a scheduled sweep, not a chatbot. Every new lab result
          and refill request goes through the same five steps.
        </p>
        <p>
          Rules decide safety before any model runs. A critical value never
          gets a routine reply.
        </p>
        <p>
          The model only sees the chart sections a request touches. That&apos;s
          faster, cheaper, and easier to check against the sources.
        </p>
      </Chapter>

      {/* 03 */}
      <Chapter
        id="try"
        number="03"
        title={
          <>
            Triage the inbox.
          </>
        }
        visual={
          <Board>
            <InboxSimulator />
          </Board>
        }
      >
        <p>
          This is the call PulseMatic makes on every item: draft it, or send it
          to a physician.
        </p>
        <p>
          Run the sweep, then push potassium out of range or mark a refill as
          controlled. Watch the gate take it away from the model.
        </p>
      </Chapter>

      {/* 04 */}
      <Chapter
        id="redesign"
        number="04"
        title={
          <>
            Physicians think in patients.
          </>
        }
        visual={
          <div className="mc-stack">
            <Board>
              <Figure
                number="02"
                label="CONSOLE REDESIGN"
                title="One patient at a time, not one lab at a time."
                description="Same twelve results, before and after. Pick a patient in the new console."
                badge="synthetic"
                caption="Synthetic patients and results. The physician's job went from writing messages to approving them."
              >
                <PanelsToPeople />
              </Figure>
            </Board>
            <div className="mc-decisions">
              <p className="kicker kicker-accent">
                The calls I made, and what they cost
              </p>
              <DecisionTable rows={maticDecisions} />
            </div>
          </div>
        }
      >
        <p>
          The first console went lab by lab: one result, one message. In review,
          physicians and the team pushed back.
        </p>
        <p>
          So we rebuilt it around the patient. Abnormal results go to the top,
          and everything is grouped by patient. A physician can approve, edit,
          flag, dismiss, or bulk-approve the routine ones.
        </p>
      </Chapter>

      {/* 05 */}
      <Chapter
        id="shipping"
        number="05"
        title={
          <>
            From prototype to physician testing.
          </>
        }
        visual={
          <Board>
            <Tile span={{ lg: 8, md: 6 }} className="mc-ship">
              <div className="mc-ship-head">
                <p className="kicker kicker-accent">How it shipped</p>
                <StatusStamp status="IN PHYSICIAN TESTING" />
              </div>
              <h3 className="mc-tile-title">
                Discovery to physician testing, in one internship.
              </h3>
              <ShippingStrip stops={shippingStops} />
            </Tile>
            <Tile span={{ lg: 4, md: 6 }} tone="paper" className="mc-handoff">
              <p className="kicker kicker-accent">What I handed off</p>
              <ul>
                {handoff.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Tile>
          </Board>
        }
      >
        <p>
          I turned what physicians told me into user stories and acceptance
          criteria, and we built in Agile sprints. It shipped through CI/CD on
          GCP Cloud Run with automated accuracy checks.
        </p>
        <p>
          We demoed it at Matic&apos;s company-wide sprint reviews, integrated
          it into Provider AI, and got it into physician testing.
        </p>
        <p>
          Before I left, I wrote down the why behind it, so the next engineer
          isn&apos;t stuck reading code to figure it out.
        </p>
      </Chapter>

      <div className="mc-closing">
        <NotClaiming items={maticNotClaiming} />
        <StackLine items={maticStack} />
      </div>

      <NextCase
        projectId="legends"
        to="/work/legends"
        name="Legends Global"
        line="One stadium, three questions, and tools designed to scale to 400+ venues."
      />
    </CaseLayout>
  );
}
