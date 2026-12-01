import {
  Board,
  CaseCover,
  CaseLayout,
  Chapter,
  ChapterNav,
  DecisionTable,
  Figure,
  Kicker,
  NextCase,
  NotClaiming,
  PullQuote,
  StackLine,
  StatusStamp,
  SystemMap,
  Tile,
} from "@/components/board";
import { ConceptFunnel, DeckStrip, MenuBoardBuilder, PricingSimulator, ReconcileDemo } from "@/components/demos/legends";
import { caseStudies } from "@/data/caseStudies";
import {
  boardFlow,
  legendsChapters,
  legendsDecisions,
  legendsMap,
  legendsNotClaiming,
  legendsQuestions,
  legendsStack,
  legendsWorkstreams,
  pricingFlow,
} from "@/data/cases/legends";
import "./legends.css";

const study = caseStudies.legends;

/** Question, method, recommendation: the shape every project followed. */
function Triptych({ question, method, recommendation, status }: { question: string; method: string[]; recommendation: string; status: string }) {
  return (
    <ol className="lg-trip" aria-label="Question, method, recommendation">
      <li className="lg-trip-col">
        <Kicker tone="accent">Question</Kicker>
        <p className="lg-trip-q">{question}</p>
      </li>
      <li className="lg-trip-col">
        <Kicker tone="accent">Method</Kicker>
        <ul className="lg-trip-method">
          {method.map((m) => <li key={m}>{m}</li>)}
        </ul>
      </li>
      <li className="lg-trip-col lg-trip-rec">
        <Kicker tone="accent">Recommendation</Kicker>
        <p className="lg-trip-r">{recommendation}</p>
        <StatusStamp status={status} />
      </li>
    </ol>
  );
}

