import { useId, useMemo, useState, type ReactNode } from "react";
import { sentence } from "./sentence";
import { motion, useReducedMotion } from "framer-motion";
import "./board.css";

/* ------------------------------------------------------------------ */
/* Config types                                                         */
/* ------------------------------------------------------------------ */

export type MapNodeVariant = "default" | "spine" | "accent" | "hot" | "dashed" | "ok" | "escalate" | "muted";
export type MapEdgeVariant = "solid" | "dashed" | "escalate" | "hot" | "muted";

export type MapNode = {
  id: string;
  label: string;
  /** small mono sub-label (12px) */
  sub?: string;
  /** 0-based grid column and row */
  col: number;
  row: number;
  colSpan?: number;
  rowSpan?: number;
  /** subsystem id(s) this node belongs to (for filter chips / dimming) */
  group?: string | string[];
  variant?: MapNodeVariant;
  /** small tag drawn above the node's top-right corner, e.g. "before", "illustrative" */
  tag?: string;
};

export type MapEdge = {
  from: string;
  to: string;
  label?: string;
  /** subsystem id; colors the edge with that group's color */
  group?: string;
  variant?: MapEdgeVariant;
};

export type MapGroup = {
  id: string;
  /** chip label, e.g. "02 Pricing" */
  label: string;
  /** any CSS color, usually a token: "var(--gold-text)" */
  color: string;
  /** one-line result shown under the map when this group is active */
  caption?: ReactNode;
};

export type MapStep = {
  id: string;
  /** stepper pill label, e.g. "Gate" */
  label: string;
  /** node ids lit in this step */
  nodes: string[];
  /** edges lit in this step as [from, to]; default: edges whose both ends are lit */
  edges?: [string, string][];
  caption: ReactNode;
};

export type SystemMapConfig = {
  /** short accessible title for the SVG */
  title: string;
  /** one-sentence text alternative (rendered as <desc>) */
  desc: string;
  /** optional column headers, e.g. ["INPUTS", "VALIDATE", "MODEL", "DECIDE", "OUTPUT"] */
  columns?: string[];
  nodes: MapNode[];
  edges: MapEdge[];
  groups?: MapGroup[];
  steps?: MapStep[];
  /** default caption when nothing is active */
  caption?: ReactNode;
  /** viewBox units per column (default 220) and per row (default 96) */
  colWidth?: number;
  rowHeight?: number;
};

type SystemMapProps = {
  config: SystemMapConfig;
  /** render group filter chips above the map (needs config.groups) */
  filters?: boolean;
  /** render a step-through control (needs config.steps) */
  stepper?: boolean;
  /** controlled active step id (null = none). Omit for internal state. */
  step?: string | null;
  onStepChange?: (step: string | null) => void;
  /** controlled active group id */
  group?: string | null;
  onGroupChange?: (group: string | null) => void;
  /** "light" (default) for white/paper tiles, "dark" for dark tiles */
  theme?: "light" | "dark";
  className?: string;
};

/* ------------------------------------------------------------------ */
/* Geometry helpers                                                     */
/* ------------------------------------------------------------------ */

const HEADER = 44;
const PILL_H = 18;
const PILL_CHAR = 7.3;
const PAD_X = 12;
const PAD_Y = 10;

function groupsOf(node: MapNode): string[] {
  if (!node.group) return [];
  return Array.isArray(node.group) ? node.group : [node.group];
}

function wrap(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = `${kept[maxLines - 1].replace(/\s+\S*$/, "")}…`;
    return kept;
  }
  return lines;
}

type Box = { x: number; y: number; w: number; h: number };

