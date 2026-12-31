import { useState } from "react";
import { contactLinks } from "@/data/contact";
import { caseStudies, experienceOrder, ithil, zipline } from "@/data/caseStudies";
import { TrackedLink } from "@/analytics/TrackedLink";
import { CaseLink } from "@/components/CaseLink";
import { DockingName } from "@/components/ScrollLife";
import { PhotoCarousel } from "@/components/PhotoCarousel";

type Slug = (typeof experienceOrder)[number];

const DEFAULT_LINE = "Industrial engineering and finance at Texas A&M. Co-founder of Ithil Labs, incoming @\u00a0Zipline.";

/** What the line under the name says while a logo is hovered or focused. */
const lines: Record<Slug, string> = {
  zipline: "Incoming, commercial strategy and operations.",
  ithil: "Small AI models that companies can own.",
  matic: "An AI inbox that drafts replies for physicians.",
  legends: "F&B pricing analysis at AT&T Stadium.",
  clinicalhours: "Volunteer software for free clinics.",
};

function LogoRow({ onPick }: { onPick: (slug: Slug | null) => void }) {
  return (
    <ul className="hero-logos" aria-label="Where I've worked" onMouseLeave={() => onPick(null)}>
      {experienceOrder.map((slug) => {
        const company = slug === "zipline" ? zipline : slug === "ithil" ? ithil : caseStudies[slug];
        const shared = {
          className: `hero-logo co-${slug}`,
          "aria-label": company.company,
          onMouseEnter: () => onPick(slug),
          onFocus: () => onPick(slug),
          onBlur: () => onPick(null),
          children: <span className="logo-tile"><img src={company.mark} alt="" /></span>,
        };
        return (
          <li key={slug}>
            {slug === "zipline" || slug === "ithil" ? (
              <TrackedLink
                {...shared}
                href={company.site}
                target="_blank"
                rel="noopener noreferrer"
                tracking={{ eventName: "element_clicked", properties: { element_id: slug === "zipline" ? "hero-zipline" : "ithil-site", label: slug === "zipline" ? "Zipline" : "Ithil Labs", section_id: "hero", destination_type: "external" } }}
              />
            ) : (
              <CaseLink {...shared} to={`/work/${slug}`} projectId={slug} />
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function Hero() {
  const [picked, setPicked] = useState<Slug | null>(null);
  const name = picked ? (picked === "zipline" ? zipline : picked === "ithil" ? ithil : caseStudies[picked]).company : null;

  return (
    <section id="hero" className="hero" aria-labelledby="hero-title">
      <div className="site-container hero-grid">
        <div className="hero-copy">
          <DockingName>Shivam Kanodia</DockingName>
          <p className="hero-line">
            <span className="hero-line-base" data-hidden={picked ? "" : undefined}>{DEFAULT_LINE}</span>
            {picked ? <span key={picked} className={`hero-line-swap co-${picked}`} aria-hidden="true"><b>{name}</b> {lines[picked]}</span> : null}
          </p>
          <LogoRow onPick={setPicked} />
          <div className="hero-actions">
            <TrackedLink href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="button button-primary" tracking={{ eventName: "resume_viewed", properties: { placement: "hero" } }}>
              Resume <span className="arr arr-ne" aria-hidden="true">↗</span>
            </TrackedLink>
            <TrackedLink href={`mailto:${contactLinks.email}`} className="button button-secondary" tracking={{ eventName: "contact_clicked", properties: { channel: "email" } }}>
              Email
            </TrackedLink>
            <TrackedLink href={contactLinks.linkedin} target="_blank" rel="noopener noreferrer" className="button button-secondary" tracking={{ eventName: "contact_clicked", properties: { channel: "linkedin" } }}>
              LinkedIn <span className="arr arr-ne" aria-hidden="true">↗</span>
            </TrackedLink>
          </div>
        </div>
        <div className="hero-photos"><PhotoCarousel /></div>
      </div>
    </section>
  );
}
