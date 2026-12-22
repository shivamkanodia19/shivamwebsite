import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";
import { captureAnalyticsEvent } from "@/analytics/client";
import { CaseLink, type CaseProjectId } from "@/components/CaseLink";
import { ScrollProgress } from "@/components/Motion";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";
import { accentStyle, type AccentKey } from "./accents";
import "./board.css";
import "./case-switcher.css";

const switcher: { id: CaseProjectId; label: string; to: string }[] = [
  { id: "matic", label: "Matic", to: "/work/matic" },
  { id: "legends", label: "Legends", to: "/work/legends" },
  { id: "clinicalhours", label: "ClinicalHours", to: "/work/clinicalhours" },
  { id: "zipline", label: "Zipline", to: "/work/zipline" },
];

type CaseLayoutProps = {
  /** which accent variables to set (--accent, --accent-hot, --accent-tint, --accent-deep, --on-accent) */
  accent: AccentKey;
  /** document.title, e.g. "Matic case study | Shivam Kanodia" */
  title: string;
  /** highlights the active case in the switcher */
  current?: CaseProjectId;
  /** hide the case switcher (e.g. /projects) */
  hideSwitcher?: boolean;
  backTo?: string;
  backLabel?: string;
  children: ReactNode;
};

/**
 * Page wrapper for every case route: skip link, reading-progress bar, Navbar,
 * top bar (back link + case switcher), <main>, SiteFooter, scroll to top on mount,
 * and the per-page accent CSS variables.
 */
export function CaseLayout({ accent, title, current, hideSwitcher, backTo = "/#work", backLabel = "All work", children }: CaseLayoutProps) {
  const [hovered, setHovered] = useState<CaseProjectId | null>(null);
  const highlighted = hovered ?? current;

  useEffect(() => {
    /* arriving on a deep link like /work/legends#try-first lands on that section, otherwise start at the top */
    const target = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
    if (target) window.requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
    else window.scrollTo(0, 0);
    const previous = document.title;
    document.title = title;
    return () => {
      document.title = previous;
    };
  }, [title]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="case-shell" style={accentStyle(accent)}>
        <a className="skip-link" href="#page-main">Skip to content</a>
        <ScrollProgress />
        <Navbar />
        <main id="page-main" className="case-main">
          <div className="site-container">
            <div className="case-topbar">
              <Link
                className="case-back-pill"
                to={backTo}
                onClick={() => captureAnalyticsEvent("element_clicked", { element_id: "case-back", label: "All experience", section_id: "work", destination_type: "project" })}
              >
                <span className="arr arr-w" aria-hidden="true">←</span> {backLabel}
              </Link>
              {hideSwitcher ? null : (
                <nav className="case-switcher case-switcher-glide" aria-label="Case studies" onMouseLeave={() => setHovered(null)}>
                  {switcher.map((item) => (
                    <CaseLink
                      key={item.id}
                      projectId={item.id}
                      to={item.to}
                      aria-current={item.id === current ? "page" : undefined}
                      data-lit={item.id === highlighted ? "" : undefined}
                      onMouseEnter={() => setHovered(item.id)}
                      onFocus={() => setHovered(item.id)}
                      onBlur={() => setHovered(null)}
                    >
                      {item.id === highlighted ? (
                        <motion.span layoutId="case-switcher-pill" className="case-switcher-pill" aria-hidden="true" transition={{ type: "spring", stiffness: 420, damping: 38, mass: 0.7 }} />
                      ) : null}
                      <span className="case-switcher-label">{item.label}</span>
                    </CaseLink>
                  ))}
                </nav>
              )}
            </div>
            {children}
          </div>
        </main>
        <SiteFooter />
      </div>
    </MotionConfig>
  );
}
