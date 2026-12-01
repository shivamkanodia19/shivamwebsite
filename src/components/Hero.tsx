import { contactLinks } from "@/data/contact";
import { TrackedLink } from "@/analytics/TrackedLink";
import { tileProps } from "@/components/board/tileProps";

/** Faint 40 x 35 dot field (1,400 dots) with one gold dot: a quiet preview of the SKU canvas. Decorative. */
function DotField() {
  return (
    <svg className="hero-dots" viewBox="0 0 400 350" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="hero-dot" width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="5" cy="5" r="1.5" fill="rgba(107, 79, 160, .22)" />
        </pattern>
      </defs>
      <rect width="400" height="350" fill="url(#hero-dot)" />
      <circle className="hero-dot-gold" cx="285" cy="165" r="3" fill="var(--zipline)" />
    </svg>
  );
}

export function Hero() {
  return (
    <section id="hero" className="hero-shell" aria-labelledby="hero-title">
      <div className="site-container">
        <div className="board hero-board">
          <div {...tileProps({ span: { lg: 7, md: 6 }, className: "hero-main hero-main-zip" })}>
            <DotField />
            <p className="kicker hero-kicker">
              Texas A&amp;M · Industrial &amp; Systems Engineering · Engineering Honors · Integrated M.S. Finance (in progress)
            </p>
            <div className="hero-copy">
              <h1 id="hero-title" className="hero-title">Shivam Kanodia</h1>
              <p className="hero-statement">
                Incoming @ <span className="hero-zip"><img src="/brand/zipline-logo.png" alt="" aria-hidden="true" />Zipline</span>
              </p>
              <p className="hero-intro">
                Commercial Strategy &amp; Operations, Spring 2027. Previously Matic and Legends Global. Co-founder of ClinicalHours.
              </p>
              <div className="hero-actions">
                <TrackedLink href="#work" className="button hero-btn-primary" tracking={{ eventName: "element_clicked", properties: { element_id: "hero-work", label: "Explore work", section_id: "hero", destination_type: "project" } }}>
                  See my work <span aria-hidden="true">↓</span>
                </TrackedLink>
                <TrackedLink href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="button hero-btn-ghost" tracking={{ eventName: "resume_viewed", properties: { placement: "hero" } }}>
                  Resume <span aria-hidden="true">↗</span>
                </TrackedLink>
                <TrackedLink href={`mailto:${contactLinks.email}`} className="button hero-btn-ghost" tracking={{ eventName: "contact_clicked", properties: { channel: "email" } }}>
                  Email <span aria-hidden="true">↗</span>
                </TrackedLink>
              </div>
            </div>
          </div>

          <aside {...tileProps({ span: { lg: 5, md: 6 }, flush: true, className: "hero-proof" })} aria-label="Profile">
            <img src="/headshot.jpg" alt="Shivam Kanodia" className="hero-portrait" />
            <span className="hero-pill">
              <i aria-hidden="true" />
              Texas A&amp;M · Class of 2029
            </span>
          </aside>

        </div>
      </div>
    </section>
  );
}
