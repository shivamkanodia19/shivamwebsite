import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { contactLinks } from "@/data/contact";
import { TrackedLink } from "@/analytics/TrackedLink";
import { CaseLink, type CaseProjectId } from "@/components/CaseLink";
import { useSectionTracking } from "@/analytics/useSectionTracking";
import { tileProps } from "@/components/board/tileProps";
import { StatusStamp } from "@/components/board/StatusStamp";
import { accentStyle } from "@/components/board/accents";
import { useInViewLoop, useLoopTimer } from "@/components/board/useInViewLoop";
import { AnimatedBeam, type BeamNode } from "@/components/board/AnimatedBeam";
import { UserGrowth } from "@/components/demos/clinicalhours/UserGrowth";
import { AvfTile, VeloTile } from "@/components/landing/AvfVelo";
import { ExperienceBlock } from "@/components/landing/ExperienceBlock";
import { useSectionTint } from "@/components/landing/useSectionTint";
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
  { n: "01", projectId: "matic", to: "/work/matic", company: "Matic", role: "Software Engineering Intern", line: "Drafts only pull the chart sections a request needs. A physician approves every reply.", status: "In physician testing", tone: "matic" },
  { n: "02", projectId: "legends", to: "/work/legends", company: "Legends Global", role: "Business Insights Intern", line: "AT&T Stadium & the Dallas Cowboys. Which prices can drop while revenue still grows? I modeled it and designed a test.", status: "Projected", tone: "legends" },
  { n: "03", projectId: "clinicalhours", to: "/work/clinicalhours", company: "ClinicalHours", role: "Co-founder", line: "We built for the clinic coordinator, not the student.", status: "MVP deployed", tone: "clinical" },
  { n: "04", projectId: "zipline", to: "/work/zipline", company: "Zipline", role: "Commercial Strategy & Operations", line: "Starting spring 2027. How I'd think about growing a delivery business.", status: "Incoming", tone: "zipline" },
];

const toneTint: Record<string, string> = {
  matic: "var(--matic-tint)",
  legends: "var(--gold-tint)",
  clinical: "var(--clinical-tint)",
  zipline: "var(--zipline-tint)",
};

function IssueToc() {
  const [hot, setHot] = useState<number | null>(null);
  const reduced = useReducedMotion();
  return (
    <nav className="issue" aria-label="In this issue">
      <div className="issue-head">
        <span className="kicker">In this issue</span>
        <span className="kicker">The short version</span>
      </div>
      <ol
        onMouseLeave={() => setHot(null)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHot(null);
        }}
      >
        {issueRows.map((row, index) => (
          <li key={row.n}>
            <CaseLink
              to={row.to}
              projectId={row.projectId}
              className={`issue-row issue-${row.tone} ${hot === index ? "is-hot" : ""}`}
              onMouseEnter={() => setHot(index)}
              onFocus={() => setHot(index)}
            >
              <AnimatePresence>
                {hot === index ? (
                  <motion.span
                    key="hl"
                    layoutId="issue-highlight"
                    className="issue-hl"
                    aria-hidden="true"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, backgroundColor: toneTint[row.tone] }}
                    exit={{ opacity: 0 }}
                    transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 40, mass: 0.9, opacity: { duration: 0.18 } }}
                  />
                ) : null}
              </AnimatePresence>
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

function DotField() {
  return (
    <svg className="cover-field" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
      <rect width="400" height="400" fill="url(#cover-dot)" />
    </svg>
  );
}

type CoverStory = {
  id: string;
  accent: "matic" | "legends" | "clinical";
  projectId: CaseProjectId;
  to: string;
  kicker: string;
  title: string;
  body: string;
  flow: { label: string; nodes: BeamNode[] };
  receipts: { value: string; label: string; status: string }[];
  questions: { q: string; a: string }[];
};

