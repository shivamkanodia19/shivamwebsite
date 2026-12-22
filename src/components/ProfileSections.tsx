import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { contactLinks } from "@/data/contact";
import { TrackedLink } from "@/analytics/TrackedLink";
import { CaseLink } from "@/components/CaseLink";
import { useSectionTracking } from "@/analytics/useSectionTracking";
import { caseStudies, experienceOrder, ithil, zipline, type CaseSlug } from "@/data/caseStudies";
import { problemsWorthSolving } from "@/data/projects";
import { CopyEmail } from "@/components/CopyEmail";
import { HoverPreview } from "@/components/landing/HoverPreview";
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

const externalRoles = {
  zipline: { data: zipline, tracking: { element_id: "case-zipline-site", label: "Zipline" } },
  ithil: { data: ithil, tracking: { element_id: "ithil-site", label: "Ithil Labs" } },
} as const;

type Row = { slug: CaseSlug | "zipline" | "ithil"; company: string; mark: string; role: string; when: string; line: string; metric: { value: string; label: string } };

function RowBody({ row, external }: { row: Row; external?: boolean }) {
  return (
    <>
      <span className="xp-who">
        <span className="logo-tile" aria-hidden="true"><img src={row.mark} alt="" loading="lazy" /></span>
        <span className="xp-id">
          <strong>{row.company}</strong>
          <span className="xp-role">
            <span>{row.role}</span>
            <span className="xp-place">{row.when}</span>
          </span>
        </span>
      </span>
      <span className="xp-line">{row.line}</span>
      <span className="xp-metric">
        <b>{row.metric.value}</b>
        <small>{row.metric.label}</small>
      </span>
      <span className={`xp-arrow arr ${external ? "arr-ne" : "arr-e"}`} aria-hidden="true">{external ? "↗" : "→"}</span>
    </>
  );
}

