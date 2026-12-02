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
  StackLine,
  StatusStamp,
  SystemMap,
  Tile,
  TryFirst,
} from "@/components/board";
import { ConceptFunnel, MenuBoardBuilder, PricingSimulator, ReconcileDemo } from "@/components/demos/legends";
import { caseStudies } from "@/data/caseStudies";
import { legendsChapters, legendsDecisions, legendsNotClaiming, legendsStack, pricingFlow } from "@/data/cases/legends";
import "./legends.css";

const study = caseStudies.legends;

/*
 * Owner feedback 2026-12-02: "too much stuff, hard to read". One primary visual per chapter,
 * at most one small tile beside it, and two short paragraphs of prose.
 */
export function LegendsPage() {
  return (
    <CaseLayout accent="legends" current="legends" title="Legends Global case study | Shivam Kanodia">
      <CaseCover
        logo={{ src: study.logo, alt: "Legends Global logo", invert: true }}
        meta={[study.role, "Hospitality & Merchandise", study.company, study.when, study.place]}
        thesis="AT&T Stadium & the Dallas Cowboys."
        lede="I spent the summer on food and beverage at AT&T Stadium, home of the Dallas Cowboys. What should we sell, what should we charge, and how should we show it? Two of the answers were designed to scale across Legends' venues."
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

      <TryFirst lead="Pick an item and lower its price. If the extra sales clear break-even, it goes to the pilot. If not, the cut is just a giveaway.">
        <Board>
          <PricingSimulator />
        </Board>
      </TryFirst>

      <ChapterNav items={legendsChapters} />

      <div className="lg-chapters">
        {/* 01 THE BRIEF */}
        <Chapter
          id="brief"
          number="01"
          title="Three questions, one set of sales data."
        >
          <p>AT&T Stadium is one of the biggest venues Legends runs. I took on three questions there: what to sell, what to charge, and how to show it.</p>
          <p>Each got the same treatment: question, method, recommendation. Underneath all three sat one reconciled sales dataset.</p>
        </Chapter>

        {/* 02 NEW CONCEPTS */}
        <Chapter
          id="concepts"
          number="02"
          title="What's missing from the menu?"
          visual={
            <Board>
              <Figure
                span={12}
                number="01"
                label="CONCEPT FUNNEL"
                title="Lots of candidates, two picks."
                badge="illustrative"
                caption="Stage widths are illustrative. Only the final count is real."
              >
                <ConceptFunnel />
              </Figure>
              <Tile span={12} tone="tint" className="lg-rec">
                <Kicker tone="accent">Recommendation</Kicker>
                <p className="lg-rec-title">Two rice-bowl concepts for a concert menu launch.</p>
                <p className="lg-rec-note">Built mostly from ingredients the stadium already stocks. I flagged the few that needed sourcing.</p>
                <StatusStamp status="PRESENTED" />
              </Tile>
            </Board>
          }
        >
          <p>
            I audited the stadium's menu, benchmarked 10+ NFL venues and nearby DFW restaurants, and layered on DFW fan demographics. Then I checked
            ingredients against what the stadium already stocks.
          </p>
        </Chapter>

        {/* 03 PRICING */}
        <Chapter
          id="pricing"
          number="03"
          title="Which items can we price down and still grow revenue?"
          visual={
            <Board>
              <Figure
                number="02"
                label="DATA FLOW"
                title="From receipts to a pilot."
                badge="illustrative"
                legend={[
                  { label: "Data", kind: "solid" },
                  { label: "Advance path", kind: "solid", color: "var(--gold)" },
                  { label: "Held", kind: "solid", color: "var(--faint)" },
                ]}
              >
                <SystemMap config={pricingFlow} stepper />
              </Figure>
            </Board>
          }
        >
          <p>Fans notice prices. So where does a lower price bring in enough extra sales to pay for itself?</p>
          <p>
            I modeled 1,400+ SKUs from historical price elasticity and sales heatmaps, then set a break-even bar for each item. Items that cleared it went
            into an A/B pilot I designed for targeted stands.
          </p>
        </Chapter>

        {/* 04 MENU BOARDS */}
        <Chapter
          id="menus"
          number="04"
          title="How can a menu board help fans decide faster?"
          visual={
            <Board>
              <MenuBoardBuilder />
            </Board>
          }
        >
          <p>A menu board is the last thing a fan reads before ordering. I gave each product a job, then built a working prototype that drafts a board from a stand's SKUs.</p>
          <p>An AI agent drafts the board and fixed rules check it, because brand rules and price formatting can't be left to a model. Built at AT&T Stadium, designed to scale across Legends' 400+ venues.</p>
        </Chapter>

        {/* 05 FOUNDATION */}
        <Chapter
          id="foundation"
          number="05"
          title="None of this works if the numbers don't add up."
          visual={
            <Board>
              <ReconcileDemo />
            </Board>
          }
        >
          <p>I reconciled 50,000+ transactions in Databricks SQL so revenue, units, transactions and average order value matched across both sales tables.</p>
          <p>The same tables fed the pricing model and the point-of-sale (POS) stadium metrics I validated for FIFA match analysis.</p>
        </Chapter>
      </div>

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

      <NextCase projectId="clinicalhours" to="/work/clinicalhours" name="ClinicalHours" line="Volunteer software for free clinics." />
    </CaseLayout>
  );
}
