import { useEffect, useRef, useState } from "react";
import { captureAnalyticsEvent } from "@/analytics/client";
import { contactLinks } from "@/data/contact";

/** Copies the address, then says so for a moment. */
export function CopyEmail({ className }: { className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    captureAnalyticsEvent("contact_clicked", { channel: "email" });
    try {
      await navigator.clipboard.writeText(contactLinks.email);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 1800);
  }

  const message = state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy" : "";

  return (
    <>
    <button type="button" className={`copy-email ${className ?? ""}`} data-state={state} aria-label="Copy email address" onClick={copy}>
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <g className="copy-icon"><rect x="5.5" y="5.5" width="8" height="8" rx="1.8" /><path d="M10.5 3.2A1.7 1.7 0 0 0 9 2.5H4.2a1.7 1.7 0 0 0-1.7 1.7V9c0 .6.3 1.2.7 1.5" /></g>
        <path className="copy-check" d="M3 8.6 6.4 12 13 4.6" pathLength={1} />
      </svg>
      <span>{message || "Copy"}</span>
    </button>
    <span className="sr-only" role="status">{message}</span>
    </>
  );
}