function ExperienceRows() {
  return (
    <ol className="xp-list">
      {experienceOrder.map((slug) => {
        if (slug === "zipline" || slug === "ithil") {
          const { company, mark, role, when, site, headline, metric } = externalRoles[slug].data;
          return (
            <li key={slug}>
              <TrackedLink
                href={site}
                target="_blank"
                rel="noopener noreferrer"
                className={`xp-row glow xp-${slug} co-${slug}`}
                aria-label={`${company}, ${slug === "zipline" ? "incoming " : ""}${role}, ${when}. Visit the site.`}
                tracking={{ eventName: "element_clicked", properties: { ...externalRoles[slug].tracking, section_id: "work", destination_type: "external" } }}
              >
                <RowBody row={{ slug, company, mark, role, when, line: headline, metric }} external />
              </TrackedLink>
            </li>
          );
        }
        const study = caseStudies[slug];
        const row: Row = { slug, company: study.company, mark: study.mark, role: study.role, when: study.when, line: study.card.headline, metric: study.card.metrics[0] };
        return (
          <li key={slug}>
            <CaseLink
              id={slug}
              to={`/work/${slug}`}
              projectId={slug}
              className={`xp-row glow xp-${slug} co-${slug}`}
              aria-label={`${study.company}, ${study.role}, ${study.when}. Read the case study.`}
            >
              <RowBody row={row} />
            </CaseLink>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------------------------------------------------------------- */
/* Beyond the internships: short rows, the detail lives on /projects */
/* ---------------------------------------------------------------- */

type MoreItem = { title: string; color: string; meta?: string; line: string; to?: string; href?: string; elementId: string; preview?: { src: string; position?: string } };

const more: MoreItem[] = [
  { title: "Aggie Venture Fund", color: "#7A1F1F", meta: "Venture Associate", line: "Scored 9 startups, co-wrote memos for the 4 that pitched, and defended a $10K grant recommendation.", to: "/projects#beyond", elementId: "more-avf" },
  { title: "Velo", color: "#2F5F8A", meta: "Aggies Invent", line: "An AI compliance tool built for a Pantex challenge. 3rd overall, plus Most Feasible.", to: "/projects#beyond", elementId: "more-velo", preview: { src: "/img/aggies-invent-3rd.jpg", position: "50% 38%" } },
  { title: "Temper", color: "#44603A", meta: "Live, paper trading only", line: "My trading lab. Claude looks for trades every market hour, and every one gets logged, win or lose.", href: "https://www.felt.bet", elementId: "temper-bots" },
  { title: "Cattle futures forecasting", color: "#8A5A0B", meta: "Research", line: "A cattle-economics tool with 65 inputs, plus forecasts for CME cattle futures. Presented at Student Research Week.", to: "/projects#beyond", elementId: "more-research", preview: { src: "/img/research-poster.jpg", position: "50% 0" } },
  { title: "Side projects", color: "#17734A", line: "A two-player football game, poker and blackjack tables, and hackathon builds.", to: "/projects#builds", elementId: "more-projects", preview: { src: "/img/sideline-saturday-catch.png" } },
];

function MoreRow({ item, hover }: { item: MoreItem; hover: object }) {
  const body = (
    <>
      <span className="more-text">
        <span className="more-head"><strong>{item.title}</strong>{item.meta ? <small>{item.meta}</small> : null}</span>
        <span className="more-line">{item.line}</span>
      </span>
      <i className={`arr ${item.href ? "arr-ne" : "arr-e"}`} aria-hidden="true">{item.href ? "↗" : "→"}</i>
    </>
  );
  if (item.href) {
    return (
      <TrackedLink href={item.href} target="_blank" rel="noopener noreferrer" className="more-row glow" style={{ "--co": item.color } as CSSProperties} {...hover} tracking={{ eventName: "element_clicked", properties: { element_id: item.elementId, label: item.title, section_id: "selected", destination_type: "external" } }}>
        {body}
      </TrackedLink>
    );
  }
  return (
    <CaseLink to={item.to!} projectId="projects" className="more-row glow" style={{ "--co": item.color } as CSSProperties} {...hover}>
      {body}
    </CaseLink>
  );
}

/* ---------------------------------------------------------------- */
/* Recognition                                                       */
/* ---------------------------------------------------------------- */

const honors: { title: string; detail: string }[] = [
  { title: "EH EDGE", detail: "1 of 35 selected, 2026 cohort" },
  { title: "Meloy Bullet Pitch", detail: "3rd of 60" },
  { title: "Good Bull Pitch", detail: "3rd place" },
  { title: "Texas A&M Ideas Challenge", detail: "Finalist" },
];

function RecognitionList() {
  return (
    <ul className="recog-list">
      <li>
        <div className="recog-row recog-row-lead">
          <strong><img src="/brand/yc-logo.png" alt="Y Combinator" className="yc-logo" width={20} height={20} />Y Combinator</strong>
          <span>Top 10% of applicants, with ClinicalHours</span>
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
        <HoverPreview>
          {(bind) => (
            <TrackedLink
              href={problemsWorthSolving.article}
              target="_blank"
              rel="noopener noreferrer"
              className="recog-row"
              {...bind({ src: problemsWorthSolving.photo, position: "42% 40%" })}
              tracking={{ eventName: "element_clicked", properties: { element_id: "problems-worth-solving", label: "Problems Worth Solving", section_id: "recognition", destination_type: "external" } }}
            >
              <strong>Problems Worth Solving <i className="arr arr-ne" aria-hidden="true">↗</i></strong>
              <span>Honorable mention, $250</span>
            </TrackedLink>
          )}
        </HoverPreview>
      </li>
      <li>
        <TrackedLink
          href="https://www.openpowerlifting.org/u/shivamkanodia"
          target="_blank"
          rel="noopener noreferrer"
          className="recog-row"
          tracking={{ eventName: "element_clicked", properties: { element_id: "powerlifting", label: "Powerlifting", section_id: "recognition", destination_type: "external" } }}
        >
          <strong>Three first-place USAPL meets <i className="arr arr-ne" aria-hidden="true">↗</i></strong>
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
          </div>
          <div className="contact-links">
            <TrackedLink href={`mailto:${contactLinks.email}`} className="button button-light" tracking={{ eventName: "contact_clicked", properties: { channel: "email" } }}>
              {contactLinks.email}
            </TrackedLink>
            <CopyEmail className="button button-ghost-dark" />
            <TrackedLink href={contactLinks.linkedin} target="_blank" rel="noopener noreferrer" className="button button-ghost-dark" tracking={{ eventName: "contact_clicked", properties: { channel: "linkedin" } }}>
              LinkedIn <span className="arr arr-ne" aria-hidden="true">↗</span>
            </TrackedLink>
            <TrackedLink href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="button button-ghost-dark" tracking={{ eventName: "resume_viewed", properties: { placement: "resume-section" } }}>
              Resume <span className="arr arr-ne" aria-hidden="true">↗</span>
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
          <h2 id="work-title" className="sec-label">Experience</h2>
          <ExperienceRows />
        </div>
      </section>

      <div className="site-container index-grid">
        <section id="selected" className="sec" aria-labelledby="selected-title">
          <div className="sec-label-row">
            <h2 id="selected-title" className="sec-label">Projects</h2>
            <Link to="/projects" className="sec-label-link">All projects <span className="arr arr-e" aria-hidden="true">→</span></Link>
          </div>
          <HoverPreview>{(bind) => (
            <ul className="more-list">
              {more.map((item) => <li key={item.title}><MoreRow item={item} hover={bind(item.preview)} /></li>)}
            </ul>
          )}</HoverPreview>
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
