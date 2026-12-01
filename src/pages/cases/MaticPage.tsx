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
              An AI inbox for physicians that knows when <em>not to write.</em>
            </>
          }
          lede="Physicians end their day in an inbox of refill requests, lab results, and chart updates. I led the build of PulseMatic, integrated into Provider AI to take that inbox on: rules decide what is safe to draft, retrieval keeps the model on the chart sections that matter, and a physician approves every message."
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
            Small tasks, <em>hours</em> of them.
          </>
        }
        visual={
          <Board>
            <Tile span={{ lg: 7, md: 6 }} className="mc-quote-tile">
              <PullQuote cite="What physician discovery taught me">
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
                    they branch in too many directions to automate safely.
                  </dd>
                </div>
              </dl>
              <p className="mc-tile-foot">
                The constraint I designed around: a wrong message to a patient
                costs far more than a slow one.
              </p>
            </Tile>
          </Board>
        }
      >
        <p>
          Physicians end their day in an inbox: refill requests, lab results
          that need a note to the patient, chart updates. Each one is small.
          Together they eat hours. Matic already builds Provider AI, an AI layer
          on top of the EHR. My job was to build the piece that takes the inbox
          on.
        </p>
        <p>
          I started out optimizing for speed, reliability and cost. Sitting with
          physicians changed that. They cared more about whether they could
          trust the output, whether it fit the way they already work, and
          whether it actually saved them time.
        </p>
      </Chapter>

      {/* 02 */}
      <Chapter
        id="how"
        number="02"
        title={
          <>
            Rules first. <em>Then</em> the model.
          </>
        }
        visual={
          <Board>
            <Figure
              number="01"
              label="SYSTEM MAP"
              title="One sweep through the inbox."
              description="Every item takes the same path. Safety is decided before generation, and a physician always sits between the model and the patient."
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
          PulseMatic is a scheduled sweep, not a chatbot. Each run finds new lab
          results and refill requests in the EHR and walks each one through the
          same five stages: detect, gate, retrieve, draft, then review and write
          back.
        </p>
        <p>
          Two choices carry the design. Safety is decided by deterministic rules
          before any model runs, so a critical value can never get a routine
          reply. And the model never sees the whole chart. I retrieve only the
          sections a request touches, because that is all the draft needs, and a
          smaller context is faster, cheaper, and easier to check against its
          sources.
        </p>
      </Chapter>

      {/* 03 */}
      <Chapter
        id="try"
        number="03"
        title={
          <>
            Triage the <em>inbox.</em>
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
          straight to a physician. Run the sweep, then change the inputs. Push a
          potassium value out of range, mark a refill as a controlled substance,
          or let a refill go long past the last visit, and watch the gate take
          the item away from the model.
        </p>
      </Chapter>

      {/* 04 */}
      <Chapter
        id="redesign"
        number="04"
        title={
          <>
            From panels to <em>people.</em>
          </>
        }
        visual={
          <div className="mc-stack">
            <Board>
              <Figure
                number="02"
                label="CONSOLE REDESIGN"
                title="One patient at a time, not one lab at a time."
                description="The same twelve results, before and after review. Pick a patient in the new console."
                badge="synthetic"
                caption="Synthetic patients and results. The product decision moved the physician's work from composing messages to approving them."
              >
                <PanelsToPeople />
              </Figure>
            </Board>
            <div className="mc-decisions">
              <p className="kicker kicker-accent">
                The calls, and what they cost
              </p>
              <DecisionTable rows={maticDecisions} />
            </div>
          </div>
        }
      >
        <p>
          The first console went lab by lab: one result, one message. In review,
          physicians and the team pushed back. Physicians think in patients, not
          panels.
        </p>
        <p>
          We rebuilt it around the patient. Everything abnormal floats up, and
          results are grouped by patient, so the physician reviews one patient
          at a time instead of one lab at a time. The console has three panes:
          patients, the results with the draft and a one-line summary, and the
          chart. From there a physician can approve, edit, flag, dismiss, or
          bulk-approve the routine ones.
        </p>
      </Chapter>

      {/* 05 */}
      <Chapter
        id="shipping"
        number="05"
        title={
          <>
            From prototype to <em>physician testing.</em>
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
              <p className="kicker kicker-accent">What I left behind</p>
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
          I turned physician feedback into user stories and acceptance criteria,
          worked in Agile sprints, and shipped through CI/CD on GCP Cloud Run
          with automated accuracy checks. We demoed it at Matic&apos;s
          company-wide sprint reviews, integrated it into Provider AI, and moved
          it from prototype into physician testing.
        </p>
        <p>
          Before I left, I handed off architecture decision docs, a logic graph
          of the drafting system, and research on every message type in the EHR
          inbox, so the next engineer starts from the reasoning, not just the
          code.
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
