/** Page scrolling, eased. Anything the visitor does (wheel, touch, key) takes over at once. */

type Target = HTMLElement | number;

let cancel: (() => void) | null = null;

const reduced = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 3;

function top(target: Target) {
  if (typeof target === "number") return target;
  const margin = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  const limit = document.documentElement.scrollHeight - window.innerHeight;
  return Math.max(0, Math.min(limit, target.getBoundingClientRect().top + window.scrollY - margin));
}

/** Like a native anchor: the next Tab starts from the section, without drawing a ring around it. */
function moveFocus(target: Target) {
  if (typeof target === "number") return;
  if (!target.hasAttribute("tabindex")) {
    target.setAttribute("tabindex", "-1");
    target.style.outline = "none";
  }
  target.focus({ preventScroll: true });
}

const page = () => document.querySelector<HTMLElement>("main");

export function jumpTo(target: Target) {
  cancel?.();
  window.scrollTo(0, top(target));
}

/** Short fade as a new page appears, so it does not snap in. */
export function revealPage() {
  if (reduced()) return;
  page()?.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
}

function ease(target: Target, duration: number, curve: (t: number) => number) {
  const from = window.scrollY;
  let start = 0;
  let frame = 0;
  const stop = () => {
    window.cancelAnimationFrame(frame);
    for (const name of ["wheel", "touchstart", "keydown", "pointerdown"]) window.removeEventListener(name, stop);
    cancel = null;
  };
  const step = (now: number) => {
    start ||= now;
    const t = Math.min(1, (now - start) / duration);
    /* read the target every frame: images above it may still be loading */
    window.scrollTo(0, from + (top(target) - from) * curve(t));
    if (t < 1) frame = window.requestAnimationFrame(step);
    else stop();
  };
  for (const name of ["wheel", "touchstart", "keydown", "pointerdown"]) window.addEventListener(name, stop, { passive: true });
  cancel = stop;
  frame = window.requestAnimationFrame(step);
}

/**
 * Near targets glide. Far ones would have to race past thousands of pixels, so the page dips out,
 * moves, and settles the last stretch into place.
 */
export function glideTo(target: Target) {
  cancel?.();
  const distance = top(target) - window.scrollY;
  const main = page();
  moveFocus(target);
  if (Math.abs(distance) < 2) return;
  if (reduced()) return jumpTo(target);

  const screens = Math.abs(distance) / window.innerHeight;
  if (screens <= 1.75 || !main?.animate) {
    ease(target, Math.min(900, 420 + screens * 260), easeInOut);
    return;
  }

  const out = main.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130, easing: "ease-in", fill: "forwards" });
  cancel = () => {
    out.cancel();
    cancel = null;
  };
  out.onfinish = () => {
    window.scrollTo(0, top(target) - Math.sign(distance) * 90);
    out.cancel();
    main.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: "ease-out" });
    ease(target, 480, easeOut);
  };
}
