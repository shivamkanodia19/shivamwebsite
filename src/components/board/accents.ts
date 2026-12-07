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
    "--accent-deep": "#101236",
    "--on-accent": "var(--canvas)",
    "--on-accent-hot": "var(--canvas)",
  },
  legends: {
    "--accent": "var(--gold-text)",
    "--accent-hot": "var(--gold)",
    "--accent-tint": "var(--gold-tint)",
    "--accent-deep": "var(--legends)",
    "--on-accent": "var(--canvas)",
    "--on-accent-hot": "var(--legends)",
  },
  clinical: {
    "--accent": "var(--clinical-text)",
    "--accent-hot": "var(--clinical)",
    "--accent-tint": "var(--clinical-tint)",
    "--accent-deep": "#06231B",
    "--on-accent": "var(--canvas)",
    "--on-accent-hot": "var(--canvas)",
  },
  zipline: {
    "--accent": "var(--zipline-text)",
    "--accent-hot": "var(--zipline)",
    "--accent-tint": "var(--zipline-tint)",
    "--accent-deep": "#150F26",
    "--on-accent": "var(--canvas)",
    "--on-accent-hot": "var(--canvas)",
  },
  temper: {
    "--accent": "var(--sage-text)",
    "--accent-hot": "var(--sage)",
    "--accent-tint": "var(--sage-tint)",
    "--accent-deep": "var(--temper)",
    "--on-accent": "var(--canvas)",
    "--on-accent-hot": "var(--temper)",
  },
  neutral: {
    "--accent": "var(--signal)",
    "--accent-hot": "var(--signal)",
    "--accent-tint": "var(--signal-tint)",
    "--accent-deep": "var(--night)",
    "--on-accent": "var(--canvas)",
    "--on-accent-hot": "var(--night)",
  },
};

export function accentStyle(accent: AccentKey): CSSProperties {
  return accentVars[accent] as CSSProperties;
}
