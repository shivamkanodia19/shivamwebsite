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
export function ChapterNav({ items, variant = "pills", label = "" }: ChapterNavProps) {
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
    if (variant !== "pills") return;
    /* The current chapter is the last one whose top has passed 40% of the screen, however fast you got there. */
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      const passed = items.filter((item) => (document.getElementById(item.id)?.getBoundingClientRect().top ?? Infinity) <= line);
      setActive(passed.at(-1)?.id ?? null);
    };
    const onScroll = () => { frame ||= window.requestAnimationFrame(update); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items, variant]);

  if (variant === "toc") {
    return (
      <nav className="toc" aria-label={label || "Chapters"}>
        {label ? <div className="toc-head"><span className="kicker">{label}</span></div> : null}
        <ol>
          {items.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`}>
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
    <nav ref={navRef} className="chapter-pills" aria-label={label || "Chapters"}>
      {label ? <span className="kicker chapter-pills-label">{label}</span> : null}
      <ol>
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} aria-current={active === item.id ? "location" : undefined}>
              
              {item.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
