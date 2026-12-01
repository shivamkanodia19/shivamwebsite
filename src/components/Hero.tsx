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
          <div {...tileProps({ span: { lg: 8, md: 6 }, rows: 2, tone: "dark", className: "hero-main" })}>
            <DotField />
            <p className="kicker kicker-on-dark hero-kicker">
              Texas A&amp;M · Industrial &amp; Systems Engineering · Engineering Honors · Integrated M.S. Finance (in progress)
            </p>
            <div className="hero-copy">
              <h1 id="hero-title" className="hero-title">Shivam Kanodia</h1>
              <p className="hero-statement">
                I find the problem <em>worth solving,</em> then build the tool, model, or pilot that solves it.
              </p>
              <p className="hero-intro">
                This year: an AI inbox built to give physicians back about 90 minutes a day, a pricing model for 1,400+ stadium items, and a clinic volunteer platform 1,000+ students signed up for. Next, commercial strategy at Zipline.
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

          <aside {...tileProps({ span: { lg: 4, md: 2 }, flush: true, className: "hero-proof" })} aria-label="Profile">
            <img src="/headshot.jpg" alt="Shivam Kanodia" className="hero-portrait" />
            <span className="hero-pill">
              <i aria-hidden="true" />
              Incoming · Zipline, Spring 2027
            </span>
          </aside>

          <TrackedLink
            href="https://www.zipline.com/"
            target="_blank"
            rel="noopener noreferrer"
            {...tileProps({ span: { lg: 2, md: 2 }, lift: true, className: "hero-zipline" })}
            aria-label="Zipline, incoming Commercial Strategy and Operations Intern, Spring 2027. Opens zipline.com"
            tracking={{ eventName: "element_clicked", properties: { element_id: "hero-zipline", label: "Zipline", section_id: "hero", destination_type: "external" } }}
          >
            <div>
              <p className="kicker hero-zipline-kicker">Incoming</p>
              <p className="hero-zipline-name">Zipline</p>
            </div>
            <svg viewBox="0 0 200 60" aria-hidden="true" preserveAspectRatio="none">
              <path className="hero-route" d="M6 50 C 50 50, 60 12, 100 14 S 160 44, 192 16" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
            <p className="hero-zipline-role">
              <span>Commercial Strategy &amp; Ops</span>
              <span aria-hidden="true">↗</span>
            </p>
          </TrackedLink>

          <div {...tileProps({ span: { lg: 2, md: 2 }, className: "hero-edu" })}>
            <p className="kicker">Texas A&amp;M</p>
            <p className="hero-edu-title">Industrial &amp; Systems Engineering</p>
            <ul className="hero-edu-pills">
              <li>Class of May 2029</li>
              <li>Engineering Honors</li>
              <li>Integrated M.S. Finance</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
