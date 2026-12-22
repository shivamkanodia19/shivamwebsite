import {
  Board,
  CaseCover,
  CaseLayout,
  Chapter,
  ChapterNav,
  DecisionTable,
  NextCase,
  StackLine,
  Tile,
  TryFirst,
} from "@/components/board";
import { MenuBoardBuilder, PricingSimulator } from "@/components/demos/legends";
import { caseStudies } from "@/data/caseStudies";
import { legendsChapters, legendsDecisions, legendsStack } from "@/data/cases/legends";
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
        role={study.role}
        when={`${study.when}, ${study.place}`}
        thesis="AT&T Stadium & the Dallas Cowboys."
        lede="I spent the summer on food and beverage there, working on new menu concepts, pricing and menu boards."
        receipts={[
          { value: "$3.6M", label: "projected annual uplift from fan-friendly pricing" },
          { value: "1,400+", label: "SKUs modeled from historical price elasticity" },
          { value: "50,000+", label: "transactions reconciled in Databricks SQL" },
        ]}
        note="Presented to AT&T Stadium venue and F&B stakeholders"
      />

      <TryFirst lead="Pick an item and lower its price.">
        <Board>
          <PricingSimulator />
        </Board>
      </TryFirst>

      <ChapterNav items={legendsChapters} />

      <div className="lg-chapters">
        {/* 01 PRICING: the simulator above is its visual */}
        <Chapter
          id="pricing"
          number="01"
          title="Which items can we price down and still grow revenue?"
        >
          <p>
            I started by reconciling 50,000+ transactions in Databricks SQL, so revenue matched across both sales tables. I also validated the stadium's
            point-of-sale metrics for FIFA match analysis.
          </p>
          <p>
            Then I modeled 1,400+ SKUs from historical price elasticity and sales heatmaps, and set a break-even bar for each item. Items that cleared it
            went into an A/B pilot I designed for targeted stands.
          </p>
        </Chapter>

        {/* 02 NEW CONCEPTS */}
        <Chapter
          id="concepts"
          number="02"
          title="What's missing from the menu?"
          visual={
            <Board>
              <Tile span={12} tone="tint" className="lg-rec">
                <p className="lg-rec-title">I recommended two rice-bowl concepts for a concert menu launch.</p>
                <p className="lg-rec-note">Built mostly from ingredients the stadium already stocks. I flagged the few that needed sourcing.</p>
              </Tile>
            </Board>
          }
        >
          <p>
            I audited the stadium's menu, benchmarked 10+ NFL venues and nearby DFW restaurants, and layered on DFW fan demographics. Then I checked
            ingredients against what the stadium already stocks.
          </p>
        </Chapter>

        {/* 03 MENU BOARDS */}
        <Chapter
          id="menus"
          number="03"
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
      </div>

      <section className="chapter lg-tradeoffs" aria-labelledby="tradeoffs-title">
        <div className="chapter-head">
          <h2 id="tradeoffs-title" className="chapter-title">
            Trade-offs
          </h2>
        </div>
        <DecisionTable rows={legendsDecisions} />
      </section>

      <div className="lg-close">
        <StackLine items={legendsStack} />
      </div>

      <NextCase projectId="clinicalhours" to="/work/clinicalhours" name="ClinicalHours" line="Volunteer software for free clinics." />
    </CaseLayout>
  );
}
