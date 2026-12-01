import { useEffect, useRef, useState, type RefObject } from "react";
import { useReducedMotion } from "framer-motion";

type Options = {
  /** Fraction of the element that must be visible (0 to 1). Default 0.15. */
  amount?: number;
};

/**
 * Loops tell a story or they don't exist. Returns `active: true` only while the
 * element is on screen, the tab is visible, and the visitor has not asked for
 * reduced motion. Use it to start and stop intervals / CSS animations.
 *
 *   const ref = useRef<HTMLDivElement>(null);
 *   const { active, reduced } = useInViewLoop(ref);
 *   useLoopTimer(active, 1200, () => setStep((s) => (s + 1) % 4));
 *   // when `reduced` is true render the final static frame.
 */
export function useInViewLoop<T extends Element>(ref: RefObject<T>, { amount = 0.15 }: Options = {}) {
  const reduced = useReducedMotion() ?? false;
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => typeof document === "undefined" || document.visibilityState !== "hidden");

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: amount });
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, amount]);

  useEffect(() => {
    const update = () => setPageVisible(document.visibilityState !== "hidden");
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  return { active: inView && pageVisible && !reduced, inView, reduced };
}

/** Calls `callback` every `ms` while `active` is true. The latest callback is always used. */
export function useLoopTimer(active: boolean, ms: number, callback: () => void) {
  const saved = useRef(callback);
  useEffect(() => {
    saved.current = callback;
  }, [callback]);
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => saved.current(), ms);
    return () => window.clearInterval(id);
  }, [active, ms]);
}
