import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { captureAnalyticsEvent } from "@/analytics/client";
import { contactLinks } from "@/data/contact";
import "./command-menu.css";

/* ------------------------------------------------------------------ */
/* Open from anywhere: Cmd/Ctrl+K, or call openCommandMenu().          */
/* ------------------------------------------------------------------ */

const OPEN_EVENT = "command-menu:open";

// eslint-disable-next-line react-refresh/only-export-components
export function openCommandMenu() {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT));
}

// eslint-disable-next-line react-refresh/only-export-components
export function isApplePlatform() {
  if (typeof navigator === "undefined") return false;
  const platform = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ?? navigator.platform ?? "";
  return /mac|iphone|ipad|ipod/i.test(platform);
}

/* ------------------------------------------------------------------ */
/* Commands                                                            */
/* ------------------------------------------------------------------ */

type Swatch = "matic" | "legends" | "clinical" | "zipline";

type Command = {
  id: string;
  label: string;
  group: "Case studies" | "Try a demo" | "On the home page" | "Elsewhere";
  hint: string;
  keywords?: string;
  swatch?: Swatch;
  run: { kind: "route"; to: string } | { kind: "external"; href: string; newTab: boolean };
  track?: () => void;
};

const commands: Command[] = [
  { id: "case-matic", group: "Case studies", label: "Matic", hint: "/work/matic", swatch: "matic", keywords: "pulsematic physician inbox provider ai", run: { kind: "route", to: "/work/matic" }, track: () => captureAnalyticsEvent("project_opened", { project_id: "matic", project_name: "Matic" }) },
  { id: "case-legends", group: "Case studies", label: "Legends Global", hint: "/work/legends", swatch: "legends", keywords: "menu-board optimizer fan-friendly pricing venues", run: { kind: "route", to: "/work/legends" }, track: () => captureAnalyticsEvent("project_opened", { project_id: "legends", project_name: "Legends Global" }) },
  { id: "case-clinicalhours", group: "Case studies", label: "ClinicalHours", hint: "/work/clinicalhours", swatch: "clinical", keywords: "volunteer desk students co-founder", run: { kind: "route", to: "/work/clinicalhours" }, track: () => captureAnalyticsEvent("project_opened", { project_id: "clinicalhours", project_name: "ClinicalHours" }) },
  { id: "case-zipline", group: "Case studies", label: "Zipline", hint: "/work/zipline", swatch: "zipline", keywords: "commercial operations driver tree", run: { kind: "route", to: "/work/zipline" }, track: () => captureAnalyticsEvent("project_opened", { project_id: "zipline", project_name: "Zipline" }) },

  { id: "demo-legends", group: "Try a demo", label: "Try the pricing demo", hint: "Legends", swatch: "legends", keywords: "price cut break-even pilot", run: { kind: "route", to: "/work/legends#try-first" } },
  { id: "demo-matic", group: "Try a demo", label: "Triage the inbox demo", hint: "Matic", swatch: "matic", keywords: "pulsematic safety gate escalate draft", run: { kind: "route", to: "/work/matic#try-first" } },
  { id: "demo-clinicalhours", group: "Try a demo", label: "Growth demo", hint: "ClinicalHours", swatch: "clinical", keywords: "marketing signups", run: { kind: "route", to: "/work/clinicalhours#try-first" } },
  { id: "demo-zipline", group: "Try a demo", label: "Move a lever demo", hint: "Zipline", swatch: "zipline", keywords: "driver tree lever", run: { kind: "route", to: "/work/zipline#try-first" } },

  { id: "home-work", group: "On the home page", label: "Experience", hint: "#work", keywords: "work roles", run: { kind: "route", to: "/#work" } },
  { id: "home-selected", group: "On the home page", label: "Beyond the internships", hint: "#selected", run: { kind: "route", to: "/#selected" } },
  { id: "home-recognition", group: "On the home page", label: "Recognition", hint: "#recognition", keywords: "awards", run: { kind: "route", to: "/#recognition" } },
  { id: "home-contact", group: "On the home page", label: "Contact", hint: "#resume", run: { kind: "route", to: "/#resume" } },

  { id: "projects", group: "Elsewhere", label: "Projects", hint: "/projects", keywords: "builds hackathons", run: { kind: "route", to: "/projects" }, track: () => captureAnalyticsEvent("project_opened", { project_id: "projects", project_name: "Projects" }) },
  { id: "ithil", group: "Elsewhere", label: "Ithil Labs", hint: "ithillabs.com ↗", keywords: "ai research lab co-founder coo models", run: { kind: "external", href: "https://www.ithillabs.com", newTab: true }, track: () => captureAnalyticsEvent("element_clicked", { element_id: "ithil-site", label: "Ithil Labs", section_id: "work", destination_type: "external" }) },
  { id: "temper", group: "Elsewhere", label: "Temper", hint: "felt.bet ↗", keywords: "claude trades options paper trading dashboard", run: { kind: "external", href: "https://www.felt.bet", newTab: true }, track: () => captureAnalyticsEvent("element_clicked", { element_id: "temper-bots", label: "Temper", section_id: "projects", destination_type: "external" }) },
  { id: "resume", group: "Elsewhere", label: "Resume", hint: "PDF ↗", keywords: "cv", run: { kind: "external", href: "/resume.pdf", newTab: true }, track: () => captureAnalyticsEvent("resume_viewed", { placement: "navigation" }) },
  { id: "email", group: "Elsewhere", label: "Email", hint: "mail", keywords: "contact", run: { kind: "external", href: `mailto:${contactLinks.email}`, newTab: false }, track: () => captureAnalyticsEvent("contact_clicked", { channel: "email" }) },
  { id: "linkedin", group: "Elsewhere", label: "LinkedIn", hint: "↗", keywords: "contact", run: { kind: "external", href: contactLinks.linkedin, newTab: true }, track: () => captureAnalyticsEvent("contact_clicked", { channel: "linkedin" }) },
];

