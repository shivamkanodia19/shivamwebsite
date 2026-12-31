import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";

const REDUCED = "(prefers-reduced-motion: reduce)";
const watchReduced = (notify: () => void) => {
  const query = window.matchMedia?.(REDUCED);
  query?.addEventListener("change", notify);
  return () => query?.removeEventListener("change", notify);
};
const readReduced = () => window.matchMedia?.(REDUCED).matches ?? false;

type Options = {
  /** Fraction of the element that must be visible (0 to 1). Default 0.15. */
  amount?: number;
  /** Loops rest after this many ms on screen with no interaction. Default 0: they run continuously while on screen. */
  restAfter?: number;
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
export function useInViewLoop<T extends Element>(ref: RefObject<T>, { amount = 0.15, restAfter = 0 }: Options = {}) {
  // Follows the setting while the page is open, not only at load.
  const reduced = useSyncExternalStore(watchReduced, readReduced, () => false);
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

  const [resting, setResting] = useState(false);
  const [wake, setWake] = useState(0);
  const running = inView && pageVisible && !reduced;

  // Re-entering the viewport wakes the loop.
  useEffect(() => {
    if (inView) setResting(false);
  }, [inView]);

  // Rest after `restAfter` ms of uninterrupted running.
  useEffect(() => {
    if (!running || resting || restAfter <= 0) return;
    const id = window.setTimeout(() => setResting(true), restAfter);
    return () => window.clearTimeout(id);
  }, [running, resting, restAfter, wake]);

  // Any interaction with the element wakes it and restarts the rest timer.
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const nudge = () => {
      setResting(false);
      setWake((w) => w + 1);
    };
    node.addEventListener("pointerenter", nudge);
    node.addEventListener("pointerdown", nudge);
    node.addEventListener("focusin", nudge);
    return () => {
      node.removeEventListener("pointerenter", nudge);
      node.removeEventListener("pointerdown", nudge);
      node.removeEventListener("focusin", nudge);
    };
  }, [ref]);

  return { active: running && !resting, inView, reduced };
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

/**
 * Autoplay for interactive demos: calls `step` every `ms` while the element is on screen, until the
 * visitor takes over: hovering pauses it (so nothing moves under the cursor), and a click, tap or key
 * press inside hands control to them. Reduced motion: never runs.
 */
export function useAutoplay<T extends HTMLElement>(ref: RefObject<T>, ms: number, step: () => void, { amount = 0.3 }: { amount?: number } = {}) {
  const { active } = useInViewLoop(ref, { amount });
  const [taken, setTaken] = useState(false);
  const [hover, setHover] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") setHover(true);
    };
    const leave = () => setHover(false);
    node.addEventListener("pointerenter", enter);
    node.addEventListener("pointerleave", leave);
    const take = (e: Event) => {
      if (e.isTrusted) setTaken(true);
    };
    node.addEventListener("pointerdown", take);
    node.addEventListener("keydown", take);
    return () => {
      node.removeEventListener("pointerenter", enter);
      node.removeEventListener("pointerleave", leave);
      node.removeEventListener("pointerdown", take);
      node.removeEventListener("keydown", take);
    };
  }, [ref]);
  const playing = active && !taken && !hover;
  useLoopTimer(playing, ms, step);
  return { playing, taken, resume: () => setTaken(false) };
}