const coverStories: CoverStory[] = [
  {
    id: "matic",
    accent: "matic",
    projectId: "matic",
    to: "/work/matic",
    kicker: "Matic × PulseMatic",
    title: "An AI inbox physicians can trust.",
    body: "Physicians lose hours to refill requests, lab results and chart updates. I led the build of PulseMatic, which drafts the safe ones and sends the rest straight to a physician.",
    flow: {
      label: "How a PulseMatic reply flows: EHR inbox with refills and labs, then a rules-only safety gate, then retrieval of only the relevant chart sections, then an LLM draft, then a physician who approves every reply.",
      nodes: [
        { label: "EHR inbox", sub: "refills, labs" },
        { label: "Safety gate", sub: "rules, no model" },
        { label: "Retrieve", sub: "relevant sections" },
        { label: "Draft", sub: "LLM" },
        { label: "Physician", sub: "approves every reply" },
      ],
    },
    receipts: [
      { value: "~90 min", label: "a day it's built to give back to each physician", status: "Projected" },
      { value: "90%", label: "of drafts approved on the first pass", status: "In physician testing" },
      { value: "50 to 100", label: "refill, lab and chart tasks a day it's built to handle", status: "In physician testing" },
    ],
    questions: [
      { q: "What's safe to draft?", a: "Rules run before any model. Critical labs, ER red flags and controlled substances go straight to a physician, no draft." },
      { q: "What does the model need to see?", a: "Only the chart sections a request touches. Retrieval instead of the full chart cut latency 64% and token cost 82%." },
      { q: "How does a reply reach the patient?", a: "A physician approves every draft. Write-back happens once, then gets read back to confirm it landed." },
    ],
  },
  {
    id: "legends",
    accent: "legends",
    projectId: "legends",
    to: "/work/legends",
    kicker: "Legends Global × AT&T Stadium",
    title: "Three questions at AT&T Stadium.",
    body: "I spent the summer on food and beverage for AT&T Stadium & the Dallas Cowboys. Each project started with a question and ended with a recommendation.",
    flow: {
      label: "How the pricing work flows: 50,000+ POS transactions, then historical elasticity per SKU, then a break-even test for the lift needed, then an A/B pilot, designed.",
      nodes: [
        { label: "POS data", sub: "50,000+ transactions" },
        { label: "Elasticity", sub: "per SKU" },
        { label: "Break-even test", sub: "lift needed" },
        { label: "A/B pilot", sub: "designed" },
      ],
    },
    receipts: [
      { value: "$3.6M", label: "annual uplift from fan-friendly pricing", status: "Projected" },
      { value: "1,400+", label: "SKUs in the pricing model", status: "Modeled" },
      { value: "A/B pilot", label: "for targeted stands", status: "Designed" },
    ],
    questions: [
      { q: "Are we missing high-potential products?", a: "I benchmarked peer NFL venues and DFW fans, then recommended new concepts." },
      { q: "Which items can we price down and still grow revenue?", a: "I used historical price elasticity to find them, then designed a pilot to test it." },
      { q: "Can menu boards help fans decide faster and buy more?", a: "I built a working prototype that drafts a board from a stand's SKUs." },
    ],
  },
  {
    id: "clinicalhours",
    accent: "clinical",
    projectId: "clinicalhours",
    to: "/work/clinicalhours",
    kicker: "ClinicalHours",
    title: "Students weren't the bottleneck. Clinics were.",
    body: "We started as a way for pre-health students to find and track clinical volunteering. Free clinics were the ones drowning in volunteer paperwork, so we rebuilt it for the coordinator and deployed it at a clinic.",
    flow: {
      label: "How the volunteer desk flows: students apply with no account needed, the clinic reviews the full applicant history, then onboarding by position, then scheduling with hours tracked.",
      nodes: [
        { label: "Apply", sub: "no account needed" },
        { label: "Review", sub: "full applicant history" },
        { label: "Onboard", sub: "by position" },
        { label: "Schedule", sub: "hours tracked" },
      ],
    },
    receipts: [
      { value: "1,000+", label: "students signed up", status: "MVP deployed" },
      { value: "+325%", label: "volunteer applications at our partner clinic", status: "MVP deployed" },
      { value: "-50%", label: "recruiting time vs. the clinic's manual process", status: "MVP deployed" },
    ],
    questions: [
      { q: "Who actually has the problem?", a: "Big hospitals already run volunteer software. Free clinics ran on email and spreadsheets, so we went to them." },
      { q: "What should it cost?", a: "I set $750 to $1,250 per clinic per year, based on discovery calls with clinic admins." },
      { q: "Where do users come from?", a: "SQL on signups and referrals pointed us to pre-health orgs and peer referrals. Growth picked up within two weeks of that shift." },
    ],
  },
];

const beamColor: Record<CoverStory["accent"], string> = { matic: "#A9ABFF", legends: "var(--gold)", clinical: "#6FE0B8" };

