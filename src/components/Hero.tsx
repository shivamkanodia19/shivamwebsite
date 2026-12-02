import { contactLinks } from "@/data/contact";
import { TrackedLink } from "@/analytics/TrackedLink";
import { tileProps } from "@/components/board/tileProps";
import { HeroGrid } from "@/components/landing/HeroGrid";

export function Hero() {
  return (
    <section id="hero" className="hero-shell" data-tint="zipline" aria-labelledby="hero-title">
      <div className="site-container">
        <div className="board hero-board">
          <div {...tileProps({ span: { lg: 7, md: 6 }, className: "hero-main hero-main-zip" })}>
            <HeroGrid />
            <p className="kicker hero-kicker">
              Texas A&amp;M · Industrial &amp; Systems Engineering · Integrated M.S. Finance
            </p>
            <div className="hero-copy">
              <h1 id="hero-title" className="hero-title">Shivam Kanodia</h1>
              <p className="hero-statement">
                Incoming @ <span className="hero-zip"><img src="/brand/zipline-logo.png" alt="" aria-hidden="true" />Zipline</span>
              </p>
              <p className="hero-intro">
                Commercial Strategy &amp; Operations, Spring 2027. I led the build of PulseMatic at Matic and pricing work for AT&amp;T Stadium at Legends Global. I co-founded ClinicalHours.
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
              Class of 2029 · Engineering Honors
            </span>
          </aside>

        </div>
      </div>
    </section>
  );
}
