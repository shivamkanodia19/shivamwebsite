import type { CSSProperties } from "react";

export type TileTone = "white" | "paper" | "dark" | "accent" | "tint" | "deep";

export type TileSpan =
  | number
  | {
      /** columns of 12 on desktop (>1100px) */
      lg: number;
      /** columns of 6 on tablet (721 to 1100px). Default: 6 if lg > 6, else 3. */
      md?: number;
    };

export type TileOptions = {
  span?: TileSpan;
  /** rows to span on desktop only */
  rows?: number;
  tone?: TileTone;
  /** lift on hover (use for links) */
  lift?: boolean;
  /** remove inner padding (for full-bleed images or custom layouts) */
  flush?: boolean;
  className?: string;
  style?: CSSProperties;
};

/**
 * Returns className + style for a tile, so a link component (CaseLink, TrackedLink)
 * can BE the tile:  <CaseLink {...tileProps({ span: 4, lift: true })} ... />
 */
export function tileProps({ span = 12, rows, tone = "white", lift, flush, className, style }: TileOptions = {}) {
  const lg = typeof span === "number" ? span : span.lg;
  const md = typeof span === "number" ? (lg > 6 ? 6 : 3) : span.md ?? (lg > 6 ? 6 : 3);
  const vars: Record<string, string | number> = { "--span-lg": lg, "--span-md": md };
  if (rows) vars["--rows-lg"] = rows;
  return {
    className: ["tile", `tile-${tone}`, lift ? "tile-lift" : "", flush ? "tile-flush" : "", className ?? ""].filter(Boolean).join(" "),
    style: { ...(vars as CSSProperties), ...style },
  };
}

