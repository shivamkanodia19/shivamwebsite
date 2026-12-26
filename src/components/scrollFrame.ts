import { useEffect } from "react";

/** Calls `update` once now and then at most once per frame while the page scrolls or resizes. */
export function useScrollFrame(update: () => void, deps: unknown[] = []) {
  useEffect(() => {
    let frame = 0;
    const queue = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export const prefersReducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/** 0 to 1 between two values, clamped. */
export const between = (value: number, from: number, to: number) => (to === from ? 1 : Math.min(1, Math.max(0, (value - from) / (to - from))));

/** The page color follows whatever carries `data-page` at reading height. */
export function usePageColor() {
  useScrollFrame(() => {
    const shell = document.querySelector<HTMLElement>(".case-shell");
    if (!shell) return;
    const line = window.innerHeight * 0.6;
    let color = "";
    shell.querySelectorAll<HTMLElement>("[data-page]").forEach((el) => {
      const box = el.getBoundingClientRect();
      if (box.height && box.top <= line) color = el.dataset.page ?? "";
    });
    if (window.scrollY < 80) color = "";
    if (color) shell.style.setProperty("--page", color);
    else shell.style.removeProperty("--page");
  });
}
