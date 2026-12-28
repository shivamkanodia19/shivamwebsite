import { useRef, type ReactNode } from "react";
import { between, prefersReducedMotion, useScrollFrame } from "@/components/scrollFrame";
import "./scroll-life.css";

const NAV_SIZE = 15;
const NAV_TRACKING = -0.01;
const TITLE_TRACKING = -0.04;

/**
 * The name on the home page. It shrinks as it scrolls up and lands exactly on the wordmark in the
 * navigation, which takes over from there. With reduced motion the wordmark simply appears.
 */
export function DockingName({ children }: { children: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useScrollFrame(() => {
    const title = ref.current;
    const wordmark = document.querySelector<HTMLElement>(".wordmark");
    if (!title || !wordmark) return;
    // Layout position, which the transform below does not affect.
    let top = title.offsetHeight / 2;
    for (let el: HTMLElement | null = title; el; el = el.offsetParent as HTMLElement | null) top += el.offsetTop;
    const nav = wordmark.getBoundingClientRect();
    const travel = Math.max(1, top - (nav.top + nav.height / 2));
    const progress = between(window.scrollY, 0, travel);
    const docked = progress >= 1;
    document.documentElement.dataset.name = docked ? "docked" : "hero";
    if (prefersReducedMotion() || docked || progress === 0) {
      title.style.transform = "";
      title.style.letterSpacing = "";
    } else {
      const size = Number.parseFloat(getComputedStyle(title).fontSize);
      title.style.transform = `scale(${1 + (NAV_SIZE / size - 1) * progress})`;
      title.style.letterSpacing = `${TITLE_TRACKING + (NAV_TRACKING - TITLE_TRACKING) * progress}em`;
    }
  });

  return <h1 ref={ref} id="hero-title" className="hero-title">{children}</h1>;
}

/** While the page moves, the row at reading height lights up in its own color. It fades once scrolling stops. */
export function ReadingRows({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const last = useRef<number | null>(null);

  useScrollFrame(() => {
    const y = window.scrollY;
    const moved = last.current !== null && Math.abs(y - last.current) > 1;
    last.current = y;
    if (!moved || !ref.current) return;
    const line = window.innerHeight * 0.48;
    ref.current.querySelectorAll<HTMLElement>(".glow").forEach((row) => {
      const box = row.getBoundingClientRect();
      row.toggleAttribute("data-reading", box.top <= line && box.bottom > line);
    });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      ref.current?.querySelectorAll("[data-reading]").forEach((row) => row.removeAttribute("data-reading"));
    }, 700);
  });

  return <div ref={ref} className="reading-rows">{children}</div>;
}

/** A photo that starts cropped in and opens to its full frame as it scrolls to the middle of the screen. */
export function OpeningPhoto({ src, alt, width, height, className = "" }: { src: string; alt: string; width: number; height: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollFrame(() => {
    const frame = ref.current;
    if (!frame) return;
    const box = frame.getBoundingClientRect();
    const view = window.innerHeight;
    const open = prefersReducedMotion() ? 1 : between(box.top + box.height / 2, view * 1.1, view * 0.62);
    frame.style.setProperty("--shut", String(1 - open));
  });
  return (
    <div ref={ref} className={`opening-photo ${className}`}>
      <img src={src} alt={alt} width={width} height={height} loading="lazy" />
    </div>
  );
}

/** Spreads the dark contact band from the page column out to the screen edges as the page ends. */
export function WideningBand({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollFrame(() => {
    const band = ref.current;
    if (!band) return;
    const box = band.getBoundingClientRect();
    const end = document.documentElement.scrollHeight - window.innerHeight;
    const start = Math.max(0, box.top + window.scrollY - window.innerHeight + box.height * 0.5);
    const spread = prefersReducedMotion() ? 0 : between(window.scrollY, Math.min(start, end - 1), end);
    band.style.setProperty("--spread", `${-box.left * spread}px`);
    band.style.setProperty("--round", String(1 - spread));
  });
  return <div ref={ref} className={`${className} widening-band`}>{children}</div>;
}
