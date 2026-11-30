import { contactLinks } from "@/data/contact";
import { motion, useReducedMotion } from "framer-motion";
import { TrackedLink } from "@/analytics/TrackedLink";

export function Hero() {
  const reduceMotion = useReducedMotion();
  const reveal = (delay: number) => ({
    initial: { opacity: 0, y: reduceMotion ? 0 : 8 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.3, ease: [0.16, 1, 0.3, 1] as const },
  });

  return (
    <section id="hero" className="hero-shell" aria-labelledby="hero-title">
      <div className="site-container hero-grid">
        <div className="hero-copy">
          <motion.p {...reveal(0)} className="eyebrow">
            Texas A&amp;M · Industrial &amp; Systems Engineering Honors · M.S. Finance
          </motion.p>
          <motion.h1 {...reveal(0.04)} id="hero-title" className="hero-title">
            Shivam Kanodia
          </motion.h1>
          <motion.p {...reveal(0.08)} className="hero-statement">
            I build the software and models behind operational decisions.
          </motion.p>
          <motion.p {...reveal(0.12)} className="hero-intro">
            An AI inbox that saves physicians 90 minutes a day. A pricing model for 1,400+ stadium items. A clinic volunteer platform used by 700+ students. Next: Zipline.
          </motion.p>
          <motion.div {...reveal(0.16)} className="hero-actions">
            <TrackedLink href="#work" className="button button-primary" tracking={{ eventName: "element_clicked", properties: { element_id: "hero-work", label: "Explore work", section_id: "hero", destination_type: "project" } }}>See my work <span aria-hidden="true">↓</span></TrackedLink>
            <TrackedLink href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="button button-secondary" tracking={{ eventName: "resume_viewed", properties: { placement: "hero" } }}>Resume <span aria-hidden="true">↗</span></TrackedLink>
            <TrackedLink href={`mailto:${contactLinks.email}`} className="button button-secondary" tracking={{ eventName: "contact_clicked", properties: { channel: "email" } }}>Email <span aria-hidden="true">↗</span></TrackedLink>
          </motion.div>
        </div>

        <motion.aside {...reveal(0.08)} className="hero-proof" aria-label="Profile">
          <img src="/headshot.jpg" alt="Shivam Kanodia" className="hero-portrait" />
          <TrackedLink
            className="incoming-role"
            href="https://www.zipline.com/"
            target="_blank"
            rel="noopener noreferrer"
            tracking={{
              eventName: "element_clicked",
              properties: {
                element_id: "hero-zipline",
                label: "Zipline",
                section_id: "hero",
                destination_type: "external",
              },
            }}
          >
            <span className="incoming-stamp">Incoming · Spring 2027</span>
            <span className="incoming-logo-box">
              <img src="/brand/zipline-logo.png" alt="Zipline" />
            </span>
            <span className="incoming-copy">
              <strong>Zipline</strong>
              <small>Commercial Strategy &amp; Operations Intern</small>
            </span>
            <span className="role-arrow" aria-hidden="true">↗</span>
          </TrackedLink>
        </motion.aside>
      </div>
    </section>
  );
}
