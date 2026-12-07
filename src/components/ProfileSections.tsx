import { useState } from "react";
import { Link } from "react-router-dom";
import { contactLinks } from "@/data/contact";
import { TrackedLink } from "@/analytics/TrackedLink";
import { CaseLink } from "@/components/CaseLink";
import { useSectionTracking } from "@/analytics/useSectionTracking";
import { caseStudies, experienceOrder } from "@/data/caseStudies";
import { loopRows, loopStages, type LoopStageId } from "@/data/loop";
import "@/components/landing/landing.css";

const trackedSections = [
  { id: "work", label: "Experience" },
  { id: "selected", label: "Selected work" },
  { id: "recognition", label: "Recognition" },
  { id: "resume", label: "Resume" },
] as const;

/* ---------------------------------------------------------------- */
/* Experience: one row per role, each opens its case study           */
/* ---------------------------------------------------------------- */

function ExperienceLoop() {
  const [stage, setStage] = useState<LoopStageId | null>(null);
  return (
    <div className="loop" data-stage={stage ?? undefined} onMouseLeave={() => setStage(null)}>
      <div className="loop-head" aria-hidden="true">
        <span className="loop-head-who">Same four moves, every role</span>
        <ol className="loop-stages">
          {loopStages.map((item) => (
            <li key={item.id} className="loop-stage" data-id={item.id} onMouseEnter={() => setStage(item.id)}>
              <i />
              {item.label}
            </li>
          ))}
        </ol>
      </div>
      <ol className="xp-list">
        {experienceOrder.map((slug) => {
          const study = caseStudies[slug];
          const incoming = slug === "zipline";
          const row = loopRows[slug];
          return (
            <li key={slug}>
              <CaseLink
                id={slug}
                to={`/work/${slug}`}
                projectId={slug}
                className={`xp-row xp-${slug}${incoming ? " xp-incoming" : ""}`}
                aria-label={incoming ? `${study.company}, incoming ${study.role}, ${study.when}. ${study.card.cta}.` : `${study.company}, ${study.role}. Read the case study.`}
              >
                <span className="xp-who">
                  <span className="logo-tile" data-logo={slug} aria-hidden="true"><img src={study.logo} alt="" loading="lazy" /></span>
                  <span className="xp-id">
                    <strong>{study.company}</strong>
                    <span className="xp-role">
                      <span>{study.role}</span>
                      <span className="xp-place">{incoming ? `Incoming, ${study.when}` : study.when}</span>
                    </span>
                  </span>
                </span>
                <span className="xp-flow">
                  <span className="xp-wire" aria-hidden="true"><i /></span>
                  <span className="xp-cell" data-id="find"><small>{incoming ? "The question" : "Bottleneck"}</small>{row.find}</span>
                  <span className="xp-cell" data-id="call"><small>The call</small>{row.call}</span>
                  <span className="xp-cell" data-id="build"><small>{incoming ? "The test" : "The build"}</small>{row.build}</span>
                  <span className="xp-cell xp-result" data-id="run">
                    <small>{incoming ? "Starts" : "Result"}</small>
                    <b>{row.run.value}</b>
                    <em>{row.run.label}</em>
                  </span>
                </span>
                <span className="xp-arrow" aria-hidden="true">→</span>
              </CaseLink>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Beyond the internships: short rows, the detail lives on /projects */
/* ---------------------------------------------------------------- */

type MoreItem = { title: string; meta: string; line: string; to?: string; href?: string; elementId: string };

const more: MoreItem[] = [
  { title: "Aggie Venture Fund", meta: "Venture Associate", line: "Scored 9 startups, co-wrote memos for the 4 that pitched, and defended a $10K grant recommendation.", to: "/projects#beyond", elementId: "more-avf" },
  { title: "Velo", meta: "Aggies Invent", line: "An AI compliance tool built for a Pantex challenge. 3rd overall, plus Most Feasible.", to: "/projects#beyond", elementId: "more-velo" },
  { title: "Temper", meta: "Live, paper trading only", line: "My options strategy lab. It shows every trade, plus why a signal didn't become an order.", href: "https://alphaforge-rho.vercel.app", elementId: "temper-bots" },
  { title: "Cattle futures forecasting", meta: "Research", line: "A cattle-economics tool with 65 inputs, plus forecasts for CME cattle futures. Presented at Student Research Week.", to: "/projects#beyond", elementId: "more-research" },
  { title: "Side projects", meta: "Builds + competitions", line: "A two-player football game, poker and blackjack tables, and hackathon builds.", to: "/projects#builds", elementId: "more-projects" },
];

function MoreRow({ item }: { item: MoreItem }) {
  const body = (
    <>
      <span className="more-text">
        <span className="more-head"><strong>{item.title}</strong><small>{item.meta}</small></span>
        <span className="more-line">{item.line}</span>
      </span>
      <i aria-hidden="true">{item.href ? "↗" : "→"}</i>
    </>
  );
  if (item.href) {
    return (
      <TrackedLink href={item.href} target="_blank" rel="noopener noreferrer" className="more-row" tracking={{ eventName: "element_clicked", properties: { element_id: item.elementId, label: item.title, section_id: "selected", destination_type: "external" } }}>
        {body}
      </TrackedLink>
    );
  }
  return (
    <CaseLink to={item.to!} projectId="projects" className="more-row">
      {body}
    </CaseLink>
  );
}

/* ---------------------------------------------------------------- */
/* Recognition                                                       */
/* ---------------------------------------------------------------- */

const honors: { title: string; detail: string }[] = [
  { title: "Aggies Invent", detail: "3rd overall, plus Most Feasible" },
  { title: "EH EDGE", detail: "1 of 35 selected, 2026 cohort" },
  { title: "Meloy Bullet Pitch", detail: "3rd of 60" },
  { title: "Good Bull Pitch", detail: "3rd place" },
  { title: "Aggie Venture Fund", detail: "Cohort 6" },
  { title: "Student Research Week", detail: "Presented, Texas A&M" },
];

function RecognitionList() {
  return (
    <ul className="recog-list">
      <li>
        <div className="recog-row recog-row-lead">
          <strong><img src="/brand/yc-logo.svg" alt="Y Combinator" className="yc-logo" width={20} height={20} />Y Combinator</strong>
          <span>Top 10% of Y Combinator applicants, with ClinicalHours</span>
        </div>
      </li>
      {honors.map((honor) => (
        <li key={honor.title}>
          <div className="recog-row">
            <strong>{honor.title}</strong>
            <span>{honor.detail}</span>
          </div>
        </li>
      ))}
      <li>
        <TrackedLink
          href="https://www.openpowerlifting.org/u/shivamkanodia"
          target="_blank"
          rel="noopener noreferrer"
          className="recog-row"
          tracking={{ eventName: "element_clicked", properties: { element_id: "powerlifting", label: "Powerlifting", section_id: "recognition", destination_type: "external" } }}
        >
          <strong>Three first-place USAPL meets <i aria-hidden="true">↗</i></strong>
          <span>152.5 kg competition bench</span>
        </TrackedLink>
      </li>
    </ul>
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
            <h2 id="contact-title" className="contact-title">Let's talk.</h2>
            <p className="contact-line">Want to talk about any of this, or something you're building? Email me.</p>
          </div>
          <div className="contact-links">
            <TrackedLink href={`mailto:${contactLinks.email}`} className="button button-light" tracking={{ eventName: "contact_clicked", properties: { channel: "email" } }}>
              {contactLinks.email}
            </TrackedLink>
            <TrackedLink href={contactLinks.linkedin} target="_blank" rel="noopener noreferrer" className="button button-ghost-dark" tracking={{ eventName: "contact_clicked", properties: { channel: "linkedin" } }}>
              LinkedIn <span aria-hidden="true">↗</span>
            </TrackedLink>
            <TrackedLink href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="button button-ghost-dark" tracking={{ eventName: "resume_viewed", properties: { placement: "resume-section" } }}>
              Resume <span aria-hidden="true">↗</span>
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
          <div className="loop-title">
            <h2 id="work-title">Experience, as it actually ran.</h2>
            <p>Read each role left to right: what was stuck, the call I made, what I built, and what happened. Each one opens the full case.</p>
          </div>
          <ExperienceLoop />
        </div>
      </section>

      <div className="site-container index-grid">
        <section id="selected" className="sec" aria-labelledby="selected-title">
          <div className="sec-label-row">
            <h2 id="selected-title" className="sec-label">Beyond the internships</h2>
            <Link to="/projects" className="sec-label-link">All projects <span aria-hidden="true">→</span></Link>
          </div>
          <ul className="more-list">
            {more.map((item) => <li key={item.title}><MoreRow item={item} /></li>)}
          </ul>
        </section>

        <section id="recognition" className="sec" aria-labelledby="recognition-title">
          <h2 id="recognition-title" className="sec-label">Recognition</h2>
          <RecognitionList />
        </section>
      </div>

      <Contact />
    </div>
  );
}
