import { contactLinks } from "@/data/contact";
import { TrackedLink } from "@/analytics/TrackedLink";

export function Hero() {
  return (
    <section id="hero" className="hero" aria-labelledby="hero-title">
      <div className="site-container hero-grid">
        <div className="hero-copy">
          <p className="hero-status">
            <img src="/brand/zipline-logo.png" alt="" aria-hidden="true" />
            <span>Incoming at Zipline · Spring 2027</span>
          </p>
          <h1 id="hero-title" className="hero-title">Shivam Kanodia</h1>
          <p className="hero-intro">
            I led the build of <strong>PulseMatic</strong> at Matic and pricing work for <strong>AT&amp;T Stadium</strong> at Legends Global. I co-founded <strong>ClinicalHours</strong>. Next: Commercial Strategy &amp; Operations at Zipline.
          </p>
          <div className="hero-actions">
            <TrackedLink href="#work" className="button button-primary" tracking={{ eventName: "element_clicked", properties: { element_id: "hero-work", label: "Explore work", section_id: "hero", destination_type: "project" } }}>
              See my work <span aria-hidden="true">↓</span>
            </TrackedLink>
            <TrackedLink href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="button button-secondary" tracking={{ eventName: "resume_viewed", properties: { placement: "hero" } }}>
              Resume <span aria-hidden="true">↗</span>
            </TrackedLink>
            <TrackedLink href={`mailto:${contactLinks.email}`} className="button button-secondary" tracking={{ eventName: "contact_clicked", properties: { channel: "email" } }}>
              Email <span aria-hidden="true">↗</span>
            </TrackedLink>
          </div>
          <ul className="hero-facts">
            <li>Texas A&amp;M, Class of 2029</li>
            <li>Industrial &amp; Systems Engineering</li>
            <li>Engineering Honors</li>
            <li>Integrated M.S. Finance</li>
          </ul>
        </div>
        <aside className="hero-proof" aria-label="Profile">
          <img src="/headshot.jpg" alt="Shivam Kanodia" className="hero-portrait" />
        </aside>
      </div>
    </section>
  );
}
