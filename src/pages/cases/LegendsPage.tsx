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
        did="Modeled prices for 1,400+ items, designed an A/B pilot, built a menu board prototype and recommended two rice bowls for the concert menu."
        result="The new pricing is projected to add $3.6M a year. I presented it to the stadium's venue and food and beverage teams."
        tools="Databricks SQL, price elasticity models, LLMs, AI agents"
      />

      <TryFirst lead="Pick an item and lower its price.">
        <Board>
          <PricingSimulator />
        </Board>
      </TryFirst>

      <Chapter id="menus" title="Menu board prototype" visual={<Board><MenuBoardBuilder /></Board>}>
        <p>An AI agent drafts a stand's board, and fixed rules check the brand and prices.</p>
      </Chapter>

      <NextCase projectId="clinicalhours" to="/work/clinicalhours" name="ClinicalHours" line="Volunteer software for free clinics." />
    </CaseLayout>
  );
}
