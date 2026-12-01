import { contactLinks } from "@/data/contact";
import { TrackedLink } from "@/analytics/TrackedLink";
import { tileProps } from "@/components/board/tileProps";

/** Faint 40 x 35 dot field (1,400 dots) with one gold dot: a quiet preview of the SKU canvas. Decorative. */
function DotField() {
  return (
    <svg className="hero-dots" viewBox="0 0 400 350" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="hero-dot" width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="5" cy="5" r="1.5" fill="#2C2F36" />
        </pattern>
      </defs>
      <rect width="400" height="350" fill="url(#hero-dot)" />
      <circle className="hero-dot-gold" cx="285" cy="165" r="2.6" fill="#F2B33D" />
    </svg>
  );
}

export function Hero() {
  return (
    <section id="hero" className="hero-shell" aria-labelledby="hero-title">
      <div className="site-container">
        <div className="board hero-board">
          <div {...tileProps({ span: { lg: 7, md: 6 }, tone: "dark", className: "hero-main" })}>
            <DotField />
            <p className="kicker kicker-on-dark hero-kicker">
              Texas A&amp;M · Industrial &amp; Systems Engineering · Engineering Honors · Integrated M.S. Finance (in progress)
            </p>
            <div className="hero-copy">
              <h1 id="hero-title" className="hero-title">Shivam Kanodia</h1>
              <p className="hero-statement">
                I figure out which problems are worth solving. Then I build the thing that solves them.
              </p>
              <p className="hero-intro">
                This year I worked on an AI inbox for physicians and pricing for 1,400+ stadium items. Before that, I co-founded a startup. Next up: Zipline.
              </p>
              <div className="hero-actions">
                <TrackedLink href="#work" className="button button-light" tracking={{ eventName: "element_clicked", properties: { element_id: "hero-work", label: "Explore work", section_id: "hero", destination_type: "project" } }}>
                  See my work <span aria-hidden="true">↓</span>
                </TrackedLink>
                <TrackedLink href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="button button-ghost-dark" tracking={{ eventName: "resume_viewed", properties: { placement: "hero" } }}>
                  Resume <span aria-hidden="true">↗</span>
                </TrackedLink>
                <TrackedLink href={`mailto:${contactLinks.email}`} className="button button-ghost-dark" tracking={{ eventName: "contact_clicked", properties: { channel: "email" } }}>
                  Email <span aria-hidden="true">↗</span>
                </TrackedLink>
              </div>
            </div>
          </div>

          <aside {...tileProps({ span: { lg: 5, md: 6 }, flush: true, className: "hero-proof" })} aria-label="Profile">
            <img src="/headshot.jpg" alt="Shivam Kanodia" className="hero-portrait" />
            <span className="hero-pill">
              <i aria-hidden="true" />
              Incoming at Zipline · Spring 2027
            </span>
          </aside>

        </div>
      </div>
    </section>
  );
}
