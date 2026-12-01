import { useEffect } from "react";

/**
 * Landing page canvas tint. Every element with `data-tint="<name>"` is watched;
 * whichever one crosses the middle of the viewport sets `data-page-tint` on <html>,
 * and CSS (index.css, "Section tints" block) maps the name to a very pale color and
 * eases the page background to it. Dark cover bands keep their own color; the tint
 * shows around them. Reduced motion is handled in CSS (the swap is instant).
 */
export function useSectionTint() {
  useEffect(() => {
    const root = document.documentElement;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-tint]"));
    if (!nodes.length || typeof IntersectionObserver === "undefined") return;

    let frame = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const tint = (entry.target as HTMLElement).dataset.tint;
            if (tint) root.dataset.pageTint = tint;
          }
        }
        // The first tint lands without easing (no paper-to-lavender fade on load); later ones ease.
        // Two frames so the first color is painted before the transition switches on.
        if (!frame) {
          frame = window.requestAnimationFrame(() => {
            frame = window.requestAnimationFrame(() => { root.dataset.tintReady = ""; });
          });
        }
      },
      // A one-pixel band at mid-viewport: a section "owns" the page while it covers the middle.
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 },
    );
    nodes.forEach((node) => observer.observe(node));

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      delete root.dataset.pageTint;
      delete root.dataset.tintReady;
    };
  }, []);
}
