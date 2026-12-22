/**
 * Legends Global case page: copy.
 * Every number here comes from the fact base (review/BRIEF.md section 1.3) with the
 * corrected wording from DECISIONS / OVERRIDES / verify-accuracy / verify-confidentiality.
 * Page number budget (outside demos): $3.6M (projected), 1,400+ SKUs, 50,000+ transactions, 400+ venues (menu-board chapter only).
 * Owner feedback 2026-12-02: keep the page calm. Three decision rows, three chapters.
 * Never use the en dash or em dash characters in this file's strings.
 */
import type { DecisionRow } from "@/components/board";

export const legendsChapters = [
  { id: "pricing", number: "01", title: "Fan-friendly pricing" },
  { id: "concepts", number: "02", title: "New concepts" },
  { id: "menus", number: "03", title: "Menu boards" },
];

export const legendsDecisions: DecisionRow[] = [
  {
    call: "Reconcile the sales tables before modeling anything",
    gaveUp: "Early-summer time I could have spent on the model",
    why: "If revenue doesn't add up, the elasticity is wrong but looks right. Everything after uses the same reconciled numbers.",
  },
  {
    call: "Set the bar at break-even lift, item by item",
    gaveUp: "A longer, flashier list of price cuts",
    why: "A lower price has to earn its volume. If the predicted lift can't clear break-even, the cut is just a giveaway.",
  },
  {
    call: "Give fixed rules the final say over the LLM draft",
    gaveUp: "Some layout freedom in the drafts",
    why: "Brand rules and price formatting can't be left to chance. The model drafts the layout. The rules keep every draft usable.",
  },
];

export const legendsStack = ["Databricks SQL", "Price elasticity", "Sales heatmaps", "Experiment design", "AI agents", "LLMs"];
