import { TrackedLink } from "@/analytics/TrackedLink";
import { Board, CaseBrief, CaseCover, CaseLayout, Chapter, NextCase, Tile } from "@/components/board";
import { DeskCompare } from "@/components/demos/clinicalhours/DeskCompare";
import { GrowthDemo } from "@/components/demos/clinicalhours/GrowthDemo";
import { ProductShots } from "@/components/demos/clinicalhours/ProductShots";
import { caseStudies } from "@/data/caseStudies";
import { chRecognition } from "@/data/cases/clinicalhours";
import "./clinicalhours.css";

const study = caseStudies.clinicalhours;

export function ClinicalHoursPage() {
  return (
    <CaseLayout accent="clinical" current="clinicalhours" title="ClinicalHours case study | Shivam Kanodia">
      <div className="chx-cover">
        <CaseCover
          logo={{ src: study.logo, alt: "ClinicalHours logo", square: true }}
          role={study.role}
          when={`${study.when}, ${study.place}`}
          thesis="Volunteer software for free clinics."
          actions={
            <TrackedLink
              href={study.site}
              target="_blank"
              rel="noopener noreferrer"
              tracking={{ eventName: "element_clicked", properties: { element_id: "case-clinical-site", label: "ClinicalHours site", section_id: "work", destination_type: "external" } }}
            >
              {study.siteLabel} <span className="arr arr-ne" aria-hidden="true">↗</span>
            </TrackedLink>
          }
        />
      </div>

      <CaseBrief
        problem="Free clinics recruit and track volunteers over email threads and spreadsheets."
        did="Co-founded it from a rough first version. I ran clinic partnerships, pricing and growth, and set the roadmap from what clinics told us."
        result="More than 1,000 students signed up. At our partner clinic, volunteer applications rose 325% and recruiting took half the time."
        tools="React, TypeScript, Supabase, SQL, LLMs"
      />

      <Chapter id="product" title="It started as a map for students" visual={<ProductShots />}>
        <p>Then clinics told us their problem wasn't finding volunteers. It was managing them. So we built for the coordinator who does that job.</p>
      </Chapter>

      <Chapter id="pilot" title="One clinic, its whole volunteer program" visual={<DeskCompare />}>
        <p>BCS Free Health Clinic moved everything onto it, from recruiting to hours. A CSV import brought in every existing volunteer.</p>
      </Chapter>

      <Chapter id="try-first" title="Finding what grew it" visual={<Board><GrowthDemo /></Board>}>
        <p>Signups were steady but slow. I ran SQL on our data, and it pointed to pre-health student orgs and peer referrals, so we put our marketing there.</p>
      </Chapter>

      <Chapter
        id="business"
        title="Where we pitched it"
        visual={
          <Board>
            <Tile span={{ lg: 5, md: 6 }} flush className="chx-photo" as="figure">
              <img src="/img/clinicalhours-finalist-pitch.jpg" alt="Shivam and his co-founder pitching ClinicalHours as finalists" loading="lazy" width={750} height={750} />
            </Tile>
            <Tile span={{ lg: 7, md: 6 }} tone="paper" className="chx-recog">
              <ul>
                {chRecognition.map((item) => (
                  <li key={item.title}>
                    <strong>{item.title}</strong>
                    <span>{item.detail}</span>
                  </li>
                ))}
              </ul>
            </Tile>
          </Board>
        }
      />

      <NextCase projectId="matic" to="/work/matic" name="Matic" line="An AI inbox that drafts replies for physicians." />
    </CaseLayout>
  );
}
