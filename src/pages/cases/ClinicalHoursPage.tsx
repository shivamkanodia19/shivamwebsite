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
  Tile,
  TryFirst,
} from "@/components/board";
import { DeskCompare } from "@/components/demos/clinicalhours/DeskCompare";
import { GrowthDemo } from "@/components/demos/clinicalhours/GrowthDemo";
import { UserGrowth } from "@/components/demos/clinicalhours/UserGrowth";
import { PivotPath } from "@/components/demos/clinicalhours/PivotPath";
import { caseStudies } from "@/data/caseStudies";
import { chChapters, chDecisions, chMeta, chNotClaiming, chOwned, chReceipts, chRecognition, chStack } from "@/data/cases/clinicalhours";
import "./clinicalhours.css";

const study = caseStudies.clinicalhours;

export function ClinicalHoursPage() {
  return (
    <CaseLayout accent="clinical" current="clinicalhours" title="ClinicalHours case study | Shivam Kanodia">
      <div className="chx-cover">
        <CaseCover
          logo={{ src: study.logo, alt: "ClinicalHours logo", square: true }}
          meta={chMeta}
          thesis={<>Students weren&apos;t the bottleneck. Clinics were.</>}
          lede="We started as a way for pre-health students to find clinical volunteering. Talking to clinics changed it twice. I owned how we found customers, priced it and grew it."
          receipts={chReceipts}
          owned={{ items: chOwned }}
          actions={
            <TrackedLink
              className="chx-site"
              href={study.site}
              target="_blank"
              rel="noopener noreferrer"
              tracking={{
                eventName: "element_clicked",
                properties: {
                  element_id: "case-clinical-site",
                  label: "ClinicalHours site",
                  section_id: "work",
                  destination_type: "external",
                },
              }}
            >
              {study.siteLabel} <span className="arr arr-ne" aria-hidden="true">↗</span>
            </TrackedLink>
          }
        />
      </div>

      <TryFirst lead="Choose where to put the marketing push and watch what happens to signups. This is the call the data made for us.">
        <Board>
          <GrowthDemo />
        </Board>
      </TryFirst>

      <ChapterNav items={chChapters} />

      {/* 01 */}
      <Chapter
        id="pivots"
        number="01"
        className="chx-chapter"
        title="Two pivots, both from talking to people."
        visual={
          <>
            <div className="chx-split">
              <figure className="chx-shot">
                <div className="chx-browser">
                  <div className="chx-browser-bar" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <span>clinicalhours.org</span>
                  </div>
                  <img
                    src="/img/clinicalhours-product.png"
                    alt="ClinicalHours opportunity map: clusters of clinical volunteering sites across Texas, with filters for saved opportunities and search radius."
                    loading="lazy"
                    width={1800}
                    height={1039}
                  />
                </div>
                <figcaption>Where we started: the student side we launched with.</figcaption>
              </figure>
              <div className="chx-aside">
                <p>My co-founder brought me a rough MVP in December 2025: a map of clinical volunteering for pre-health students. We launched in January.</p>
                <p>It worked for students. It didn&apos;t help clinics. Two conversations moved us, first to free clinics, then to the coordinator who runs their volunteers.</p>
              </div>
            </div>
            <Board className="chx-after">
              <Figure
                number="01"
                label="CUSTOMER DISCOVERY"
                title="Who told us we were wrong, and what we built instead."
                caption="Dashed: where we started. Filled: what ClinicalHours became."
              >
                <PivotPath />
              </Figure>
            </Board>
          </>
        }
      />

      {/* 02 */}
      <Chapter
        id="pilot"
        number="02"
        className="chx-chapter"
        title="One clinic, its whole volunteer program."
        visual={
          <Board>
            <Figure
              number="02"
              label="THE VOLUNTEER DESK"
              title="Spreadsheets in, one recruiting path out."
              badge="illustrative"
              legend={[
                { label: "shipped workflow", kind: "solid", color: "var(--accent-hot)" },
                { label: "student portal", kind: "dot", color: "var(--accent-hot)" },
                { label: "admin portal", kind: "dot", color: "var(--ink)" },
                { label: "proposed / in development", kind: "dashed", color: "var(--muted)" },
              ]}
              caption="Stage names are simplified. The before sources are illustrative of email-and-spreadsheet recruiting."
            >
              <DeskCompare />
            </Figure>
          </Board>
        }
      >
        <p>
          We deployed the MVP at BCS Free Health Clinic, where recruiting ran on email threads and spreadsheets. We moved their whole volunteer
          program onto one workflow, and a CSV import brought in every existing volunteer.
        </p>
        <p>Drag the handle to compare. The dashed items are what the clinic asked for next. We didn&apos;t build those while I was there.</p>
      </Chapter>

      {/* 03 */}
      <Chapter
        id="growth"
        number="03"
        className="chx-chapter"
        title="Where the growth came from."
        visual={
          <div className="chx-split chx-split-chart">
            <Tile className="chx-growth-tile">
              <UserGrowth showDirectory={false} />
            </Tile>
            <div className="chx-aside">
              <p>Signups were steady but slow. Instead of guessing, I ran SQL on our signup, referral and retention data.</p>
              <p>It pointed at pre-health student orgs and peer referrals, so we put our marketing there. Growth picked up within two weeks.</p>
            </div>
          </div>
        }
      />

      {/* 04 */}
      <Chapter
        id="business"
        number="04"
        className="chx-chapter"
        title="Pricing and outreach came from talking to clinics."
        visual={
          <Board>
            <Tile span={{ lg: 5, md: 6 }} flush className="chx-photo" as="figure">
              <img src="/img/clinicalhours-finalist-pitch.jpg" alt="Shivam and his co-founder pitching ClinicalHours as finalists" loading="lazy" width={750} height={750} />
              <figcaption>Pitching ClinicalHours as finalists.</figcaption>
            </Tile>
            <Tile span={{ lg: 7, md: 6 }} tone="paper" className="chx-recog">
              <p className="kicker kicker-accent">Where we pitched it</p>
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
      >
        <p>I set the price at $750 to $1,250 per clinic, per year, from what clinic admins told us in discovery.</p>
        <p>I also built our outreach pipeline. It used an LLM and web scraping to find free clinics, then emailed them automatically. It sourced our clinic leads.</p>
      </Chapter>

      {/* 05 */}
      <Chapter id="calls" number="05" className="chx-chapter" title="The calls I made, and what they cost." visual={<DecisionTable rows={chDecisions} />} />

      <div className="chx-closing">
        <NotClaiming items={chNotClaiming} />
        <StackLine items={chStack} />
      </div>

      <NextCase projectId="zipline" to="/work/zipline" name="Zipline" line="Incoming: Commercial Strategy & Operations, Spring 2027." />
    </CaseLayout>
  );
}
