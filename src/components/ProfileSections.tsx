import { contactLinks } from "@/data/contact";
import { TrackedLink } from "@/analytics/TrackedLink";
import { CaseLink } from "@/components/CaseLink";
import { useSectionTracking } from "@/analytics/useSectionTracking";
import { caseStudies, experienceOrder } from "@/data/caseStudies";
import { builds, competitionProjects, recognition } from "@/data/projects";
import { TradingDiagram } from "@/components/TradingDiagram";

type SectionHeadingProps = {
  label: string;
  title: string;
  intro?: string;
};

export function SectionHeading({ label, title, intro }: SectionHeadingProps) {
  return (
    <div className="section-heading">
      <p className="eyebrow">{label}</p>
      <div>
        <h2>{title}</h2>
        {intro ? <p>{intro}</p> : null}
      </div>
    </div>
  );
}

const trackedSections = [
  { id: "work", label: "Experience" },
  { id: "selected", label: "Selected work" },
  { id: "recognition", label: "Recognition" },
  { id: "resume", label: "Resume" },
] as const;

const logoClass: Record<(typeof experienceOrder)[number], string> = {
  matic: "xp-logo-matic",
  legends: "xp-logo-legends",
  clinicalhours: "xp-logo-clinical",
};

export function ProfileSections() {
  useSectionTracking(trackedSections);

  return (
    <div className="page-sections">
      <section id="work" className="section-block featured-work">
        <div className="site-container">
          <SectionHeading label="Experience" title="Where I've done the work." />

          <div className="xp-grid">
            <TrackedLink
              href="https://www.zipline.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="xp-card xp-zipline"
              aria-label="Zipline, incoming Commercial Strategy and Operations Intern, Spring 2027"
              tracking={{ eventName: "element_clicked", properties: { element_id: "hero-zipline", label: "Zipline", section_id: "work", destination_type: "external" } }}
            >
              <div className="xp-top">
                <span className="xp-logo xp-logo-zipline">
                  <img src="/brand/zipline-logo.png" alt="Zipline logo" />
                  <strong>Zipline</strong>
                </span>
                <span className="xp-when xp-incoming">Incoming</span>
              </div>
              <p className="xp-role">Commercial Strategy &amp; Operations Intern</p>
              <h3>Next stop: Zipline.</h3>
              <p className="xp-summary">Joining Zipline's Commercial Strategy &amp; Operations team for Spring 2027.</p>
              <div className="xp-route" aria-hidden="true">
                <svg viewBox="0 0 240 64">
                  <path className="xp-route-path" d="M8 52 C 60 52, 70 12, 120 12 S 190 44, 232 20" />
                  <circle className="xp-route-start" cx="8" cy="52" r="4" />
                  <circle className="xp-route-end" cx="232" cy="20" r="5" />
                </svg>
                <span>Spring 2027</span>
              </div>
              <p className="xp-open">zipline.com <span aria-hidden="true">↗</span></p>
            </TrackedLink>
            {experienceOrder.map((slug) => {
              const study = caseStudies[slug];
              return (
                <CaseLink
                  key={slug}
                  id={slug}
                  to={`/work/${slug}`}
                  className={`xp-card xp-${study.tone}`}
                  projectId={slug}
                  aria-label={`${study.company}, ${study.role}. Read the case study.`}
                >
                  <div className="xp-top">
                    <span className={`xp-logo ${logoClass[slug]}`}>
                      <img src={study.logo} alt={`${study.company} logo`} />
                    </span>
                    <span className="xp-when">{study.when}</span>
                  </div>
                  <p className="xp-role">{study.role}</p>
                  <h3>{study.card.headline}</h3>
                  <p className="xp-summary">{study.card.summary}</p>
                  <dl className="xp-metrics">
                    {study.card.metrics.map((metric) => (
                      <div key={metric.label}>
                        <dt>{metric.value}</dt>
                        <dd>{metric.label}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="xp-open">Read the case study <span aria-hidden="true">→</span></p>
                </CaseLink>
              );
            })}
          </div>
        </div>
      </section>

      <section id="selected" className="section-block selected-section">
        <div className="site-container">
          <SectionHeading label="Selected work" title="Beyond the internships." />

          <div className="selected-grid">
            <CaseLink to="/work/temper" className="selected-card" projectId="temper">
              <div className="selected-visual"><TradingDiagram /></div>
              <p className="card-kicker">Live · Paper trading</p>
              <h3>Temper</h3>
              <p>Three autonomous agents trading options on live market data. Watch the live dashboard.</p>
              <span className="selected-open">See it live →</span>
            </CaseLink>

            <TrackedLink
              href="/img/research-poster.jpg"
              target="_blank"
              rel="noopener noreferrer"
              className="selected-card"
              tracking={{ eventName: "element_clicked", properties: { element_id: "research-poster", label: "Research poster", section_id: "selected", destination_type: "project" } }}
            >
              <div className="selected-visual selected-visual-poster">
                <img src="/img/research-poster.jpg" alt="Cattle futures forecasting research poster" width="483" height="378" loading="lazy" />
              </div>
              <p className="card-kicker">Research · Texas A&amp;M</p>
              <h3>Cattle futures forecasting</h3>
              <p>A forecasting dashboard with 65 inputs, comparing SARIMA, LSTM, and XGBoost with walk-forward validation. Presented at Student Research Week.</p>
              <span className="selected-open">View the poster ↗</span>
            </TrackedLink>

            <CaseLink to="/projects" className="selected-card" projectId="projects">
              <div className="selected-visual">
                <img src="/img/felt-blackjack.png" alt="Felt blackjack table" loading="lazy" />
              </div>
              <p className="card-kicker">{builds.length + competitionProjects.length} projects</p>
              <h3>Builds and competitions</h3>
              <p>Games, trading tools, and hackathon builds, including 2nd place at the Product@TAMU Ideathon.</p>
              <span className="selected-open">See all projects →</span>
            </CaseLink>
          </div>
        </div>
      </section>

      <section id="recognition" className="section-block recognition-section">
        <div className="site-container">
          <SectionHeading label="Recognition" title="Selected and placed." />
          <ul className="recognition-list">
            {recognition.map((item) => (
              <li key={item.title}>
                <strong>{item.title}</strong>
                <span>{item.detail}</span>
              </li>
            ))}
            <li>
              <TrackedLink href="https://www.openpowerlifting.org/u/shivamkanodia" target="_blank" rel="noopener noreferrer" tracking={{ eventName: "element_clicked", properties: { element_id: "powerlifting", label: "Powerlifting", section_id: "recognition", destination_type: "external" } }}>
                <strong>Three first-place USAPL meets <span aria-hidden="true">↗</span></strong>
                <span>152.5 kg competition bench</span>
              </TrackedLink>
            </li>
          </ul>
        </div>
      </section>

      <section id="resume" className="resume-section">
        <div className="site-container resume-panel">
          <div>
            <p className="eyebrow">Contact</p>
            <h2>Let's talk.</h2>
          </div>
          <div className="contact-actions">
            <TrackedLink href="/resume.pdf" target="_blank" rel="noopener noreferrer" tracking={{ eventName: "resume_viewed", properties: { placement: "resume-section" } }}>Resume <span aria-hidden="true">↗</span></TrackedLink>
            <TrackedLink href={contactLinks.linkedin} target="_blank" rel="noopener noreferrer" tracking={{ eventName: "contact_clicked", properties: { channel: "linkedin" } }}>LinkedIn <span aria-hidden="true">↗</span></TrackedLink>
            <TrackedLink href={`mailto:${contactLinks.email}`} tracking={{ eventName: "contact_clicked", properties: { channel: "email" } }}>Email <span aria-hidden="true">↗</span></TrackedLink>
          </div>
        </div>
      </section>
    </div>
  );
}
