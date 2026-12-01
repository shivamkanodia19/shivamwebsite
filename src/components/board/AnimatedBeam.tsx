import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { animate } from "framer-motion";
import { useInViewLoop } from "./useInViewLoop";
import "./animated-beam.css";

export type BeamNode = {
  label: string;
  /** small mono line under the label, e.g. "rules, no model" */
  sub?: string;
};

type AnimatedBeamProps = {
  nodes: BeamNode[];
  /** Read by screen readers instead of the nodes, e.g. "Flow: EHR inbox, then safety gate, ..." */
  ariaLabel: string;
  /** "dark" on night / accent-deep bands, "light" on paper tiles. */
  tone?: "dark" | "light";
  /** Color of the pulse and the traveled connectors. Defaults to --accent-hot. */
  color?: string;
  /** Below this container width the nodes stack vertically. */
  stackBelow?: number;
  className?: string;
};

type Edge = { d: string; key: string };

const TRAVEL = 0.6; // seconds per connector
const GAP = 0.18; // pause when a node is reached
const HOLD = 1.6; // pause on the completed flow before the next pass

/**
 * A row of real system nodes joined by thin connectors. One small pulse walks the
 * flow in order; each node it reaches takes the accent border. Paths are measured
 * from the rendered nodes (ResizeObserver), so they stay attached at any width,
 * and the row turns into a vertical list in narrow containers.
 * Reduced motion: the completed flow, static. Offscreen: paused.
 */
export function AnimatedBeam({ nodes, ariaLabel, tone = "dark", color = "var(--accent-hot)", stackBelow = 460, className }: AnimatedBeamProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLLIElement | null)[]>([]);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const dotRef = useRef<SVGCircleElement>(null);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [stacked, setStacked] = useState(false);
  const { active, reduced } = useInViewLoop(rootRef, { amount: 0.4 });
  // number of nodes reached in the current pass (1 = only the first node)
  const [reached, setReached] = useState(nodes.length);

  const measure = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const width = root.clientWidth;
    setStacked(width < stackBelow);
    const origin = root.getBoundingClientRect();
    const rects = nodeRefs.current.slice(0, nodes.length).map((el) => {
      const r = el?.getBoundingClientRect();
      return r ? { l: r.left - origin.left, r: r.right - origin.left, t: r.top - origin.top, b: r.bottom - origin.top } : null;
    });
    const next: Edge[] = [];
    for (let i = 0; i < rects.length - 1; i += 1) {
      const a = rects[i];
      const b = rects[i + 1];
      if (!a || !b) continue;
      let d: string;
      if (b.l >= a.r - 1) {
        // side by side: right edge middle to left edge middle
        const y1 = (a.t + a.b) / 2;
        const y2 = (b.t + b.b) / 2;
        const x1 = a.r + 3;
        const x2 = b.l - 3;
        d = Math.abs(y1 - y2) < 1 ? `M${x1} ${y1} H${x2}` : `M${x1} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`;
      } else {
        // stacked: bottom to top along the left rail
        const x = Math.min(a.l, b.l) + 17;
        d = `M${x} ${a.b + 3} V${b.t - 3}`;
      }
      next.push({ d, key: `${i}` });
    }
    setBox({ w: width, h: root.clientHeight });
    setEdges(next);
  }, [nodes.length, stackBelow]);

  useLayoutEffect(() => {
    measure();
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(root);
    nodeRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [measure]);

  // remeasure once fonts settle (label widths change)
  useEffect(() => {
    if (typeof document === "undefined" || !document.fonts) return;
    let alive = true;
    document.fonts.ready.then(() => alive && measure());
    return () => {
      alive = false;
    };
  }, [measure]);

  useEffect(() => {
    if (!active || edges.length === 0) {
      setReached(nodes.length);
      if (dotRef.current) dotRef.current.style.opacity = "0";
      return;
    }
    let cancelled = false;
    const controls: { current: { stop: () => void } | null } = { current: null };
    let timer = 0;
    const wait = (s: number) => new Promise<void>((resolve) => { timer = window.setTimeout(resolve, s * 1000); });

    const run = async () => {
      while (!cancelled) {
        setReached(1);
        await wait(0.5);
        for (let i = 0; i < edges.length && !cancelled; i += 1) {
          const path = pathRefs.current[i];
          const dot = dotRef.current;
          if (!path || !dot) break;
          const length = path.getTotalLength();
          dot.style.opacity = "1";
          await new Promise<void>((resolve) => {
            controls.current = animate(0, 1, {
              duration: TRAVEL,
              ease: [0.45, 0, 0.25, 1],
              onUpdate: (v) => {
                const p = path.getPointAtLength(v * length);
                dot.setAttribute("cx", `${p.x}`);
                dot.setAttribute("cy", `${p.y}`);
              },
              onComplete: () => resolve(),
            });
          });
          if (cancelled) break;
          dot.style.opacity = "0";
          setReached(i + 2);
          await wait(GAP);
        }
        await wait(HOLD);
      }
    };
    run();
    return () => {
      cancelled = true;
      controls.current?.stop();
      window.clearTimeout(timer);
    };
  }, [active, edges, nodes.length]);

  const shown = reduced ? nodes.length : reached;

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label={ariaLabel}
      className={["beam", `beam-${tone}`, stacked ? "beam-stacked" : "", className].filter(Boolean).join(" ")}
      style={{ "--beam-color": color } as CSSProperties}
    >
      <svg className="beam-svg" width={box.w} height={box.h} viewBox={`0 0 ${box.w || 1} ${box.h || 1}`} aria-hidden="true" focusable="false">
        {edges.map((edge, i) => (
          <g key={edge.key}>
            <path d={edge.d} className="beam-line" />
            <path
              ref={(el) => { pathRefs.current[i] = el; }}
              d={edge.d}
              className={`beam-line beam-line-done ${i < shown - 1 ? "is-done" : ""}`}
            />
          </g>
        ))}
        <circle ref={dotRef} r={3} className="beam-dot" style={{ opacity: 0 }} />
      </svg>
      <ol className="beam-nodes" aria-hidden="true">
        {nodes.map((node, i) => (
          <li key={node.label} ref={(el) => { nodeRefs.current[i] = el; }} className={`beam-node ${i < shown ? "is-reached" : ""}`}>
            <span className="beam-label">{node.label}</span>
            {node.sub ? <span className="beam-sub">{node.sub}</span> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
