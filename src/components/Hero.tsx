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
            Engineer and operator. I led the build of an AI inbox for physicians at Matic, modeled pricing on 1,400+ menu items for AT&amp;T Stadium, and co-founded ClinicalHours. Joining Zipline in Austin, Spring 2027.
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
