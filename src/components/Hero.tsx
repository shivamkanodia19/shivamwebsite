import type { ReactNode } from "react";
import { contactLinks } from "@/data/contact";
import { caseStudies, ithil, zipline, type CaseSlug } from "@/data/caseStudies";
import { TrackedLink } from "@/analytics/TrackedLink";
import { CaseLink } from "@/components/CaseLink";

/** A company name in the intro: links to its case, and its logo pops up on hover. */
function CompanyName({ slug, children }: { slug: CaseSlug; children: ReactNode }) {
  return (
    <CaseLink to={`/work/${slug}`} projectId={slug} className={`hero-name co-${slug}`}>
      <span className="hero-peek" style={{ backgroundImage: `url(${caseStudies[slug].mark})` }} aria-hidden="true" />
      {children}
    </CaseLink>
  );
}

export function Hero() {
  return (
    <section id="hero" className="hero" aria-labelledby="hero-title">
      <div className="site-container hero-grid">
        <div className="hero-copy">
          <TrackedLink
            href={zipline.site}
            target="_blank"
            rel="noopener noreferrer"
            className="hero-status"
            tracking={{ eventName: "element_clicked", properties: { element_id: "hero-zipline", label: "Zipline", section_id: "hero", destination_type: "external" } }}
          >
            <img src={zipline.mark} alt="" aria-hidden="true" />
            <span>Incoming at Zipline · Spring 2027</span>
            <span className="arr arr-ne" aria-hidden="true">↗</span>
          </TrackedLink>
          <h1 id="hero-title" className="hero-title">Shivam Kanodia</h1>
          <p className="hero-intro">
            I led the build of PulseMatic at <CompanyName slug="matic">Matic</CompanyName> and worked on pricing for AT&amp;T Stadium at <CompanyName slug="legends">Legends Global</CompanyName>. I co-founded <CompanyName slug="clinicalhours">ClinicalHours</CompanyName>, and now{" "}
            <TrackedLink
              href={ithil.site}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-name co-ithil"
              tracking={{ eventName: "element_clicked", properties: { element_id: "ithil-site", label: "Ithil Labs", section_id: "hero", destination_type: "external" } }}
            >
              <span className="hero-peek" style={{ backgroundImage: `url(${ithil.mark})` }} aria-hidden="true" />
              Ithil Labs
            </TrackedLink>
            , an AI research lab. I&apos;m studying industrial engineering and finance at Texas A&amp;M, class of 2029.
          </p>
          <div className="hero-actions">
            <TrackedLink href="#work" className="button button-primary" tracking={{ eventName: "element_clicked", properties: { element_id: "hero-work", label: "Explore work", section_id: "hero", destination_type: "project" } }}>
              See my work <span className="arr arr-s" aria-hidden="true">↓</span>
            </TrackedLink>
            <TrackedLink href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="button button-secondary" tracking={{ eventName: "resume_viewed", properties: { placement: "hero" } }}>
              Resume <span className="arr arr-ne" aria-hidden="true">↗</span>
            </TrackedLink>
            <TrackedLink href={`mailto:${contactLinks.email}`} className="button button-secondary" tracking={{ eventName: "contact_clicked", properties: { channel: "email" } }}>
              Email <span className="arr arr-ne" aria-hidden="true">↗</span>
            </TrackedLink>
          </div>
        </div>
        <aside className="hero-proof" aria-label="Profile">
          <img src="/headshot.jpg" alt="Shivam Kanodia" className="hero-portrait" />
        </aside>
      </div>
    </section>
  );
}
