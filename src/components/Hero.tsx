import { contactLinks } from "@/data/contact";
import { TrackedLink } from "@/analytics/TrackedLink";

export function Hero() {
  return (
    <section id="hero" className="hero" aria-labelledby="hero-title">
      <div className="site-container hero-grid">
        <h1 id="hero-title" className="hero-title">Shivam Kanodia</h1>
        <aside className="hero-proof" aria-label="Profile" data-tilt>
          <img src="/headshot.jpg" alt="Shivam Kanodia" className="hero-portrait" />
        </aside>
        <div className="hero-copy">
          <p className="hero-intro">
            I led the build of PulseMatic at Matic and pricing work for AT&amp;T Stadium at Legends Global. I co-founded ClinicalHours. Next: Commercial Strategy &amp; Operations at Zipline.
          </p>
          <div className="hero-actions">
            <TrackedLink href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="text-link" tracking={{ eventName: "resume_viewed", properties: { placement: "hero" } }}>
              Resume
            </TrackedLink>
            <TrackedLink href={contactLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-link" tracking={{ eventName: "contact_clicked", properties: { channel: "linkedin" } }}>
              LinkedIn
            </TrackedLink>
            <TrackedLink href={`mailto:${contactLinks.email}`} className="text-link" tracking={{ eventName: "contact_clicked", properties: { channel: "email" } }}>
              Email
            </TrackedLink>
          </div>
        </div>
        <p className="hero-facts">Texas A&amp;M, Class of 2029. Industrial &amp; Systems Engineering, Engineering Honors, integrated M.S. Finance.</p>
      </div>
    </section>
  );
}