const groupOrder: Command["group"][] = ["Case studies", "Try a demo", "On the home page", "Elsewhere"];

function filterCommands(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return commands;
  const scored = commands
    .map((command, index) => {
      const label = command.label.toLowerCase();
      const haystack = `${label} ${command.hint.toLowerCase()} ${command.keywords ?? ""} ${command.group.toLowerCase()}`;
      let score = -1;
      if (label.startsWith(q)) score = 0;
      else if (label.split(/\s+/).some((word) => word.startsWith(q))) score = 1;
      else if (haystack.includes(q)) score = 2;
      return { command, index, score };
    })
    .filter((entry) => entry.score >= 0);
  return scored.sort((a, b) => a.score - b.score || a.index - b.index).map((entry) => entry.command);
}

/* ------------------------------------------------------------------ */
/* Component (mount once, inside the router)                           */
/* ------------------------------------------------------------------ */

export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const returnFocus = useRef<HTMLElement | null>(null);

  const show = useCallback(() => {
    if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) {
      returnFocus.current = document.activeElement;
    }
    setOpen(true);
  }, []);

  const hide = useCallback((restore = true) => {
    setOpen(false);
    if (!restore) return;
    const target = returnFocus.current;
    window.requestAnimationFrame(() => {
      if (target && target.isConnected && target.offsetParent !== null) target.focus();
      else document.querySelector<HTMLElement>(".menu-toggle:not([hidden])")?.focus();
    });
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) hide();
        else show();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_EVENT, show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_EVENT, show);
    };
  }, [open, show, hide]);

  if (typeof document === "undefined") return null;
  return createPortal(<AnimatePresence>{open ? <CommandDialog key="cmdk" onClose={hide} /> : null}</AnimatePresence>, document.body);
}