function edgePath(a: Box, b: Box): string {
  const sameColumn = Math.abs(a.x - b.x) < 1 || (b.x < a.x + a.w && b.x + b.w > a.x);
  if (sameColumn) {
    const down = b.y > a.y;
    const x1 = a.x + a.w / 2;
    const x2 = b.x + b.w / 2;
    const y1 = down ? a.y + a.h : a.y;
    const y2 = down ? b.y : b.y + b.h;
    const dy = (y2 - y1) / 2;
    return `M ${x1} ${y1} C ${x1} ${y1 + dy}, ${x2} ${y2 - dy}, ${x2} ${y2}`;
  }
  const forward = b.x > a.x;
  const x1 = forward ? a.x + a.w : a.x;
  const x2 = forward ? b.x : b.x + b.w;
  const y1 = a.y + a.h / 2;
  const y2 = b.y + b.h / 2;
  const dx = (x2 - x1) / 2;
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

/** Path endpoints; the curves are symmetric cubics, so their t=0.5 point is the endpoints' midpoint. */
function edgeMidpoint(a: Box, b: Box): { x: number; y: number } {
  const sameColumn = Math.abs(a.x - b.x) < 1 || (b.x < a.x + a.w && b.x + b.w > a.x);
  if (sameColumn) {
    const down = b.y > a.y;
    return { x: (a.x + a.w / 2 + b.x + b.w / 2) / 2, y: ((down ? a.y + a.h : a.y) + (down ? b.y : b.y + b.h)) / 2 };
  }
  const forward = b.x > a.x;
  return { x: ((forward ? a.x + a.w : a.x) + (forward ? b.x : b.x + b.w)) / 2, y: (a.y + a.h / 2 + b.y + b.h / 2) / 2 };
}

function overlaps(r: Box, boxes: Box[]): boolean {
  return boxes.some((o) => r.x < o.x + o.w && r.x + r.w > o.x && r.y < o.y + o.h && r.y + r.h > o.y);
}

/**
 * Edge label pill: centered on the edge's midpoint. If that would sit on a box
 * (same-row neighbours with a narrow gutter), slide it to the nearest row gutter.
 */
function labelPill(a: Box, b: Box, label: string, boxes: Box[], header: number, rowH: number, rows: number): Box {
  const mid = edgeMidpoint(a, b);
  const w = Math.ceil(label.length * PILL_CHAR + 16);
  const at = (cy: number): Box => ({ x: mid.x - w / 2, y: cy - PILL_H / 2, w, h: PILL_H });
  const gutters = Array.from({ length: rows + 1 }, (_, r) => header + r * rowH).sort((p, q) => Math.abs(p - mid.y) - Math.abs(q - mid.y));
  for (const cy of [mid.y, ...gutters]) {
    const r = at(cy);
    if (!overlaps(r, boxes)) return r;
  }
  return at(mid.y);
}

const edgeColor: Record<MapEdgeVariant, string> = {
  solid: "var(--sm-edge)",
  dashed: "var(--sm-edge-faint)",
  escalate: "var(--bad)",
  hot: "var(--accent-hot)",
  muted: "var(--sm-edge-faint)",
};

/* ------------------------------------------------------------------ */
/* Component                                                            */
/* ------------------------------------------------------------------ */

/**
 * Configurable node/edge system diagram.
 * - Desktop (>720px): SVG with role="img", <title>, <desc>; edges draw in once.
 * - Mobile (<=720px): the same config renders as a vertical column-by-column list (never scrolls sideways).
 * - Filter chips (groups) and a stepper (steps) are HTML buttons, so everything is keyboard-operable.
 * - The caption under the map is aria-live.
 */
export function SystemMap({ config, filters, stepper, step, onStepChange, group, onGroupChange, theme = "light", className }: SystemMapProps) {
  const uid = useId().replace(/:/g, "");
  const reduced = useReducedMotion() ?? false;
  const [innerStep, setInnerStep] = useState<string | null>(null);
  const [innerGroup, setInnerGroup] = useState<string | null>(null);
  const [hoverGroup, setHoverGroup] = useState<string | null>(null);

  const activeStepId = step !== undefined ? step : innerStep;
  const activeGroupId = group !== undefined ? group : innerGroup;
  const setStep = (value: string | null) => (onStepChange ? onStepChange(value) : setInnerStep(value));
  const setGroup = (value: string | null) => (onGroupChange ? onGroupChange(value) : setInnerGroup(value));

  const colW = config.colWidth ?? 220;
  const rowH = config.rowHeight ?? 96;
  const header = config.columns?.length ? HEADER : 0;
  const cols = Math.max(...config.nodes.map((n) => n.col + (n.colSpan ?? 1)), config.columns?.length ?? 0);
  const rows = Math.max(...config.nodes.map((n) => n.row + (n.rowSpan ?? 1)));
  const width = cols * colW;
  const height = header + rows * rowH;

  const groupColor = useMemo(() => new Map((config.groups ?? []).map((g) => [g.id, g.color])), [config.groups]);

  const boxes = useMemo(() => {
    const map = new Map<string, Box>();
    for (const node of config.nodes) {
      map.set(node.id, {
        x: node.col * colW + PAD_X,
        y: header + node.row * rowH + PAD_Y,
        w: (node.colSpan ?? 1) * colW - PAD_X * 2,
        h: (node.rowSpan ?? 1) * rowH - PAD_Y * 2,
      });
    }
    return map;
  }, [config.nodes, colW, rowH, header]);

  const step0 = config.steps?.find((s) => s.id === activeStepId) ?? null;
  const focusGroup = hoverGroup ?? activeGroupId;

  const nodeLit = (node: MapNode) => {
    if (step0) return step0.nodes.includes(node.id);
    if (focusGroup) return groupsOf(node).includes(focusGroup);
    return true;
  };
  const edgeLit = (edge: MapEdge) => {
    if (step0) {
      if (step0.edges) return step0.edges.some(([f, t]) => f === edge.from && t === edge.to);
      return step0.nodes.includes(edge.from) && step0.nodes.includes(edge.to);
    }
    if (focusGroup) {
      if (edge.group) return edge.group === focusGroup;
      const a = config.nodes.find((n) => n.id === edge.from);
      const b = config.nodes.find((n) => n.id === edge.to);
      return !!a && !!b && groupsOf(a).includes(focusGroup) && groupsOf(b).includes(focusGroup);
    }
    return true;
  };
  const anyActive = !!step0 || !!focusGroup;

  const caption = step0?.caption ?? (focusGroup ? config.groups?.find((g) => g.id === focusGroup)?.caption : null) ?? config.caption;

  const colorFor = (edge: MapEdge) => (edge.group && groupColor.get(edge.group)) || edgeColor[edge.variant ?? "solid"];
  const markerColors = Array.from(new Set(config.edges.map(colorFor)));
  const markerId = (color: string) => `${uid}-m${markerColors.indexOf(color)}`;

  const nodeStroke = (node: MapNode) => {
    const g = groupsOf(node)[0];
    if (node.variant === "escalate") return "var(--bad)";
    if (node.variant === "ok") return "var(--ok)";
    if (node.variant === "accent" || node.variant === "hot") return "var(--accent-hot)";
    if (node.variant === "spine") return "var(--sm-ink)";
    if (g && groupColor.get(g)) return groupColor.get(g)!;
    return "var(--sm-line)";
  };

  const outgoing = (id: string) =>
    config.edges.filter((e) => e.from === id).map((e) => config.nodes.find((n) => n.id === e.to)?.label).filter(Boolean) as string[];

  const columnsOrder = Array.from({ length: cols }, (_, c) => c);

  return (
    <div className={["sysmap", `sysmap-${theme}`, className].filter(Boolean).join(" ")}>
      {filters && config.groups?.length ? (
        <div className="sysmap-chips" role="group" aria-label="Filter the map by subsystem">
          <button type="button" aria-pressed={!activeGroupId} onClick={() => setGroup(null)}>All</button>
          {config.groups.map((g) => (
            <button key={g.id} type="button" aria-pressed={activeGroupId === g.id} onClick={() => setGroup(activeGroupId === g.id ? null : g.id)}>
              <i style={{ background: g.color }} aria-hidden="true" />
              {g.label}
            </button>
          ))}
        </div>
      ) : null}

      {stepper && config.steps?.length ? (
        <div className="sysmap-chips sysmap-steps" role="group" aria-label="Step through the system">
          {config.steps.map((s, index) => (
            <button key={s.id} type="button" aria-pressed={activeStepId === s.id} onClick={() => setStep(activeStepId === s.id ? null : s.id)}>
              <span className="sysmap-step-num">{index + 1}</span>
              {s.label}
            </button>
          ))}
        </div>
      ) : null}

      {/* Desktop SVG */}
      <svg className="sysmap-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby={`${uid}-t ${uid}-d`}>
        <title id={`${uid}-t`}>{config.title}</title>
        <desc id={`${uid}-d`}>{config.desc}</desc>
        <defs>
          {markerColors.map((color) => (
            <marker key={color} id={markerId(color)} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" style={{ fill: color }} />
            </marker>
          ))}
        </defs>

        {config.columns?.map((label, c) => (
          <text key={label + c} className="sysmap-colhead" x={c * colW + PAD_X} y={20} >
            {sentence(label)}
          </text>
        ))}

        <g>
          {config.edges.map((edge, index) => {
            const a = boxes.get(edge.from);
            const b = boxes.get(edge.to);
            if (!a || !b) return null;
            const d = edgePath(a, b);
            const lit = edgeLit(edge);
            const color = colorFor(edge);
            const fromCol = config.nodes.find((n) => n.id === edge.from)?.col ?? 0;
            const dashed = edge.variant === "dashed" || edge.variant === "escalate";
            return (
              <g key={`${edge.from}-${edge.to}-${index}`} className="sysmap-edge" style={{ opacity: lit ? 1 : 0.18 }}>
                <motion.path
                  d={d}
                  fill="none"
                  style={{ stroke: color }}
                  strokeWidth={edge.variant === "hot" ? 2.5 : 1.75}
                  strokeDasharray={dashed ? "6 5" : undefined}
                  markerEnd={`url(#${markerId(color)})`}
                  initial={reduced ? false : dashed ? { opacity: 0 } : { pathLength: 0 }}
                  whileInView={dashed ? { opacity: 1 } : { pathLength: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.6, delay: 0.1 + fromCol * 0.12, ease: "easeOut" }}
                />
                {anyActive && lit && !reduced ? <path d={d} className="sysmap-flow" style={{ stroke: color }} /> : null}
              </g>
            );
          })}
        </g>

        <g>
          {config.nodes.map((node) => {
            const box = boxes.get(node.id)!;
            const lit = nodeLit(node);
            const labelSize = 14;
            const labelLines = wrap(node.label, Math.max(8, Math.floor((box.w - 20) / 7.9)), 2);
            const subLines = node.sub ? wrap(node.sub, Math.max(8, Math.floor((box.w - 20) / 7.3)), 2) : [];
            const blockH = labelLines.length * 17 + (subLines.length ? 4 + subLines.length * 15 : 0);
            const top = box.y + (box.h - blockH) / 2 + 13;
            const subTop = top + labelLines.length * 17 + 4;
            const g0 = groupsOf(node)[0];
            return (
              <g
                key={node.id}
                className={`sysmap-node sysmap-node-${node.variant ?? "default"}`}
                style={{ opacity: lit ? 1 : 0.2 }}
                onMouseEnter={() => g0 && setHoverGroup(g0)}
                onMouseLeave={() => setHoverGroup(null)}
              >
                <rect
                  x={box.x}
                  y={box.y}
                  width={box.w}
                  height={box.h}
                  rx={10}
                  style={{ stroke: nodeStroke(node) }}
                  strokeWidth={node.variant === "spine" ? 2.5 : 1.5}
                  strokeDasharray={node.variant === "dashed" ? "5 4" : undefined}
                />
                {labelLines.map((line, i) => (
                  <text key={`l-${i}`} className="sysmap-label" x={box.x + 12} y={top + i * 17} fontSize={labelSize}>
                    {line}
                  </text>
                ))}
                {subLines.map((line, i) => (
                  <text key={`s-${i}`} className="sysmap-sub" x={box.x + 12} y={subTop + i * 15}>
                    {line}
                  </text>
                ))}
                {node.tag ? (
                  <text className="sysmap-tag" x={box.x + box.w - 8} y={box.y - 4} textAnchor="end">
                    {node.tag}
                  </text>
                ) : null}
              </g>
            );
          })}
        </g>
        <g aria-hidden="true">
          {config.edges.map((edge, index) => {
            const a = boxes.get(edge.from);
            const b = boxes.get(edge.to);
            if (!a || !b || !edge.label) return null;
            const pill = labelPill(a, b, edge.label, Array.from(boxes.values()), header, rowH, rows);
            return (
              <g key={`lbl-${index}`} className="sysmap-edge-label-wrap" style={{ opacity: edgeLit(edge) ? 1 : 0.18 }}>
                <rect className="sysmap-edge-pill" x={pill.x} y={pill.y} width={pill.w} height={PILL_H} rx={PILL_H / 2} />
                <text className="sysmap-edge-label" x={pill.x + pill.w / 2} y={pill.y + PILL_H / 2} textAnchor="middle" dominantBaseline="central">
                  {edge.label}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Mobile vertical list (same config) */}
      <ol className="sysmap-list" aria-label={config.title}>
        {columnsOrder.map((c) => {
          const nodes = config.nodes.filter((n) => n.col === c).sort((a, b) => a.row - b.row);
          if (!nodes.length) return null;
          return (
            <li key={c} className="sysmap-list-col">
              {config.columns?.[c] ? <p className="kicker">{sentence(config.columns[c])}</p> : null}
              <ul>
                {nodes.map((node) => {
                  const next = outgoing(node.id);
                  return (
                    <li
                      key={node.id}
                      className={`sysmap-card sysmap-node-${node.variant ?? "default"}`}
                      style={{ opacity: nodeLit(node) ? 1 : 0.35, borderLeftColor: nodeStroke(node) }}
                    >
                      <strong>{node.label}</strong>
                      {node.tag ? <span className="sysmap-card-tag">{node.tag}</span> : null}
                      {node.sub ? <span className="sysmap-card-sub">{node.sub}</span> : null}
                      {next.length ? <span className="sysmap-card-next">to {next.join(", ")}</span> : null}
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ol>

      {caption ? (
        <p className="sysmap-caption" aria-live="polite">
          {caption}
        </p>
      ) : null}
    </div>
  );
}
