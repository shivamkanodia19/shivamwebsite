import { contactLinks } from "@/data/contact";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { TrackedLink } from "@/analytics/TrackedLink";
import { captureAnalyticsEvent } from "@/analytics/client";

type NavItem = { label: string; to: string; tracking: { element_id: string; label: string; section_id: string } };

const links: NavItem[] = [
  { label: "Experience", to: "/#work", tracking: { element_id: "nav-work", label: "Work", section_id: "work" } },
  { label: "Selected work", to: "/#selected", tracking: { element_id: "nav-selected", label: "Selected work", section_id: "selected" } },
  { label: "Projects", to: "/projects", tracking: { element_id: "nav-projects", label: "Projects", section_id: "projects" } },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const routerNavigate = useNavigate();
  const isHome = location.pathname === "/";
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstMobileLinkRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 16);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    firstMobileLinkRef.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      window.requestAnimationFrame(() => toggleRef.current?.focus());
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  function navigate(item: NavItem) {
    setMenuOpen(false);
    captureAnalyticsEvent("element_clicked", { ...item.tracking, destination_type: "project" });
    const [path, hash] = item.to.split("#");
    if (hash && location.pathname === (path || "/")) {
      document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    routerNavigate(item.to);
  }

  return (
    <header className={`site-header ${scrolled || menuOpen ? "site-header-solid" : ""}`}>
      <div className="nav-inner">
        {isHome ? (
          <button className="wordmark" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top">
            SK<span>.</span>
          </button>
        ) : (
          <Link to="/" className="wordmark" aria-label="Home">SK<span>.</span></Link>
        )}

        <nav className="desktop-nav" aria-label="Primary navigation">
          {links.map((item) => <button key={item.to} onClick={() => navigate(item)} aria-current={location.pathname === item.to ? "page" : undefined}>{item.label}</button>)}
        </nav>
        <div className="nav-actions">
          <TrackedLink href={`mailto:${contactLinks.email}`} className="nav-contact" tracking={{ eventName: "contact_clicked", properties: { channel: "email" } }}>Email</TrackedLink>
          <TrackedLink href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="nav-resume" tracking={{ eventName: "resume_viewed", properties: { placement: "navigation" } }}>Resume ↗</TrackedLink>
          <button
            ref={toggleRef}
            className="menu-toggle"
            onClick={() => setMenuOpen((value) => !value)}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          >
            <span /><span />
          </button>
        </div>
      </div>
      {menuOpen ? (
        <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation">
          {links.map((item, index) => (
            <button ref={index === 0 ? firstMobileLinkRef : undefined} key={item.to} onClick={() => navigate(item)}>{item.label}<span aria-hidden="true">↘</span></button>
          ))}
          <TrackedLink href="/resume.pdf" target="_blank" rel="noopener noreferrer" tracking={{ eventName: "resume_viewed", properties: { placement: "navigation" } }}>Resume <span aria-hidden="true">↗</span></TrackedLink>
        </nav>
      ) : null}
    </header>
  );
}