function CommandDialog({ onClose }: { onClose: (restore?: boolean) => void }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const baseId = useId().replace(/:/g, "");
  const results = useMemo(() => filterCommands(query), [query]);
  const apple = useMemo(isApplePlatform, []);

  const grouped = useMemo(
    () => groupOrder.map((group) => ({ group, items: results.filter((command) => command.group === group) })).filter((entry) => entry.items.length > 0),
    [results],
  );
  /* flat order as rendered, so arrow keys follow the visual list */
  const ordered = useMemo(() => grouped.flatMap((entry) => entry.items), [grouped]);
  const active = ordered[Math.min(activeIndex, ordered.length - 1)];
  const optionId = (command: Command) => `${baseId}-opt-${command.id}`;

  useEffect(() => {
    inputRef.current?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  useEffect(() => setActiveIndex(0), [query]);

  useEffect(() => {
    if (!active) return;
    document.getElementById(optionId(active))?.scrollIntoView({ block: "nearest" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  function run(command: Command) {
    command.track?.();
    if (command.run.kind === "external") {
      onClose();
      if (command.run.newTab) window.open(command.run.href, "_blank", "noopener,noreferrer");
      else window.location.href = command.run.href;
      return;
    }
    const [path, hash] = command.run.to.split("#");
    const targetPath = path || "/";
    onClose(false);
    if (location.pathname === targetPath) {
      if (hash) {
        const target = document.getElementById(hash);
        target?.scrollIntoView({ behavior: "smooth", block: "start" });
        focusTarget(target);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }
    navigate(command.run.to);
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      focusTarget((hash && document.getElementById(hash)) || document.querySelector<HTMLElement>("main"));
    }));
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const count = ordered.length;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onClose();
    } else if (event.key === "ArrowDown" && count) {
      event.preventDefault();
      setActiveIndex((index) => (Math.min(index, count - 1) + 1) % count);
    } else if (event.key === "ArrowUp" && count) {
      event.preventDefault();
      setActiveIndex((index) => (Math.min(index, count - 1) - 1 + count) % count);
    } else if (event.key === "Home" && count && event.target !== inputRef.current) {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === "End" && count && event.target !== inputRef.current) {
      event.preventDefault();
      setActiveIndex(count - 1);
    } else if (event.key === "Enter" && active) {
      event.preventDefault();
      run(active);
    } else if (event.key === "Tab") {
      /* focus trap: the input and the close button are the only tab stops */
      event.preventDefault();
      if (document.activeElement === inputRef.current) closeRef.current?.focus();
      else inputRef.current?.focus();
    }
  }

  return (
    <motion.div
      className="cmdk-root"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
      onKeyDown={onKeyDown}
    >
      <div className="cmdk-backdrop" aria-hidden="true" onMouseDown={() => onClose()} />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${baseId}-title`}
        className="cmdk-panel"
        initial={{ opacity: 0, y: -8, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -6, scale: 0.99 }}
        transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <h2 id={`${baseId}-title`} className="sr-only">Jump to a page</h2>
        <div className="cmdk-search">
          <svg className="cmdk-search-icon" viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M12.6 12.6 17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            className="cmdk-input"
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={`${baseId}-list`}
            aria-activedescendant={active ? optionId(active) : undefined}
            aria-autocomplete="list"
            aria-label="Search pages, demos and links"
            placeholder="Search pages, demos, links"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button ref={closeRef} type="button" className="cmdk-esc" onClick={() => onClose()} aria-label="Close menu">
            esc
          </button>
        </div>

        <div ref={listRef} id={`${baseId}-list`} role="listbox" aria-label="Results" className="cmdk-list">
          {grouped.length === 0 ? (
            <p className="cmdk-empty" role="status">No matches for &ldquo;{query.trim()}&rdquo;</p>
          ) : (
            grouped.map(({ group, items }) => (
              <div key={group} role="group" aria-labelledby={`${baseId}-g-${group.replace(/\s+/g, "-")}`} className="cmdk-group">
                <p id={`${baseId}-g-${group.replace(/\s+/g, "-")}`} className="cmdk-group-label" aria-hidden="true">{group}</p>
                {items.map((command) => {
                  const isActive = command === active;
                  return (
                    <div
                      key={command.id}
                      id={optionId(command)}
                      role="option"
                      aria-selected={isActive}
                      className={`cmdk-item${isActive ? " is-active" : ""}`}
                      onMouseMove={() => {
                        const index = ordered.indexOf(command);
                        if (index !== activeIndex) setActiveIndex(index);
                      }}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => run(command)}
                    >
                      {isActive ? <motion.span layoutId={`${baseId}-cmdk-active`} className="cmdk-item-bg" transition={{ type: "spring", stiffness: 520, damping: 42, mass: 0.6 }} aria-hidden="true" /> : null}
                      <span className={`cmdk-swatch${command.swatch ? ` cmdk-swatch-${command.swatch}` : ""}`} aria-hidden="true" />
                      <span className="cmdk-label">{command.label}</span>
                      <span className="cmdk-hint" aria-hidden="true">{command.hint}</span>
                      <span className="cmdk-enter" aria-hidden="true">↵</span>
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="cmdk-foot" aria-hidden="true">
          <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
          <span><kbd>↵</kbd> open</span>
          <span><kbd>esc</kbd> close</span>
          <span className="cmdk-foot-shortcut"><kbd>{apple ? "⌘" : "Ctrl"}</kbd><kbd>K</kbd> toggle</span>
        </div>
      </motion.div>
    </motion.div>
  );
}

function focusTarget(target: HTMLElement | null) {
  if (!target) return;
  if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  target.setAttribute("data-cmdk-target", "");
  target.focus({ preventScroll: true });
}
