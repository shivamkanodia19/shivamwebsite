import { useRef, useState } from "react";
import { contactLinks } from "@/data/contact";
import { TrackedLink } from "@/analytics/TrackedLink";
import { CaseLink, type CaseProjectId } from "@/components/CaseLink";
import { useSectionTracking } from "@/analytics/useSectionTracking";
import { tileProps } from "@/components/board/tileProps";
import { StatusStamp } from "@/components/board/StatusStamp";
import { PullQuote } from "@/components/board/PullQuote";
import { accentStyle } from "@/components/board/accents";
import { useInViewLoop, useLoopTimer } from "@/components/board/useInViewLoop";
import { ExperienceCards } from "@/components/landing/ExperienceCards";
import "@/components/landing/landing.css";

const trackedSections = [
  { id: "work", label: "Experience" },
  { id: "selected", label: "Selected work" },
  { id: "recognition", label: "Recognition" },
  { id: "resume", label: "Resume" },
] as const;

/* ---------------------------------------------------------------- */
/* In this issue                                                     */
/* ---------------------------------------------------------------- */

type IssueRow = { n: string; projectId: CaseProjectId; to: string; company: string; role: string; line: string; status: string; tone: string };

const issueRows: IssueRow[] = [
  { n: "01", projectId: "matic", to: "/work/matic", company: "Matic", role: "Software Engineering Intern", line: "Retrieve, don't dump: drafts built only from the chart sections a request touches, and a physician approves every reply.", status: "In physician testing", tone: "matic" },
  { n: "02", projectId: "legends", to: "/work/legends", company: "Legends Global", role: "Business Insights Intern", line: "Which stadium prices can come down while total revenue grows? A model, a pilot design, and a menu-board optimizer.", status: "Projected", tone: "legends" },
  { n: "03", projectId: "clinicalhours", to: "/work/clinicalhours", company: "ClinicalHours", role: "Co-founder", line: "Students weren't the bottleneck. Clinics were. So we rebuilt it as the system a clinic runs its volunteers on.", status: "Pilot", tone: "clinical" },
  { n: "04", projectId: "temper", to: "/work/temper", company: "Temper", role: "Personal build", line: "A live options strategy lab on a paper account: four engine roles, one writer per concern.", status: "Paper only", tone: "temper" },
  { n: "05", projectId: "zipline", to: "/work/zipline", company: "Zipline", role: "Commercial Strategy & Operations", line: "Next stop. How I'd break down growing a delivery business: demand, supply, unit economics.", status: "Incoming", tone: "zipline" },
];

