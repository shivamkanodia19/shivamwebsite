import { useEffect, useRef } from "react";
import { useInViewLoop } from "@/components/board/useInViewLoop";

const CELL = 10; // px, CSS
const REACH = 70; // px around the cursor that can light up
const BAND = 0.17; // share of each contour interval that gets ruled
const DECAY = 0.93; // life multiplier per frame
const INK = "20, 19, 15"; // --ink
const ZIP = "107, 79, 160"; // --zipline
const LAV = "150, 126, 201"; // lighter Zipline lavender

type Lit = { life: number; tone: 0 | 1 };

/** Small integer hash in [0, 1): fixed per-cell jitter so band edges look hand-ruled, not computed. */
function hash(x: number, y: number) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Text sits on the left and along the bottom-left, so the grid is quieter there and full strength top-right. */
function weight(x: number, y: number, w: number, h: number) {
  const nx = x / w;
  const ny = y / h;
  const sx = Math.min(1, Math.max(0, (nx - 0.25) / 0.45));
  const fromRight = sx * sx * (3 - 2 * sx);
  const lowerLeft = ny > 0.45 && nx < 0.62 ? 0.55 : 1;
  // On phones the copy runs the full width, so the whole grid steps back.
  const narrow = w < 600 ? 0.7 : 1;
  return (0.3 + 0.7 * fromRight) * lowerLeft * narrow;
}

/**
 * Hairline grid behind the hero copy: 10px cells drawn only where a slow sine field
 * forms contour-like bands, plus cells near the cursor that fill with Zipline purple
 * and fade. Pauses offscreen / in a hidden tab; one static frame on touch or reduced motion.
 * Decorative: aria-hidden, pointer-events none, sits under the tile's text.
 */
export function HeroGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { active, reduced } = useInViewLoop(canvasRef, { amount: 0.35 });
  const lit = useRef(new Map<number, Lit>());
  const size = useRef({ w: 0, h: 0, dpr: 1, cols: 0, rows: 0 });
  const time = useRef(0);
  const drawRef = useRef<() => void>(() => {});

  // Size the backing store to the tile (DPR-aware) and redraw on resize.
  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const fit = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      size.current = { w, h, dpr, cols: Math.ceil(w / CELL), rows: Math.ceil(h / CELL) };
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      drawRef.current();
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(fit);
    ro.observe(host);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const draw = () => {
      const { w, h, dpr, cols, rows } = size.current;
      if (!w || !h) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Cursor cells first, so the hairlines read on top of the fill.
      for (const [key, cell] of lit.current) {
        const cx = (key % cols) * CELL;
        const cy = Math.floor(key / cols) * CELL;
        const alpha = cell.life * (cell.tone ? 0.3 : 0.2);
        ctx.fillStyle = `rgba(${cell.tone ? LAV : ZIP}, ${alpha.toFixed(3)})`;
        ctx.fillRect(cx, cy, CELL, CELL);
      }

      // Contour bands: cells whose field value sits near a level line get an ink hairline.
      // Three alpha buckets (one stroke each) carry the fade toward the text.
      const t = time.current;
      const buckets: Path2D[] = [new Path2D(), new Path2D(), new Path2D()];
      const line = dpr >= 2 ? 0.5 : 1;
      const off = line / 2;
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const x = c * CELL;
          const y = r * CELL;
          const f =
            Math.sin(c * 0.07 + t * 0.6) +
            Math.sin(r * 0.09 - t * 0.45) +
            0.8 * Math.sin((c - r) * 0.045 + t * 0.3) +
            (hash(c, r) - 0.5) * 0.35;
          const band = Math.abs(((f * 1.4) % 2 + 2) % 2 - 1); // 0 on a level line, 1 between lines
          if (band > BAND) continue;
          const wgt = weight(x, y, w, h) * (1 - (0.6 * band) / BAND);
          const b = wgt > 0.66 ? 2 : wgt > 0.33 ? 1 : 0;
          buckets[b].rect(x + off, y + off, CELL, CELL); // neighbors share edges: one ruled grid, not tiles
        }
      }
      ctx.lineWidth = line;
      const alphas = [0.025, 0.04, 0.06]; // ink stays at or under 6%
      buckets.forEach((path, i) => {
        ctx.strokeStyle = `rgba(${INK}, ${alphas[i]})`;
        ctx.stroke(path);
      });
    };
    drawRef.current = draw;
    draw();
  }, []);

  // Cursor: light cells near the pointer; faster movement lights more of them.
  useEffect(() => {
    const host = canvasRef.current?.parentElement;
    if (!host || reduced) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let last: { x: number; y: number } | null = null;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const rect = host.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const speed = last ? Math.hypot(x - last.x, y - last.y) : 0;
      last = { x, y };
      const { cols, rows } = size.current;
      if (!cols) return;
      const count = Math.min(16, 1 + Math.floor(speed / 5));
      for (let i = 0; i < count; i += 1) {
        // Biased toward the cursor: squared radius keeps most cells close in.
        const radius = i === 0 ? 0 : REACH * Math.random() ** 1.6;
        const angle = Math.random() * Math.PI * 2;
        const c = Math.floor((x + Math.cos(angle) * radius) / CELL);
        const r = Math.floor((y + Math.sin(angle) * radius) / CELL);
        if (c < 0 || r < 0 || c >= cols || r >= rows) continue;
        const key = r * cols + c;
        const prev = lit.current.get(key);
        lit.current.set(key, { life: Math.min(1, (prev?.life ?? 0) + 0.7), tone: prev?.tone ?? (Math.random() < 0.4 ? 1 : 0) });
      }
    };
    const onLeave = () => {
      last = null;
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [reduced]);

  // Animation loop: only while on screen, tab visible, motion allowed and a fine pointer exists.
  useEffect(() => {
    if (!active) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0;
    let prev = performance.now();
    let lastDraw = 0;
    const tick = (now: number) => {
      const dt = Math.min(64, now - prev);
      prev = now;
      time.current += dt / 1000 * 0.18; // slow drift
      for (const [key, cell] of lit.current) {
        cell.life *= DECAY;
        if (cell.life < 0.02) lit.current.delete(key);
      }
      // The drift is slow enough that ~10 redraws a second look smooth; go full rate only while cursor cells are fading.
      if (lit.current.size > 0 || now - lastDraw > 100) {
        lastDraw = now;
        drawRef.current();
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [active]);

  return <canvas ref={canvasRef} className="hero-grid" aria-hidden="true" />;
}
