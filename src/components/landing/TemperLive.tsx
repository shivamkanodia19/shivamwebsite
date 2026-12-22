import { useEffect, useRef, useState } from "react";
import { TrackedLink } from "@/analytics/TrackedLink";
import { tileProps } from "@/components/board/tileProps";

const DASHBOARD = "https://www.felt.bet/claude";
/** Made for the frame: no menu, trades at the top, links open in a new tab. */
const EMBED = "https://www.felt.bet/embed/claude";

/**
 * The real dashboard, embedded. felt.bet only allows itself and shivamkanodia.com to frame it, so on
 * localhost and preview hosts this area stays empty. The frame ignores the pointer until the visitor
 * asks for it, so scrolling the page never gets stuck inside it.
 */
export function TemperLive() {
  const [using, setUsing] = useState(false);
  const done = useRef<HTMLButtonElement>(null);
  const cover = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);

  // The button that was pressed goes away, so hand keyboard focus to its counterpart.
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (using ? done : cover).current?.focus({ preventScroll: true });
  }, [using]);

  function toggle(next: boolean) {
    moveFocus.current = true;
    setUsing(next);
  }
  return (
    <div {...tileProps({ span: { lg: 12, md: 6 }, className: "temper-tile" })}>
      <div className="temper-head">
        <div>
          <p className="kicker temper-kicker"><i className="kicker-dot" aria-hidden="true" />Live · paper trading only</p>
          <h3 className="beyond-title">Temper</h3>
          <p className="temper-copy">
            My trading lab. Claude looks for trades every market hour and logs each one, winners and losers. No real money.
          </p>
        </div>
        <TrackedLink
          href={DASHBOARD}
          target="_blank"
          rel="noopener noreferrer"
          className="button button-ghost-dark"
          tracking={{ eventName: "element_clicked", properties: { element_id: "temper-dashboard", label: "Temper dashboard", section_id: "projects", destination_type: "external" } }}
        >
          Open the dashboard <span className="arr arr-ne" aria-hidden="true">↗</span>
        </TrackedLink>
      </div>
      <div className="temper-frame" data-using={using || undefined} onMouseLeave={() => setUsing(false)}>
        <div className="temper-bar">
          <span>felt.bet/claude</span>
          {using ? <button ref={done} type="button" onClick={() => toggle(false)}>Done</button> : null}
        </div>
        <div className="temper-view">
          <iframe
            src={EMBED}
            title="Temper: Claude's paper trades, live"
            loading="lazy"
            tabIndex={using ? 0 : -1}
            sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          />
          {using ? null : (
            <button ref={cover} type="button" className="temper-cover" onClick={() => toggle(true)}>
              <span>Click to explore</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