function IssueToc() {
  return (
    <nav className="issue" aria-label="In this issue">
      <div className="issue-head">
        <span className="kicker">In this issue</span>
        <span className="kicker">The 10-second version</span>
      </div>
      <ol>
        {issueRows.map((row) => (
          <li key={row.n}>
            <CaseLink to={row.to} projectId={row.projectId} className={`issue-row issue-${row.tone}`}>
              <span className="issue-num">{row.n}</span>
              <span className="issue-company">
                <strong>{row.company}</strong>
                <small>{row.role}</small>
              </span>
              <span className="issue-status"><StatusStamp status={row.status} /></span>
              <span className="issue-line">{row.line}</span>
              <span className="issue-arrow" aria-hidden="true">→</span>
            </CaseLink>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ---------------------------------------------------------------- */
/* Legends cover story band                                          */
/* ---------------------------------------------------------------- */

function VenueField() {
  return (
    <svg className="cover-field" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="venue-dot" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="10" cy="10" r="2" fill="#2C2F36" />
        </pattern>
      </defs>
      <rect width="400" height="400" fill="url(#venue-dot)" />
      <circle cx="130" cy="190" r="4" fill="#F2B33D" />
    </svg>
  );
}

const questions = [
  { q: "Are we missing high-potential products?", a: "Benchmarked peer NFL venues and DFW fan demographics, then recommended new concepts." },
  { q: "Which items can we price down while growing total revenue?", a: "Modeled fan-friendly pricing from historical price elasticity, and designed a pilot to test it." },
  { q: "How do menu boards help fans decide faster and buy more?", a: "Built a working prototype that drafts a board from a stand's selected SKUs." },
];

function LegendsCoverBand() {
  return (
    <section className="cover-band" aria-labelledby="cover-band-title" style={accentStyle("legends")}>
      <VenueField />
      <div className="site-container cover-band-grid">
        <div className="cover-band-main">
          <p className="kicker kicker-hot">The cover story · Legends Global × AT&amp;T Stadium</p>
          <h2 id="cover-band-title" className="cover-band-title">
            One stadium, <em>three questions,</em> and tools designed to scale to 400+ venues.
          </h2>
          <p className="cover-band-body">
            I spent the summer on food and beverage decisions for the Dallas Cowboys' stadium. Every project ran Question, then Method, then Recommendation. The pricing model stood on sales data I reconciled in Databricks SQL.
          </p>
          <dl className="cover-band-receipts" aria-label="Status of the work">
            <div>
              <dt>$3.6M</dt>
              <dd>annual uplift from fan-friendly pricing</dd>
              <dd><StatusStamp status="Projected" variant="dark" /></dd>
            </div>
            <div>
              <dt>1,400+</dt>
              <dd>SKUs in the pricing model</dd>
              <dd><StatusStamp status="Modeled" variant="dark" /></dd>
            </div>
            <div>
              <dt>A/B pilot</dt>
              <dd>for targeted stands</dd>
              <dd><StatusStamp status="Designed" variant="dark" /></dd>
            </div>
          </dl>
          <CaseLink to="/work/legends" projectId="legends" className="button button-light cover-band-cta">
            Read the full story <span aria-hidden="true">→</span>
          </CaseLink>
        </div>
        <ol className="cover-band-questions">
          {questions.map((item, index) => (
            <li key={item.q}>
              <span className="cover-q-num">Q{index + 1}</span>
              <div>
                <p className="cover-q">{item.q}</p>
                <p className="cover-a">{item.a}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- */
/* Beyond the internships                                            */
/* ---------------------------------------------------------------- */

const engineLog = [
  ["orders", "fill synced"],
  ["entries", "signal skipped, reason logged"],
  ["exits", "trailing stop checked"],
  ["orders", "reprice step 1 of 6"],
  ["ledger", "positions reconciled"],
  ["entries", "contract selected"],
  ["exits", "max-hold exit planned"],
  ["ledger", "snapshot written"],
] as const;

const lanes = [
  { role: "orders", cadence: "30s", period: 2.2 },
  { role: "exits", cadence: "60s", period: 4.4 },
  { role: "entries", cadence: "60s", period: 4.4 },
  { role: "ledger", cadence: "60s", period: 4.4 },
] as const;

function TemperTile() {
  const ref = useRef<HTMLDivElement>(null);
  const { active, reduced } = useInViewLoop(ref);
  const [head, setHead] = useState(0);
  useLoopTimer(active, 1400, () => setHead((value) => (value + 1) % engineLog.length));
  const rows = Array.from({ length: 4 }, (_, i) => engineLog[(head + engineLog.length - i) % engineLog.length]);
  return (
    <CaseLink to="/work/temper" projectId="temper" {...tileProps({ span: { lg: 7, md: 6 }, rows: 2, lift: true, className: `temper-tile ${active ? "is-active" : ""}` })}>
      <p className="kicker temper-kicker"><i className="kicker-dot" aria-hidden="true" />Live · paper trading only</p>
      <h3 className="beyond-title">Temper</h3>
      <p className="temper-copy">
        A strategy lab that tests options swing strategies live on an Alpaca paper account. It shows every trade: the fill, the exit plan, the exit reason, and why a signal did not become an order.
      </p>
      <div ref={ref} className="temper-log" aria-hidden="true">
        <p className="kicker">Engine log · illustrative, event types only</p>
        <ul>
          {(reduced ? engineLog.slice(0, 4) : rows).map(([role, event], i) => (
            <li key={`${head}-${i}`}>
              <b>{role}</b>
              <span>{event}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="temper-lanes" aria-hidden="true">
        {lanes.map((lane, index) => (
          <div key={lane.role} className="temper-lane">
            <span>{lane.role}</span>
            <div className="temper-track">
              <i style={{ animationDuration: `${lane.period}s`, animationDelay: `${-index * 0.9}s` }} />
              {lane.role === "orders" ? <i style={{ animationDuration: `${lane.period}s`, animationDelay: `${-lane.period / 2}s` }} /> : null}
            </div>
            <b>{lane.cadence}</b>
          </div>
        ))}
      </div>
      <p className="temper-foot">
        <span>Four engine roles, one writer per concern, compare-and-set state changes.</span>
        <span className="beyond-open">See it live <span aria-hidden="true">→</span></span>
      </p>
    </CaseLink>
  );
}

function BeyondInternships() {
  return (
    <section id="selected" className="sec" aria-labelledby="selected-title">
      <div className="site-container">
        <div className="sec-head">
          <h2 id="selected-title">Beyond the <em>internships.</em></h2>
          <p>A system I run on my own time, research I presented, and the things I build for fun.</p>
        </div>
        <div className="board">
          <TemperTile />

          <TrackedLink
            href="/img/research-poster.jpg"
            target="_blank"
            rel="noopener noreferrer"
            {...tileProps({ span: { lg: 5, md: 3 }, lift: true, className: "research-tile" })}
            tracking={{ eventName: "element_clicked", properties: { element_id: "research-poster", label: "Research poster", section_id: "selected", destination_type: "project" } }}
          >
            <div className="research-copy">
              <p className="kicker">Research · Texas A&amp;M</p>
              <h3 className="beyond-title beyond-title-sm">Cattle futures forecasting</h3>
              <p>
                A cattle-economics decision tool with 65 inputs across 6 cost categories, plus walk-forward SARIMA and ensemble forecasts of CME cattle futures. Presented at Student Research Week.
              </p>
              <span className="beyond-open">View the poster <span aria-hidden="true">↗</span></span>
            </div>
            <div className="research-poster">
              <img src="/img/research-poster.jpg" alt="Cattle futures forecasting research poster" width="483" height="378" loading="lazy" />
            </div>
          </TrackedLink>

          <CaseLink to="/projects" projectId="projects" {...tileProps({ span: { lg: 5, md: 3 }, tone: "dark", lift: true, className: "projects-tile" })}>
            <p className="kicker kicker-on-dark">Builds + competitions</p>
            <h3 className="beyond-title beyond-title-sm">Games, trading tools, and hackathon builds.</h3>
            <div className="projects-stack" aria-hidden="true">
              <img src="/img/sideline-saturday-catch.png" alt="" loading="lazy" />
              <img src="/img/felt-blackjack.png" alt="" loading="lazy" />
              <img src="/img/alphaforge-leaderboard.png" alt="" loading="lazy" />
            </div>
            <span className="projects-btn">All projects <span aria-hidden="true">→</span></span>
          </CaseLink>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- */
/* Recognition                                                       */
/* ---------------------------------------------------------------- */

const medals: { mark: string; title: string; detail: string }[] = [
  { mark: "3rd", title: "Meloy Bullet Pitch", detail: "3rd of 60" },
  { mark: "3rd", title: "Good Bull Pitch", detail: "3rd place" },
  { mark: "3rd", title: "Aggies Invent", detail: "3rd Overall and Most Feasible" },
  { mark: "C6", title: "Aggie Venture Fund", detail: "Cohort 6" },
  { mark: "SRW", title: "Student Research Week", detail: "Presented, Texas A&M" },
];

function Recognition() {
  return (
    <section id="recognition" className="sec" aria-labelledby="recognition-title">
      <div className="site-container">
        <div className="sec-head">
          <h2 id="recognition-title">Selected and <em>placed.</em></h2>
          <p>Competitions, cohorts, and the occasional barbell.</p>
        </div>
        <div className="board recog-board">
          <div {...tileProps({ span: { lg: 4, md: 2 }, className: "award award-yc" })}>
            <p className="kicker">ClinicalHours</p>
            <p className="award-big">
              <b>Top 10%</b> of Y Combinator applicants
            </p>
          </div>
          <div {...tileProps({ span: { lg: 4, md: 2 }, flush: true, className: "award award-photo" })}>
            <img src="/img/clinicalhours-win.jpg" alt="ClinicalHours team at Good Bull Pitch" loading="lazy" />
          </div>
          <div {...tileProps({ span: { lg: 4, md: 2 }, className: "award award-eh" })}>
            <p className="kicker">EH EDGE · 2026 cohort</p>
            <p className="award-big">
              <b>1 of 35</b> selected for the cohort
            </p>
          </div>
          {medals.map((medal) => (
            <div key={medal.title} {...tileProps({ span: { lg: 2, md: 2 }, className: "award award-medal" })}>
              <span className="medal">{medal.mark}</span>
              <div>
                <strong>{medal.title}</strong>
                <span>{medal.detail}</span>
              </div>
            </div>
          ))}
          <TrackedLink
            href="https://www.openpowerlifting.org/u/shivamkanodia"
            target="_blank"
            rel="noopener noreferrer"
            {...tileProps({ span: { lg: 2, md: 2 }, lift: true, className: "award award-medal" })}
            tracking={{ eventName: "element_clicked", properties: { element_id: "powerlifting", label: "Powerlifting", section_id: "recognition", destination_type: "external" } }}
          >
            <span className="medal">1st</span>
            <div>
              <strong>Three first-place USAPL meets <span aria-hidden="true">↗</span></strong>
              <span>152.5 kg competition bench</span>
            </div>
          </TrackedLink>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- */
/* Contact                                                           */
/* ---------------------------------------------------------------- */

function Contact() {
  return (
    <section id="resume" className="sec" aria-labelledby="contact-title">
      <div className="site-container">
        <div className="contact-tile">
          <div>
            <p className="kicker kicker-on-dark">Contact</p>
            <h2 id="contact-title" className="contact-title">
              Let's <em>talk.</em>
            </h2>
            <p className="contact-line">Questions about a case, or a system you're building? Email is the fastest way to reach me.</p>
          </div>
          <div className="contact-links">
            <TrackedLink href={`mailto:${contactLinks.email}`} tracking={{ eventName: "contact_clicked", properties: { channel: "email" } }}>
              <span><small>Email</small>{contactLinks.email}</span>
              <span aria-hidden="true">→</span>
            </TrackedLink>
            <TrackedLink href={contactLinks.linkedin} target="_blank" rel="noopener noreferrer" tracking={{ eventName: "contact_clicked", properties: { channel: "linkedin" } }}>
              <span><small>LinkedIn</small>in/shivamkanodia19</span>
              <span aria-hidden="true">↗</span>
            </TrackedLink>
            <TrackedLink href="/resume.pdf" target="_blank" rel="noopener noreferrer" tracking={{ eventName: "resume_viewed", properties: { placement: "resume-section" } }}>
              <span><small>Resume</small>One page, PDF</span>
              <span aria-hidden="true">↗</span>
            </TrackedLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- */

export function ProfileSections() {
  useSectionTracking(trackedSections);

  return (
    <div className="page-sections">
      <section id="work" className="sec sec-work" aria-labelledby="work-title">
        <div className="site-container">
          <IssueToc />
          <div className="sec-head xp-head">
            <h2 id="work-title">Where I've done the <em>work.</em></h2>
            <p>Two internships and a startup this year, and one more internship next spring.</p>
          </div>
          <ExperienceCards />
        </div>
      </section>

      <LegendsCoverBand />

      <section className="sec quote-sec" aria-label="What physicians taught me" style={accentStyle("matic")}>
        <div className="site-container">
          <PullQuote size="lg" cite="What sitting with physicians changed · PulseMatic at Matic">
            Physicians cared more about whether they could trust the output, whether it fit their workflow, and whether it actually saved them time.
          </PullQuote>
        </div>
      </section>

      <BeyondInternships />
      <Recognition />
      <Contact />
    </div>
  );
}
