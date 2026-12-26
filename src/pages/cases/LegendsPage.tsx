import { Board, CaseBrief, CaseCover, CaseLayout, Chapter, NextCase, TryFirst } from "@/components/board";
import { MenuBoardBuilder, PricingSimulator } from "@/components/demos/legends";
import { caseStudies } from "@/data/caseStudies";

const study = caseStudies.legends;

export function LegendsPage() {
  return (
    <CaseLayout accent="legends" current="legends" title="Legends Global case study | Shivam Kanodia">
      <CaseCover
        logo={{ src: study.logo, alt: "Legends Global logo", invert: true }}
        role={study.role}
        when={`${study.when}, ${study.place}`}
        thesis="AT&T Stadium & the Dallas Cowboys."
      />

      <CaseBrief
        problem="Find food and drinks that could cost fans less and still grow revenue."
        did="Modeled 1,400+ items from past sales, set a break-even for each, and designed an A/B pilot for the ones that cleared it."
        result="The new pricing is projected to add $3.6M a year. I presented it to the stadium's venue and food and beverage teams."
        tools="Databricks SQL, price elasticity models, LLMs, AI agents"
      />

      <TryFirst lead="Pick an item and lower its price.">
        <Board>
          <PricingSimulator />
        </Board>
      </TryFirst>

      <Chapter id="menus" title="Menu boards that are easier to order from" visual={<Board><MenuBoardBuilder /></Board>}>
        <p>I built a working prototype where an AI agent drafts a stand's menu board. Fixed rules check it, because brand and prices can't be left to a model.</p>
      </Chapter>

      <Chapter id="concepts" title="Two rice bowls for the concert menu">
        <p>I compared the menu with 10+ NFL venues and nearby restaurants, then recommended two rice bowls made mostly from ingredients the stadium already stocks.</p>
      </Chapter>

      <NextCase projectId="clinicalhours" to="/work/clinicalhours" name="ClinicalHours" line="Volunteer software for free clinics." />
    </CaseLayout>
  );
}
