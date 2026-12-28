import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { captureAnalyticsEvent, pageIdFor } from "./client";

const TICK = 1_000;
/** Nobody has scrolled, typed, tapped or moved the mouse for this long: stop counting. */
const IDLE_AFTER = 45_000;
/** Shorter than this is scrolling past, not reading. */
const MIN_SECTION = 2_000;

const activity = ["scroll", "pointermove", "pointerdown", "keydown", "touchstart"] as const;

/** The section at reading height, if there is one. */
function sectionInView() {
  const line = window.innerHeight * 0.5;
  for (const section of document.querySelectorAll<HTMLElement>("main section[id]")) {
    const box = section.getBoundingClientRect();
    if (box.top <= line && box.bottom > line) return section.id;
  }
  return null;
}

function scrollPercent() {
  const total = document.documentElement.scrollHeight;
  if (!total) return 0;
  return Math.min(100, Math.max(0, Math.round(((window.scrollY + window.innerHeight) / total) * 100)));
}

/**
 * How long each page and each section is actually read, how far down the visitor got, and whether they
 * used a demo. Time counts only while the tab is visible and the visitor is active. Totals are sent when
 * the visitor leaves the page or hides the tab, so a short visit still counts.
 */
export function useTimeSpent() {
  const { pathname } = useLocation();

  useEffect(() => {
    const page = pageIdFor(pathname);
    if (!page) return;

    let pageTime = 0;
    let deepest = 0;
    let lastActive = Date.now();
    let demoUsed = false;
    const sections = new Map<string, number>();

    const flush = () => {
      if (pageTime > 0) {
        captureAnalyticsEvent("page_time", { page_id: page, active_milliseconds: pageTime, scroll_percent: deepest }, { leaving: true });
      }
      for (const [id, time] of sections) {
        if (time >= MIN_SECTION) captureAnalyticsEvent("section_time", { page_id: page, section_id: id, active_milliseconds: time }, { leaving: true });
      }
      pageTime = 0;
      sections.clear();
    };

    const tick = window.setInterval(() => {
      if (document.visibilityState !== "visible" || Date.now() - lastActive > IDLE_AFTER) return;
      pageTime += TICK;
      deepest = Math.max(deepest, scrollPercent());
      const section = sectionInView();
      if (section) sections.set(section, (sections.get(section) ?? 0) + TICK);
    }, TICK);

    const onActivity = () => { lastActive = Date.now(); };
    const onHide = () => { if (document.visibilityState === "hidden") flush(); };
    const onDemo = (event: Event) => {
      if (demoUsed || !(event.target instanceof Element) || !event.target.closest(".demo-tile button, .demo-tile input, .compare-handle")) return;
      demoUsed = true;
      captureAnalyticsEvent("demo_used", { page_id: page });
    };

    for (const name of activity) window.addEventListener(name, onActivity, { passive: true });
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", flush);
    document.addEventListener("pointerdown", onDemo);
    document.addEventListener("keydown", onDemo);

    return () => {
      flush();
      window.clearInterval(tick);
      for (const name of activity) window.removeEventListener(name, onActivity);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("pointerdown", onDemo);
      document.removeEventListener("keydown", onDemo);
    };
  }, [pathname]);
}
