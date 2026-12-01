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
  Tile,
  TryFirst,
} from "@/components/board";
import { DeskCompare } from "@/components/demos/clinicalhours/DeskCompare";
import { GrowthLoop, PilotBars } from "@/components/demos/clinicalhours/ClinicalTiles";
import { GrowthDemo } from "@/components/demos/clinicalhours/GrowthDemo";
import { UserGrowth } from "@/components/demos/clinicalhours/UserGrowth";
import { PivotPath } from "@/components/demos/clinicalhours/PivotPath";
import { caseStudies } from "@/data/caseStudies";
import {
  askedNext,
  chChapters,
  chDecisions,
  chMeta,
  chNotClaiming,
  chOwned,
  chReceipts,
  chRecognition,
  chStack,
  shippedToPilot,
} from "@/data/cases/clinicalhours";
import "./clinicalhours.css";

const study = caseStudies.clinicalhours;

const shift = [
  { k: "Customer", from: "Hospitals", to: "Free clinics" },
  { k: "Built for", from: "Students", to: "Clinic coordinators" },
  { k: "The job", from: "Find an opportunity", to: "Recruit, screen, onboard, schedule, track hours" },
];

export function ClinicalHoursPage() {
  return (
    <CaseLayout accent="clinical" current="clinicalhours" title="ClinicalHours case study | Shivam Kanodia">
      <div className="chx-cover">
        <CaseCover
          logo={{ src: study.logo, alt: "ClinicalHours logo", square: true }}
          meta={chMeta}
          thesis={
            <>
              Students weren&apos;t the bottleneck. Clinics were.
            </>
          }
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
              {study.siteLabel} <span aria-hidden="true">↗</span>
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
        title={
          <>
            Two pivots, both from talking to people.
          </>
        }
        visual={
          <Board>
            <Figure
              number="01"
              label="CUSTOMER DISCOVERY"
              title="Who told us we were wrong, and what we built instead."
              description="Each move came from a conversation. The quote on each arrow is why we moved."
              caption="Dashed: where we started. Filled: what ClinicalHours became."
            >
              <PivotPath />
            </Figure>
            <Tile span={{ lg: 7, md: 6 }} className="chx-shot">
              <p className="kicker kicker-accent">Where we started</p>
              <h3 className="chx-tile-title">The student side we launched with.</h3>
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
              <p className="chx-shot-note">A map of clinical opportunities near you. It worked for students. It didn&apos;t help clinics.</p>
            </Tile>
            <Tile span={{ lg: 5, md: 6 }} tone="paper" className="chx-shift">
              <p className="kicker kicker-accent">What the pivots changed</p>
              <h3 className="chx-tile-title">Same problem space, different customer.</h3>
              <dl className="chx-shift-list">
                {shift.map((row) => (
                  <div key={row.k}>
                    <dt>{row.k}</dt>
                    <dd>
                      <s>{row.from}</s>
                      <span aria-hidden="true">→</span>
                      <strong>{row.to}</strong>
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="chx-foot">What we designed around: the coordinator&apos;s time.</p>
            </Tile>
          </Board>
        }
      >
        <p>My co-founder brought me a rough MVP in December 2025. It helped pre-health students find clinical volunteering. We launched in January.</p>
        <p>Then a hospital volunteer manager told us big hospitals already have volunteer software. So we went to free clinics.</p>
        <p>
          Clinics weren&apos;t struggling to find students. They were struggling to manage them. So we rebuilt ClinicalHours for the
          coordinator.
        </p>
      </Chapter>

      {/* 02 */}
      <Chapter
        id="pilot"
        number="02"
        title={
          <>
            One clinic, its whole volunteer program.
          </>
        }
        visual={
          <Board>
            <Figure
              number="02"
              label="THE VOLUNTEER DESK"
              title="Spreadsheets in, one recruiting path out."
              description="The same volunteer desk before and after we deployed. Solid is what we shipped. Dashed is proposed or in development."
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
            <PilotBars />
            <Tile span={{ lg: 7, md: 6 }} className="chx-scope">
              <p className="kicker kicker-accent">Shipped vs. asked for next</p>
              <h3 className="chx-tile-title">The clinic told us what to build next.</h3>
              <div className="chx-scope-grid">
                <div>
                  <p className="chx-scope-head">Shipped to the clinic</p>
                  <ul className="chx-list chx-list-done">
                    {shippedToPilot.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="chx-scope-next">
                  <div className="chx-scope-headrow">
                    <p className="chx-scope-head">Asked for next</p>
                    <StatusStamp status="PROPOSED" dashed />
                  </div>
                  <ul className="chx-list chx-list-next">
                    {askedNext.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <p className="chx-scope-dev">
                    AI credential check <StatusStamp status="IN DEVELOPMENT" dashed />
                  </p>
                </div>
              </div>
            </Tile>
          </Board>
        }
      >
        <p>We deployed the MVP at BCS Free Health Clinic. Their recruiting ran on email threads and spreadsheets.</p>
        <p>
          We moved their whole volunteer program onto one workflow: intake, review, interviews, onboarding. A CSV import brought in every
          existing volunteer, so they didn&apos;t start from zero.
        </p>
        <p>
          Applications at the clinic rose 325%, and recruiting time dropped by half. The dashed items are what they asked for next.
          We didn&apos;t build those while I was there.
        </p>
      </Chapter>

      {/* 03 */}
      <Chapter
        id="growth"
        number="03"
        title={
          <>
            Where the growth came from.
          </>
        }
        visual={
          <Board>
            <Tile span={{ lg: 8, md: 6 }} className="chx-growth-tile">
              <UserGrowth />
            </Tile>
            <GrowthLoop />
          </Board>
        }
      >
        <p>Signups were steady but slow. Instead of guessing, I ran SQL on our signup, referral and retention data.</p>
        <p>
          It pointed at pre-health student orgs and peer referrals, so we put our marketing there. Growth picked up within two weeks. You can make the same call in the demo at the top of the page.
        </p>
      </Chapter>

      {/* 04 */}
      <Chapter
        id="business"
        number="04"
        title={
          <>
            Pricing and outreach came from talking to clinics.
          </>
        }
        visual={
          <Board>
            <Tile span={12} className="chx-biz">
              <div>
                <p className="kicker kicker-accent">Pricing</p>
                <h3 className="chx-biz-title">Per clinic, per year.</h3>
                <p>$750 to $1,250, based on what clinic admins told us in discovery.</p>
              </div>
              <div>
                <p className="kicker kicker-accent">Outreach</p>
                <h3 className="chx-biz-title">A lead pipeline I built.</h3>
                <p>It used an LLM and web scraping to find free clinics, then emailed them automatically. It sourced our clinic leads.</p>
              </div>
              <div>
                <p className="kicker kicker-accent">Product</p>
                <h3 className="chx-biz-title">Two portals, one workflow.</h3>
                <p>React, TypeScript and Supabase. Separate student and admin portals.</p>
              </div>
            </Tile>
            <Tile span={{ lg: 7, md: 6 }} tone="paper" className="chx-recog">
              <p className="kicker kicker-accent">Recognition</p>
              <h3 className="chx-tile-title">Where we pitched it.</h3>
              <ul>
                {chRecognition.map((item) => (
                  <li key={item.title}>
                    <strong>{item.title}</strong>
                    <span>{item.detail}</span>
                  </li>
                ))}
              </ul>
            </Tile>
            <Tile span={{ lg: 5, md: 6 }} flush className="chx-photo" as="figure">
              <img src="/img/clinicalhours-finalist-pitch.jpg" alt="Shivam and his co-founder pitching ClinicalHours as finalists" loading="lazy" width={750} height={750} />
              <figcaption>Pitching ClinicalHours as finalists.</figcaption>
            </Tile>
          </Board>
        }
      >
        <p>I owned clinic partnerships, pricing, go-to-market and the roadmap.</p>
        <p>I set the price after talking to clinic admins. I also built the outreach tool that found our clinic leads.</p>
      </Chapter>

      {/* 05 */}
      <Chapter
        id="calls"
        number="05"
        title={
          <>
            The calls, and what they cost.
          </>
        }
        visual={<DecisionTable rows={chDecisions} />}
      />

      <div className="chx-closing">
        <NotClaiming items={chNotClaiming} />
        <StackLine items={chStack} />
      </div>

      <NextCase projectId="zipline" to="/work/zipline" name="Zipline" line="Incoming: Commercial Strategy & Operations, Spring 2027." />
    </CaseLayout>
  );
}
