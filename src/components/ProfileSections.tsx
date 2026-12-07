import { Link } from "react-router-dom";
import { contactLinks } from "@/data/contact";
import { TrackedLink } from "@/analytics/TrackedLink";
import { CaseLink } from "@/components/CaseLink";
import { useSectionTracking } from "@/analytics/useSectionTracking";
import { caseStudies, experienceOrder } from "@/data/caseStudies";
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

const lines: Record<string, string> = {
  zipline: "Joining the Commercial Operations team in Austin. Until then, here is how I think about growing drone delivery.",
  matic: "I led the build of PulseMatic, an inbox that drafts replies to refills, labs and chart tasks so a physician only has to approve them.",
  legends: "Modeled pricing for AT&T Stadium and the Dallas Cowboys, benchmarked 10+ NFL venues, and designed the pilot to test it.",
  clinicalhours: "Volunteer software for free clinics. I ran partnerships, pricing and growth, and our partner clinic moved its whole volunteer program onto it.",
};

function ExperienceRows() {
  return (
    <ol className="xp-list">
      {experienceOrder.map((slug) => {
        const study = caseStudies[slug];
        const incoming = slug === "zipline";
        const [lead, second] = study.card.metrics;
        return (
          <li key={slug}>
            <CaseLink
              id={slug}
              to={`/work/${slug}`}
              projectId={slug}
              className={`xp-row xp-${slug}`}
              aria-label={incoming ? `${study.company}, incoming ${study.role}, ${study.when}. ${study.card.cta}.` : `${study.company}, ${study.role}. Read the case study.`}
            >
              <span className="xp-who">
                <strong>{study.company}</strong>
                <span className="xp-role">
                  <span>{study.role}</span>
                  <span className="xp-place">{incoming ? `Incoming, ${study.when}` : study.when}</span>
                </span>
              </span>
              <span className="xp-figure">
                <b>{lead.value}</b>
                <small>{lead.label}</small>
              </span>
              <span className="xp-what">
                <span className="xp-line">{lines[slug]}</span>
                <span className="xp-second"><b>{second.value}</b> {second.label}</span>
              </span>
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
          <strong>Three first-place USAPL meets</strong>
          <span>152.5 kg competition bench</span>
        </TrackedLink>
      </li>
    </ul>
  );
}

/* ---------------------------------------------------------------- */
/* Photos: a stepped row, hard edges, plain captions                 */
/* ---------------------------------------------------------------- */

const photos = [
  { src: "/img/aggies-invent-3rd.jpg", alt: "Shivam holding the Aggies Invent 3rd place check", caption: "Aggies Invent, 3rd overall.", w: 499, h: 890, cls: "ph-check" },
  { src: "/img/clinicalhours-finalist-pitch.jpg", alt: "Shivam and his co-founder pitching ClinicalHours as finalists", caption: "Pitching ClinicalHours as finalists.", w: 750, h: 750, cls: "ph-pitch" },
  { src: "/img/clinicalhours-win.jpg", alt: "Shivam and his co-founder holding the Good Bull Pitch check", caption: "Good Bull Pitch, 3rd place.", w: 480, h: 324, cls: "ph-win" },
  { src: "/img/research-poster.jpg", alt: "Cattle futures forecasting research poster", caption: "Cattle futures forecasting, Student Research Week.", w: 483, h: 378, cls: "ph-poster" },
];

function Photos() {
  return (
    <div className="site-container ph-row" aria-label="Photos">
      {photos.map((photo) => (
        <figure key={photo.src} className={`ph ${photo.cls}`}>
          <div className="ph-frame"><img src={photo.src} alt={photo.alt} loading="lazy" width={photo.w} height={photo.h} /></div>
          <figcaption>{photo.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Contact                                                           */
/* ---------------------------------------------------------------- */

function Contact() {
  return (
    <section id="resume" className="contact" aria-labelledby="contact-title">
      <div className="site-container contact-grid">
        <h2 id="contact-title" className="sr-only">Contact</h2>
        <TrackedLink href={`mailto:${contactLinks.email}`} className="contact-mail" tracking={{ eventName: "contact_clicked", properties: { channel: "email" } }}>
          {contactLinks.email}
        </TrackedLink>
        <div className="contact-links">
          <TrackedLink href={contactLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-link" tracking={{ eventName: "contact_clicked", properties: { channel: "linkedin" } }}>
            LinkedIn
          </TrackedLink>
          <TrackedLink href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="text-link" tracking={{ eventName: "resume_viewed", properties: { placement: "resume-section" } }}>
            Resume
          </TrackedLink>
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
            <h2 id="selected-title" className="sec-label">Beyond the internships</h2>
            <Link to="/projects" className="sec-label-link">All projects</Link>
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

      <Photos />

      <Contact />
    </div>
  );
}
