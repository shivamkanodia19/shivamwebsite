import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import "./fx.css";

/* Surfaces that light up under the pointer. Each gets --mx / --my in its own box. */
const SPOT = ".tile, .xp-row, .more-row, .recog-list, .contact-tile, .project-card, .build, .cover-owned, .next-case, .tool-row, .hero-proof, .loop-stage, .flowline";
const HOT = "a, button, summary, label, input, select, [role='slider'], [role='option'], [tabindex='0']";
const REVEAL = ".sec, .chapter, .try-first, .cover-receipts, .board > .tile, .xp-list > li, .projects-section, .next-case, .flowline";
const DOT = 28;

/**
 * Pointer effects for the whole site, mounted once:
 * a glow and a brighter patch of the dot grid that follow the pointer, a trailing ring that
 * grows over anything clickable, per-surface spotlights, a tilt on [data-tilt], and
 * scroll reveals. Mouse-only extras: nothing here carries meaning, and touch and
 * reduced-motion visitors get the static page.
 */
export function SiteFx() {
  const ring = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    if (typeof window.matchMedia !== "function" || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ringEl = ring.current;
    const glowEl = glow.current;
    const gridEl = grid.current;
    if (!ringEl || !glowEl || !gridEl) return;

    let x = -400, y = -400, rx = -400, ry = -400, frame = 0, tilted: HTMLElement | null = null;

    const tick = () => {
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      ringEl.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      frame = Math.abs(x - rx) + Math.abs(y - ry) > 0.3 ? window.requestAnimationFrame(tick) : 0;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      x = event.clientX;
      y = event.clientY;
      document.documentElement.classList.add("fx-on");
      glowEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      /* the bright patch moves with the pointer while its dots stay locked to the page grid */
      gridEl.style.transform = `translate3d(${x - 180}px, ${y - 180}px, 0)`;
      gridEl.style.backgroundPosition = `${-((x - 180) % DOT)}px ${-((y - 180) % DOT)}px`;

      const target = event.target instanceof Element ? event.target : null;
      const spot = target?.closest<HTMLElement>(SPOT);
      if (spot) {
        const box = spot.getBoundingClientRect();
        spot.style.setProperty("--mx", `${x - box.left}px`);
        spot.style.setProperty("--my", `${y - box.top}px`);
      }
      ringEl.toggleAttribute("data-hot", Boolean(target?.closest(HOT)));

      if (!reduced) {
        const tilt = target?.closest<HTMLElement>("[data-tilt]") ?? null;
        if (tilted && tilted !== tilt) tilted.style.transform = "";
        tilted = tilt;
        if (tilt) {
          const box = tilt.getBoundingClientRect();
          const px = (x - box.left) / box.width - 0.5;
          const py = (y - box.top) / box.height - 0.5;
          tilt.style.transform = `perspective(900px) rotateY(${px * 9}deg) rotateX(${-py * 9}deg) translateZ(0)`;
        }
        if (!frame) frame = window.requestAnimationFrame(tick);
      }
    };
    const onLeave = () => {
      document.documentElement.classList.remove("fx-on");
      if (tilted) tilted.style.transform = "";
      tilted = null;
    };
    const onDown = () => ringEl.setAttribute("data-down", "");
    const onUp = () => ringEl.removeAttribute("data-down");

    if (reduced) ringEl.style.display = "none";
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.cancelAnimationFrame(frame);
      onLeave();
    };
  }, []);

  /* Scroll reveals. Lazy routes mount late, so watch for new content for a moment after each navigation. */
  useEffect(() => {
    if (typeof window.matchMedia !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("rv-in");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    const scan = () => {
      for (const el of document.querySelectorAll(REVEAL)) {
        if (seen.has(el)) continue;
        seen.add(el);
        /* already on screen: leave it alone so nothing flashes on load */
        if (el.getBoundingClientRect().top < window.innerHeight * 0.92) continue;
        el.classList.add("rv");
        io.observe(el);
      }
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    const stop = window.setTimeout(() => mo.disconnect(), 4000);
    return () => {
      window.clearTimeout(stop);
      mo.disconnect();
      io.disconnect();
      for (const el of document.querySelectorAll(".rv")) el.classList.remove("rv", "rv-in");
    };
  }, [pathname]);

  return (
    <div className="fx" aria-hidden="true">
      <div className="fx-grid" />
      <div ref={grid} className="fx-grid-lit" />
      <div ref={glow} className="fx-glow" />
      <div ref={ring} className="fx-ring" />
    </div>
  );
}