export function LegendsPage() {
  return (
    <CaseLayout accent="legends" current="legends" title="Legends Global case study | Shivam Kanodia">
      <CaseCover
        logo={{ src: study.logo, alt: "Legends Global logo", invert: true }}
        meta={[study.role, "Hospitality & Merchandise", study.company, study.when, study.place]}
        thesis="One stadium, three questions, and tools designed to scale to 400+ venues."
        lede="I spent the summer on food and beverage at AT&T Stadium, home of the Dallas Cowboys. What should we sell, what should we charge, and how should we show it? Two of the answers became tools designed to scale across Legends' venues."
        receipts={[
          { value: "$3.6M", label: "projected annual uplift from fan-friendly pricing", status: "PROJECTED" },
          { value: "1,400+", label: "SKUs modeled from historical price elasticity", status: "MODELED" },
          { value: "50,000+", label: "transactions reconciled in Databricks SQL", status: "VALIDATED" },
        ]}
        note="Presented to AT&T Stadium venue and F&B stakeholders"
        owned={{
          items: [
            "New concepts: benchmarked peer NFL venues and DFW demographics, recommended two rice-bowl concepts",
            "Fan-friendly pricing: modeled historical price elasticity and designed an A/B pilot for targeted stands",
            "Menu boards: built a working prototype that drafts a board from a stand's SKUs",
            "Data: reconciled the sales tables and validated stadium POS metrics",
          ],
        }}
      />

      <ChapterNav items={legendsChapters} />

      {/* 01 THE BRIEF */}
      <Chapter
        id="brief"
        number="01"
        title="Three questions, one set of sales data"
        visual={
          <Board>
            <Tile span={{ lg: 7, md: 6 }} className="lg-questions">
              <Kicker tone="accent">The three headline projects</Kicker>
              <ol>
                {legendsQuestions.map((q) => (
                  <li key={q.id}>
                    <a href={`#${q.id}`} className="lg-q">
                      <span className="lg-q-num">{q.number}</span>
                      <span className="lg-q-copy">
                        <span className="lg-q-project">{q.project}</span>
                        <span className="lg-q-question">{q.question}</span>
                      </span>
                      <StatusStamp status={q.status} />
                    </a>
                  </li>
                ))}
              </ol>
            </Tile>
            <Tile span={{ lg: 5, md: 6 }} tone="tint" className="lg-breadth">
              <Kicker tone="accent">Everything I worked on</Kicker>
              <ul>
                {legendsWorkstreams.map((w) => (
                  <li key={w.label}>
                    <span className="lg-breadth-label">
                      {w.label}
                      <span className="lg-breadth-note">{w.note}</span>
                    </span>
                    <span className="lg-breadth-status">{w.status}</span>
                  </li>
                ))}
              </ul>
              <p className="lg-breadth-aud">
                <strong>Presented to:</strong> venue and F&B stakeholders at AT&T Stadium, and the Legends Hospitality & Merchandise team.
              </p>
            </Tile>
            <Figure
              number="01"
              label="SYSTEM MAP"
              title="Four pieces of work, one sales dataset."
              description="Pricing and the stadium metrics use the same reconciled sales data. Pick one to trace it."
              badge="illustrative"
              legend={[
                { label: "Pricing", kind: "solid", color: "var(--gold-text)" },
                { label: "Menu boards", kind: "solid", color: "var(--clinical-text)" },
                { label: "Data foundation", kind: "solid", color: "var(--matic-text)" },
                { label: "New concepts", kind: "solid", color: "var(--series-units)" },
                { label: "Contributed", kind: "dashed" },
              ]}
            >
              <SystemMap config={legendsMap} filters />
            </Figure>
          </Board>
        }
      >
        <p>Legends' portfolio spans 400+ venues. AT&T Stadium is one of the biggest.</p>
        <p>
          I worked on three questions there and answered each one the same way: question, method, recommendation. Two of the answers became tools
          designed to scale across the portfolio.
        </p>
        <p>Under all of it sat clean sales data and some ad hoc work, like POS-based stadium metrics used for FIFA match analysis.</p>
      </Chapter>

      {/* 02 NEW CONCEPTS */}
      <Chapter
        id="concepts"
        number="02"
        title="What's missing from the menu?"
        visual={
          <Board>
            <Tile span={{ lg: 7, md: 6 }}>
              <Triptych
                question="Are we missing high-potential products?"
                method={[
                  "audit current SKUs",
                  "benchmark a peer NFL stadium + nearby DFW restaurants",
                  "layer on DFW fan demographics",
                  "ingredient check vs. existing stadium menu",
                ]}
                recommendation="Two rice-bowl concepts for a concert menu launch"
                status="PRESENTED"
              />
            </Tile>
            <Figure
              span={{ lg: 5, md: 6 }}
              number="02"
              label="CONCEPT FUNNEL"
              title="Wide in, two out."
              badge="illustrative"
              caption="Stage widths are illustrative. Only the final count is real."
            >
              <ConceptFunnel />
            </Figure>
          </Board>
        }
      >
        <p>
          I audited the stadium's menu, benchmarked a peer NFL stadium and nearby DFW restaurants, and layered on DFW fan demographics. Then I checked
          each candidate's ingredients against what the stadium already stocks.
        </p>
        <p>Two rice-bowl concepts came out on top. I recommended them for a concert menu launch and flagged the few ingredients that would need sourcing.</p>
      </Chapter>

      {/* 03 PRICING */}
      <Chapter
        id="pricing"
        number="03"
        title="Which items can we price down and still grow revenue?"
        visual={
          <Board>
            <Figure
              number="03"
              label="DATA FLOW"
              title="From receipts to a pilot."
              description="Clean data first, then a test every item has to pass."
              badge="illustrative"
              legend={[
                { label: "Data", kind: "solid" },
                { label: "Advance path", kind: "solid", color: "var(--gold)" },
                { label: "Held", kind: "solid", color: "var(--faint)" },
              ]}
            >
              <SystemMap config={pricingFlow} stepper />
            </Figure>
            <PricingSimulator />
          </Board>
        }
      >
        <p>Fans notice prices. So where does a lower price bring in enough extra sales to pay for itself?</p>
        <p>
          I reconciled 50,000+ transactions in Databricks SQL, then modeled fan-friendly pricing for 1,400+ SKUs from historical price elasticity and
          sales heatmaps.
        </p>
        <p>
          For each item I worked out the lift it needed to break even at the lower price. Only the items that cleared it moved on, into an A/B pilot I
          designed for targeted stands. The model projects a $3.6M annual uplift over current pricing.
        </p>
      </Chapter>

      {/* 04 MENU BOARDS */}
      <Chapter
        id="menus"
        number="04"
        title="How can a menu board help fans decide faster?"
        visual={
          <Board>
            <Tile span={12} tone="paper" className="lg-goals">
              <Kicker tone="accent">What the board is for</Kicker>
              <ul>
                <li><strong>Faster decisions</strong><span>and shorter lines at the stand</span></li>
                <li><strong>A sales lift</strong><span>from what fans see first</span></li>
                <li><strong>Happier guests</strong><span>who find what they want</span></li>
                <li><strong>Less cannibalization</strong><span>between similar items</span></li>
              </ul>
            </Tile>
            <Figure
              number="04"
              label="ARCHITECTURE"
              title="The model proposes. The rules decide."
              description="An agentic workflow assigns roles and applies strategies. Deterministic rules get the final say on every draft."
              badge="illustrative"
              legend={[
                { label: "Agent step", kind: "solid" },
                { label: "Rules have the final say", kind: "solid", color: "var(--gold)" },
              ]}
            >
              <SystemMap config={boardFlow} />
            </Figure>
            <MenuBoardBuilder />
          </Board>
        }
      >
        <p>A menu board is the last thing a fan reads before ordering, usually while standing in line.</p>
        <p>
          I researched behavioral merchandising strategies and gave every product a role. Then I built a working prototype that takes a stand's selected
          SKUs and drafts a board.
        </p>
        <p>
          It pairs graph-based agentic workflows with a rule-based system. Brand rules and price formatting can't be left to a model. I built it at AT&T
          Stadium and designed it to scale across Legends' 400+ venues.
        </p>
      </Chapter>

      {/* 05 FOUNDATION */}
      <Chapter
        id="foundation"
        number="05"
        title="None of this works if the numbers don't add up"
        visual={
          <Board>
            <ReconcileDemo />
            <Tile span={{ lg: 5, md: 6 }} className="lg-adhoc">
              <Kicker tone="accent">Ad hoc analyses</Kicker>
              <ul>
                <li>
                  <strong>Stadium POS metrics for FIFA match analysis</strong>
                  <span>Validated revenue, units, transactions and AOV from point-of-sale data.</span>
                  <StatusStamp status="VALIDATED" />
                </li>
                <li>
                  <strong>KPI and OKR dashboard</strong>
                  <span>Contributed to a coworker's Claude-powered dashboard for tracking and updating targets.</span>
                  <StatusStamp status="CONTRIBUTED" dashed />
                </li>
                <li>
                  <strong>One source of truth</strong>
                  <span>The same reconciled tables fed the pricing model and the match analysis.</span>
                </li>
              </ul>
            </Tile>
          </Board>
        }
      >
        <p>
          I reconciled revenue, units, transactions and average order value across the order and item sales tables. That's 50,000+ transactions.
        </p>
        <p>I also validated POS-based stadium metrics used for FIFA match analysis.</p>
      </Chapter>

      {/* 06 PRESENTED */}
      <Chapter
        id="presented"
        number="06"
        title="Question, method, recommendation"
        visual={
          <Board>
            <Figure
              number="05"
              label="DECK STRUCTURE"
              title="Every project, the same shape."
              description="Wireframes of the structure, not the real slides."
              badge="illustrative"
            >
              <DeckStrip />
            </Figure>
            <Tile span={12} tone="paper" className="lg-quote">
              <PullQuote cite="From my notes" size="lg">
                The story often goes beyond the numbers.
              </PullQuote>
            </Tile>
          </Board>
        }
      >
        <p>Every project had the same shape, so venue and F&B stakeholders could say yes or no fast.</p>
        <p>I wrapped up with an end-of-internship presentation to the Legends Hospitality & Merchandise team.</p>
      </Chapter>

      <section className="chapter lg-tradeoffs" aria-labelledby="tradeoffs-title">
        <div className="chapter-head">
          <p className="kicker kicker-accent">Trade-offs</p>
          <h2 id="tradeoffs-title" className="chapter-title">
            The calls I made, and what they cost
          </h2>
        </div>
        <DecisionTable rows={legendsDecisions} />
      </section>

      <div className="lg-close">
        <NotClaiming items={legendsNotClaiming} />
        <StackLine items={legendsStack} />
      </div>

      <NextCase projectId="clinicalhours" to="/work/clinicalhours" name="ClinicalHours" line="Students weren't the bottleneck. Clinics were." />
    </CaseLayout>
  );
}
