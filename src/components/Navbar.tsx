import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { TrackedLink } from "@/analytics/TrackedLink";
import { captureAnalyticsEvent } from "@/analytics/client";
import { isApplePlatform, openCommandMenu } from "@/components/CommandMenu";

type NavItem = { label: string; to: string; tracking: { element_id: string; label: string; section_id: string } };

const links: NavItem[] = [
  { label: "Experience", to: "/#work", tracking: { element_id: "nav-work", label: "Work", section_id: "work" } },
  { label: "Projects", to: "/#selected", tracking: { element_id: "nav-selected", label: "Selected work", section_id: "selected" } },
  { label: "Recognition", to: "/#recognition", tracking: { element_id: "nav-recognition", label: "Recognition", section_id: "recognition" } },
  { label: "Contact", to: "/#resume", tracking: { element_id: "nav-contact", label: "Contact", section_id: "resume" } },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const location = useLocation();
  const routerNavigate = useNavigate();
  const isHome = location.pathname === "/";
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstMobileLinkRef = useRef<HTMLButtonElement>(null);
  const [apple] = useState(isApplePlatform);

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
            Shivam Kanodia
          </button>
        ) : (
          <Link to="/" className="wordmark" aria-label="Shivam Kanodia, home">Shivam Kanodia</Link>
        )}

        <nav className="desktop-nav" aria-label="Primary navigation" onMouseLeave={() => setHovered(null)}>
          {links.map((item) => (
            <button key={item.to} type="button" onClick={() => navigate(item)} onMouseEnter={() => setHovered(item.to)} onFocus={() => setHovered(item.to)} onBlur={() => setHovered(null)}>
              {hovered === item.to ? <motion.span layoutId="nav-pill" className="nav-pill" aria-hidden="true" transition={{ type: "spring", stiffness: 420, damping: 38, mass: 0.7 }} /> : null}
              {item.label}
            </button>
          ))}
        </nav>
        <div className="nav-actions">
          <button type="button" className="nav-jump" onClick={openCommandMenu} aria-label="Jump to a page" aria-keyshortcuts={apple ? "Meta+K" : "Control+K"}>
            Jump to
            <span className="nav-jump-keys" aria-hidden="true">{apple ? <kbd>⌘K</kbd> : <><kbd>Ctrl</kbd><kbd>K</kbd></>}</span>
          </button>
          <TrackedLink href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="nav-resume" tracking={{ eventName: "resume_viewed", properties: { placement: "navigation" } }}>Resume <span className="arr arr-ne" aria-hidden="true">↗</span></TrackedLink>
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
          {links.filter((item) => item.to !== "/#selected").map((item, index) => (
            <button ref={index === 0 ? firstMobileLinkRef : undefined} key={item.to} onClick={() => navigate(item)}>{item.label}<span className="arr arr-e" aria-hidden="true">→</span></button>
          ))}
          <button type="button" onClick={() => { setMenuOpen(false); captureAnalyticsEvent("element_clicked", { element_id: "nav-projects", label: "Projects", section_id: "projects", destination_type: "project" }); routerNavigate("/projects"); }}>Projects<span className="arr arr-e" aria-hidden="true">→</span></button>
          <TrackedLink href="/resume.pdf" target="_blank" rel="noopener noreferrer" tracking={{ eventName: "resume_viewed", properties: { placement: "navigation" } }}>Resume <span className="arr arr-ne" aria-hidden="true">↗</span></TrackedLink>
          <button type="button" className="mobile-jump" onClick={() => { setMenuOpen(false); openCommandMenu(); }}>Jump to a page<span className="mobile-jump-hint" aria-hidden="true">Search</span></button>
        </nav>
      ) : null}
    </header>
  );
}
