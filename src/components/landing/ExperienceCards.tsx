import type { ReactNode } from "react";
import { CaseLink } from "@/components/CaseLink";
import { caseStudies, experienceOrder, type CaseSlug } from "@/data/caseStudies";
import { ClinicalBars, LegendsCurve, MaticInbox, ZiplineRoute } from "./MiniVisuals";

const visuals: Record<CaseSlug, ReactNode> = {
  zipline: <ZiplineRoute />,
  matic: <MaticInbox />,
  legends: <LegendsCurve />,
  clinicalhours: <ClinicalBars />,
};

/**
 * Aligned four-card row. Each CaseLink IS the card and a direct grid child with
 * grid-template-rows: subgrid over 7 shared rows:
 * visual / logo + date / role / headline / summary / metrics / CTA.
 */
type ExperienceCardsProps = {
  /** card to show as linked (hovered in the timeline) */
  linked?: CaseSlug | null;
  /** called with a slug on hover / focus, null on leave */
  onLink?: (slug: CaseSlug | null) => void;
};

export function ExperienceCards({ linked = null, onLink }: ExperienceCardsProps = {}) {
  return (
    <div className="xp-grid">
      {experienceOrder.map((slug) => {
        const study = caseStudies[slug];
        const incoming = slug === "zipline";
        return (
          <CaseLink
            key={slug}
            id={slug}
            to={`/work/${slug}`}
            projectId={slug}
            className={`xp-card xp-${slug} ${linked === slug ? "is-linked" : ""}`}
            onMouseEnter={() => onLink?.(slug)}
            onMouseLeave={() => onLink?.(null)}
            onFocus={() => onLink?.(slug)}
            onBlur={() => onLink?.(null)}
            aria-label={incoming ? `${study.company}, incoming ${study.role}, ${study.when}. ${study.card.cta}.` : `${study.company}, ${study.role}. Read the case study.`}
          >
            <div className="xp-viz">{visuals[slug]}</div>
            <div className="xp-top">
              <span className={`xp-logo xp-logo-${slug}`}>
                <img src={study.logo} alt={`${study.company} logo`} />
                {slug === "zipline" || slug === "clinicalhours" ? <strong>{study.company}</strong> : null}
              </span>
              <span className={`xp-when ${incoming ? "xp-incoming" : ""}`}>{incoming ? "Incoming" : study.when}</span>
            </div>
            <p className="xp-role">
              <span>{study.role}</span>
              <span className="xp-place"> · {study.place}</span>
            </p>
            <h3>{study.card.headline}</h3>
            <div className="xp-summary">
              <p>{study.card.summary}</p>
              {study.card.chips ? (
                <ul className="xp-chips" aria-label="Workstreams">
                  {study.card.chips.map((chip) => <li key={chip}>{chip}</li>)}
                </ul>
              ) : null}
            </div>
            <dl className="xp-metrics">
              {study.card.metrics.map((metric) => (
                <div key={metric.label}>
                  <dt>{metric.value}</dt>
                  <dd>{metric.label}</dd>
                </div>
              ))}
            </dl>
            <p className="xp-open">
              <span>{study.card.cta}</span>
              <i aria-hidden="true">→</i>
            </p>
          </CaseLink>
        );
      })}
    </div>
  );
}
