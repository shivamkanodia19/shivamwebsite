import { useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { captureAnalyticsEvent } from "@/analytics/client";
import { CaseLink, type CaseProjectId } from "@/components/CaseLink";
import { ScrollProgress } from "@/components/Motion";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";
import { accentStyle, type AccentKey } from "./accents";
import "./board.css";

const switcher: { id: CaseProjectId; label: string; to: string }[] = [
  { id: "matic", label: "Matic", to: "/work/matic" },
  { id: "legends", label: "Legends", to: "/work/legends" },
  { id: "clinicalhours", label: "ClinicalHours", to: "/work/clinicalhours" },
  { id: "temper", label: "Temper", to: "/work/temper" },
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
  useEffect(() => {
    window.scrollTo(0, 0);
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
                <span aria-hidden="true">←</span> {backLabel}
              </Link>
              {hideSwitcher ? null : (
                <nav className="case-switcher" aria-label="Case studies">
                  {switcher.map((item) => (
                    <CaseLink key={item.id} projectId={item.id} to={item.to} aria-current={item.id === current ? "page" : undefined}>
                      {item.label}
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