function CoverBand({ story }: { story: CoverStory }) {
  const titleId = `cover-${story.id}-title`;
  return (
    <section className={`cover-band cover-band-${story.accent}`} data-tint={story.accent} aria-labelledby={titleId} style={accentStyle(story.accent)}>
      <DotField />
      <div className="site-container cover-band-grid">
        <div className="cover-band-main">
          <p className="kicker kicker-hot">{story.kicker}</p>
          <h2 id={titleId} className="cover-band-title">{story.title}</h2>
          <p className="cover-band-body">{story.body}</p>
          <AnimatedBeam className="cover-band-flow" nodes={story.flow.nodes} ariaLabel={story.flow.label} color={beamColor[story.accent]} />
          {story.receipts.length ? <dl className="cover-band-receipts" aria-label="Status of the work">
            {story.receipts.map((r) => (
              <div key={r.label}>
                <dt>{r.value}</dt>
                <dd>{r.label}</dd>
                <dd><StatusStamp status={r.status} variant="dark" /></dd>
              </div>
            ))}
          </dl> : null}
          <CaseLink to={story.to} projectId={story.projectId} className="button button-light cover-band-cta">
            Read the full story <span aria-hidden="true">→</span>
          </CaseLink>
        </div>
        <div className="cover-band-side">
          {story.id === "clinicalhours" ? (
            <div className="cover-growth">
              <UserGrowth tone="dark" />
            </div>
          ) : null}
          <ol className="cover-band-questions">
            {story.questions.map((item, index) => (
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
      </div>
    </section>
  );
}

function CoverStories() {
  return (
    <>
      <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
        <defs>
          <pattern id="cover-dot" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="10" cy="10" r="2" fill="rgba(255,255,255,.12)" />
          </pattern>
        </defs>
      </svg>
      {coverStories.map((story) => <CoverBand key={story.id} story={story} />)}
    </>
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
    <TrackedLink href="https://alphaforge-rho.vercel.app" target="_blank" rel="noopener noreferrer" tracking={{ eventName: "element_clicked", properties: { element_id: "temper-bots", label: "Temper", section_id: "selected", destination_type: "external" } }} {...tileProps({ span: { lg: 7, md: 6 }, rows: 2, lift: true, className: `temper-tile ${active ? "is-active" : ""}` })}>
      <p className="kicker temper-kicker"><i className="kicker-dot" aria-hidden="true" />Live · paper trading only</p>
      <h3 className="beyond-title">Temper</h3>
      <p className="temper-copy">
        My options strategy lab. It runs live on an Alpaca paper account and shows every trade, plus why a signal didn't become an order.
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
        <span>Four jobs on their own timers. Each piece of data has one owner.</span>
        <span className="beyond-open">See it live <span aria-hidden="true">↗</span></span>
      </p>
    </TrackedLink>
  );
}

function BeyondInternships() {
  return (
    <section id="selected" className="sec" data-tint="paper" aria-labelledby="selected-title">
      <div className="site-container">
        <div className="sec-head">
          <h2 id="selected-title">Beyond the internships.</h2>
          <p>Investing, a hackathon win, research I presented, and things I build on my own time.</p>
        </div>
        <div className="board">
          <AvfTile />
          <VeloTile />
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
                A cattle-economics tool with 65 inputs, plus forecasts for CME cattle futures. SARIMA is a model that learns seasonal price patterns. An ensemble blends it with other models. I presented it at Student Research Week.
              </p>
              <span className="beyond-open">View the poster <span aria-hidden="true">↗</span></span>
            </div>
            <div className="research-poster">
              <img src="/img/research-poster.jpg" alt="Cattle futures forecasting research poster" width="483" height="378" loading="lazy" />
            </div>
          </TrackedLink>

          <CaseLink to="/projects" projectId="projects" {...tileProps({ span: { lg: 5, md: 3 }, tone: "dark", lift: true, className: "projects-tile" })}>
            <p className="kicker kicker-on-dark">Builds + competitions</p>
            <h3 className="beyond-title beyond-title-sm">Side projects and hackathon builds.</h3>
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
    <section id="recognition" className="sec" data-tint="paper" aria-labelledby="recognition-title">
      <div className="site-container">
        <div className="sec-head">
          <h2 id="recognition-title">Recognition.</h2>
          <p>Pitch competitions and cohorts. Also powerlifting.</p>
        </div>
        <div className="board recog-board">
          <div {...tileProps({ span: { lg: 6, md: 6 }, className: "award award-yc" })}>
            <div className="yc-head">
              <img src="/brand/yc-logo.svg" alt="Y Combinator" className="yc-logo" width={64} height={64} />
              <p className="kicker">ClinicalHours · Y Combinator application</p>
            </div>
            <p className="award-big yc-big">
              <b>Top 10%</b>
              <span>of Y Combinator applicants</span>
            </p>
          </div>
          <a href="#selected" {...tileProps({ span: { lg: 3, md: 3 }, lift: true, className: "award award-invent" })}>
            <p className="kicker">Aggies Invent · Velo</p>
            <p className="award-big">
              <b>3rd</b> overall, plus Most Feasible
            </p>
            <span className="award-link">See Velo <span aria-hidden="true">↑</span></span>
          </a>
          <div {...tileProps({ span: { lg: 3, md: 3 }, className: "award award-eh" })}>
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
    <section id="resume" className="sec" data-tint="paper" aria-labelledby="contact-title">
      <div className="site-container">
        <div className="contact-tile">
          <div>
            <p className="kicker kicker-on-dark">Contact</p>
            <h2 id="contact-title" className="contact-title">
              Let's talk.
            </h2>
            <p className="contact-line">Want to talk about any of this, or something you're building? Email me.</p>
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
  useSectionTint();

  return (
    <div className="page-sections">
      <section id="work" className="sec sec-work" data-tint="paper" aria-labelledby="work-title">
        <div className="site-container">
          <IssueToc />
          <div className="sec-head xp-head">
            <h2 id="work-title">Where I've done the work.</h2>
            <p>Two internships and a startup this year. Zipline in spring 2027.</p>
          </div>
          <ExperienceBlock />
        </div>
      </section>

      <CoverStories />

      <BeyondInternships />
      <Recognition />
      <Contact />
    </div>
  );
}
