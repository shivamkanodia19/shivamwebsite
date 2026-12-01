import type { CSSProperties } from "react";

/**
 * Per-page accent variables. CaseLayout sets these on its wrapper; every board
 * component reads only --accent, --accent-hot, --accent-tint, --accent-deep, --on-accent
 * (text on --accent) and --on-accent-hot (text on --accent-hot).
 */
export type AccentKey = "matic" | "legends" | "clinical" | "zipline" | "temper" | "neutral";

export const accentVars: Record<AccentKey, Record<string, string>> = {
  matic: {
    "--accent": "var(--matic-text)",
    "--accent-hot": "var(--matic)",
    "--accent-tint": "var(--matic-tint)",
    "--accent-deep": "#1E2060",
    "--on-accent": "#FFFFFF",
    "--on-accent-hot": "#FFFFFF",
  },
  legends: {
    "--accent": "var(--legends-2)",
    "--accent-hot": "var(--gold)",
    "--accent-tint": "var(--gold-tint)",
    "--accent-deep": "var(--legends)",
    "--on-accent": "var(--on-night)",
    "--on-accent-hot": "var(--legends)",
  },
  clinical: {
    "--accent": "var(--clinical-text)",
    "--accent-hot": "var(--clinical)",
    "--accent-tint": "var(--clinical-tint)",
    "--accent-deep": "#073D2E",
    "--on-accent": "#FFFFFF",
    "--on-accent-hot": "#FFFFFF",
  },
  zipline: {
    "--accent": "var(--zipline-text)",
    "--accent-hot": "var(--zipline)",
    "--accent-tint": "var(--zipline-tint)",
    "--accent-deep": "#271C40",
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
