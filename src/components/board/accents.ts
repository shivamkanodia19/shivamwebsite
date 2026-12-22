import type { CSSProperties } from "react";

/**
 * Per-page accent variables. CaseLayout sets these on its wrapper; every board
 * component reads only --accent, --accent-hot, --accent-tint, --accent-deep, --on-accent
 * (text on --accent) and --on-accent-hot (text on --accent-hot).
 */
export type AccentKey = "matic" | "legends" | "clinical" | "temper" | "neutral";

export const accentVars: Record<AccentKey, Record<string, string>> = {
  matic: {
    "--accent": "var(--matic-text)",
    "--accent-hot": "var(--matic)",
    "--accent-tint": "var(--matic-tint)",
    "--accent-deep": "var(--matic)",
    "--on-accent": "#FFFFFF",
    "--on-accent-hot": "#FFFFFF",
  },
  legends: {
    /* Legends is black and white. Every company gets a lighter accent on dark tiles, see board.css. */
    "--accent": "var(--legends)",
    "--accent-hot": "var(--legends)",
    "--accent-tint": "var(--legends-tint)",
    "--accent-deep": "var(--legends)",
    "--on-accent": "#FFFFFF",
    "--on-accent-hot": "#FFFFFF",
  },
  clinical: {
    "--accent": "var(--clinical-text)",
    "--accent-hot": "var(--clinical)",
    "--accent-tint": "var(--clinical-tint)",
    "--accent-deep": "#4A2C2F",
    "--on-accent": "#FFFFFF",
    "--on-accent-hot": "#FFFFFF",
  },
  temper: {
    "--accent": "var(--sage-text)",
    "--accent-hot": "var(--sage)",
    "--accent-tint": "var(--sage-tint)",
    "--accent-deep": "var(--temper)",
    "--on-accent": "#FFFFFF",
    "--on-accent-hot": "var(--temper)",
  },
  neutral: {
    "--accent": "var(--ink)",
    "--accent-hot": "var(--gold)",
    "--accent-tint": "var(--canvas-2)",
    "--accent-deep": "var(--night)",
    "--on-accent": "var(--on-night)",
    "--on-accent-hot": "var(--night)",
  },
};

export function accentStyle(accent: AccentKey): CSSProperties {
  return accentVars[accent] as CSSProperties;
}
