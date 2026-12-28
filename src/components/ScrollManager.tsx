import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { glideTo, jumpTo, revealPage } from "./scroll";

/**
 * One owner for page scrolling. Links within a page glide; links to another page land in place,
 * with no visible scroll; Back and Forward return to where the visitor was.
 */
export function ScrollManager() {
  const location = useLocation();
  const navigate = useNavigate();
  const type = useNavigationType();
  const previousPath = useRef<string | null>(null);
  const key = useRef(location.key);
  const saved = useRef(new Map<string, number>());

  useEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
    const save = () => saved.current.set(key.current, window.scrollY);
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, []);

  /* Plain "#section" anchors go through the router too, so they get the same glide. */
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]:not(.skip-link)');
      if (!link || !document.getElementById(link.hash.slice(1))) return;
      event.preventDefault();
      navigate({ hash: link.hash });
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [navigate]);

  useLayoutEffect(() => {
    const samePage = previousPath.current === location.pathname;
    const firstLoad = previousPath.current === null;
    previousPath.current = location.pathname;
    key.current = location.key;
    const target = location.hash ? document.getElementById(location.hash.slice(1)) : null;

    if (type === "POP" && !firstLoad) {
      jumpTo(saved.current.get(location.key) ?? target ?? 0);
      if (!samePage) revealPage();
    } else if (samePage) {
      if (target) glideTo(target);
      else if (!location.hash) glideTo(0);
    } else {
      jumpTo(target ?? 0);
      if (!firstLoad) revealPage();
    }
  }, [location, type]);

  return null;
}
