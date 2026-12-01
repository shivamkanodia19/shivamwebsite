import { useEffect, useRef, useState } from "react";
import "./board.css";

export type ChapterItem = {
  /** section id to link to (must exist on the page) */
  id: string;
  /** "01" */
  number?: string;
  title: string;
  /** optional one-line note (toc variant only) */
  note?: string;
};

type ChapterNavProps = {
  items: ChapterItem[];
  /** "pills": sticky horizontal pill bar that highlights the chapter in view (default).
   *  "toc": hairline "In this issue" table. */
  variant?: "pills" | "toc";
  label?: string;
};

/** "In this issue" style section links. */
export function ChapterNav({ items, variant = "pills", label = "In this issue" }: ChapterNavProps) {
  const [active, setActive] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

  // On narrow screens the tab row scrolls sideways: keep the active tab in view.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav || !active || nav.scrollWidth <= nav.clientWidth) return;
    const link = nav.querySelector<HTMLAnchorElement>(`a[href="#${CSS.escape(active)}"]`);
    if (!link) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    nav.scrollTo({ left: Math.max(0, link.offsetLeft - 16), behavior: reduced ? "auto" : "smooth" });
  }, [active]);

  useEffect(() => {
    if (variant !== "pills" || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    items.forEach((item) => {
      const node = document.getElementById(item.id);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, [items, variant]);

  if (variant === "toc") {
    return (
      <nav className="toc" aria-label={label}>
        <div className="toc-head"><span className="kicker">{label}</span></div>
        <ol>
          {items.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`}>
                <span className="toc-num">{item.number}</span>
                <span className="toc-title">{item.title}</span>
                {item.note ? <span className="toc-note">{item.note}</span> : null}
                <span className="toc-arrow" aria-hidden="true">↓</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    );
  }

  return (
    <nav ref={navRef} className="chapter-pills" aria-label={label}>
      <span className="kicker chapter-pills-label">{label}</span>
      <ol>
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} aria-current={active === item.id ? "location" : undefined}>
              {item.number ? <span className="chapter-pill-num">{item.number}</span> : null}
              {item.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
