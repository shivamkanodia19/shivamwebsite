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
} from "@/components/board";
import { BeforeAfterFlow } from "@/components/demos/clinicalhours/BeforeAfterFlow";
import { GrowthLoop, PilotBars } from "@/components/demos/clinicalhours/ClinicalTiles";
import { GrowthDemo } from "@/components/demos/clinicalhours/GrowthDemo";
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
              Students weren&apos;t the bottleneck. <em>Clinics were.</em>
            </>
          }
          lede="We started with a way for pre-health students to find clinical volunteering. Talking to hospitals and clinics changed it twice, and we rebuilt ClinicalHours as the system a free clinic runs its volunteers on. I owned how we found customers, priced it and grew it."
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

      <ChapterNav items={chChapters} />

      {/* 01 */}
      <Chapter
        id="pivots"
        number="01"
        title={
          <>
            Two pivots, both from <em>listening.</em>
          </>
        }
        visual={
          <Board>
            <Figure
              number="01"
              label="CUSTOMER DISCOVERY"
              title="Who told us we were wrong, and what we built instead."
              description="Each move came from a conversation, not a dashboard. The quote on each arrow is the reason we moved."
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
              <p className="chx-shot-note">A map of clinical opportunities near you. It answered the student&apos;s question. The clinic&apos;s question was harder.</p>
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
              <p className="chx-foot">The constraint I designed around: coordinator time, not student interest.</p>
            </Tile>
          </Board>
        }
      >
        <p>
          My co-founder brought me a rough MVP in December 2025: a way for pre-health students to find clinical volunteering. We launched in
          January. Then talking to people changed it twice.
        </p>
        <p>
          A hospital volunteer manager told us big hospitals already run legacy volunteer software, so we turned to free clinics. The free
          clinics told us the real problem: they weren&apos;t short on students. They were drowning in managing them.
        </p>
        <p>
          That moved the constraint. The scarce resource wasn&apos;t student interest, it was the coordinator&apos;s time. So we rebuilt
          ClinicalHours as the system a clinic runs its volunteers on.
        </p>
      </Chapter>

      {/* 02 */}
      <Chapter
        id="pilot"
        number="02"
        title={
          <>
            One clinic, its <em>whole</em> volunteer program.
          </>
        }
        visual={
          <Board>
            <Figure
              number="02"
              label="THE VOLUNTEER DESK"
              title="Spreadsheets in, one recruiting path out."
              description="The same volunteer desk before and after the pilot. Solid is what we shipped. Dashed is proposed or in development."
              badge="illustrative"
              legend={[
                { label: "shipped workflow", kind: "solid", color: "var(--accent-hot)" },
                { label: "student portal", kind: "dot", color: "var(--accent-hot)" },
                { label: "admin portal", kind: "dot", color: "var(--ink)" },
                { label: "proposed / in development", kind: "dashed", color: "var(--muted)" },
              ]}
              caption="Stage names are simplified. The before sources are illustrative of email-and-spreadsheet recruiting."
            >
              <BeforeAfterFlow />
            </Figure>
            <PilotBars />
            <Tile span={{ lg: 7, md: 6 }} className="chx-scope">
              <p className="kicker kicker-accent">Shipped vs. asked for next</p>
              <h3 className="chx-tile-title">The pilot wrote the roadmap.</h3>
              <div className="chx-scope-grid">
                <div>
                  <p className="chx-scope-head">Shipped to the pilot</p>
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
        <p>
          BCS Free Health Clinic was our first pilot. Before us, recruiting ran on email threads and spreadsheets, stitched together by hand.
        </p>
        <p>
          We moved the clinic&apos;s full volunteer program onto one role-based workflow: intake, review, interviews, onboarding. Students join a
          waitlist without making an account. Interviews sync to the clinic&apos;s calendar. Emails go out from templates by position, and a
          CSV import brought in every existing volunteer, so the clinic didn&apos;t start its roster from zero.
        </p>
        <p>
          In one cycle, applications rose 325%, and recruiting time fell by half. Then the clinic told us what it wanted next:
          automations, onboarding checklists and monthly evaluations. Those are drawn dashed, because they were proposed, not built.
        </p>
      </Chapter>

      {/* 03 */}
      <Chapter
        id="growth"
        number="03"
        title={
          <>
            Where the growth <em>came from.</em>
          </>
        }
        visual={
          <Board>
            <GrowthDemo />
            <GrowthLoop />
          </Board>
        }
      >
        <p>
          Early signups came steadily, but slowly. Instead of guessing which channel to push, I ran SQL over our signup, referral and retention
          data: where students came from, which ones brought friends, and which ones stayed.
        </p>
        <p>
          The answer pointed at pre-health student orgs and peer referrals, so we refocused our marketing there. The curve bent within two
          weeks. Make the same call below.
        </p>
      </Chapter>

      {/* 04 */}
      <Chapter
        id="business"
        number="04"
        title={
          <>
            Pricing and outreach, from <em>discovery.</em>
          </>
        }
        visual={
          <Board>
            <Tile span={12} className="chx-biz">
              <div>
                <p className="kicker kicker-accent">Pricing</p>
                <h3 className="chx-biz-title">Per clinic, per year.</h3>
                <p>Set at $750 to $1,250 from discovery with clinic admins, not from a guess about what software should cost.</p>
              </div>
              <div>
                <p className="kicker kicker-accent">Outreach</p>
                <h3 className="chx-biz-title">A lead pipeline I built.</h3>
                <p>Claude, a Gmail MCP integration and web scraping, built to find free clinics and reach them. It sourced our clinic leads.</p>
              </div>
              <div>
                <p className="kicker kicker-accent">Product</p>
                <h3 className="chx-biz-title">Two portals, one workflow.</h3>
                <p>React, TypeScript and Supabase, with separate student and admin portals. We shipped it with Claude Code and Codex.</p>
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
              <img src="/img/clinicalhours-pitch.jpg" alt="The ClinicalHours team pitching to judges" loading="lazy" width={480} height={320} />
              <figcaption>Pitching ClinicalHours.</figcaption>
            </Tile>
          </Board>
        }
      >
        <p>
          I owned clinic partnerships, pricing, go-to-market and the roadmap. From discovery with clinic admins, I set pricing at $750 to $1,250
          per clinic per year.
        </p>
        <p>
          For outreach, I built tooling with Claude, a Gmail MCP integration and web scraping that sourced our clinic leads. We built the
          product itself with Claude Code and Codex on React, TypeScript and Supabase.
        </p>
      </Chapter>

      {/* 05 */}
      <Chapter
        id="calls"
        number="05"
        title={
          <>
            The calls, and what they <em>cost.</em>
          </>
        }
        visual={<DecisionTable rows={chDecisions} />}
      />

      <div className="chx-closing">
        <NotClaiming items={chNotClaiming} />
        <StackLine items={chStack} />
      </div>

      <NextCase projectId="temper" to="/work/temper" name="Temper" line="A live options strategy lab on a paper account." />
    </CaseLayout>
  );
}
