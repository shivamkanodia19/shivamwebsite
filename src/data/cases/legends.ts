/**
 * Legends Global case page: copy and diagram configs.
 * Every number here comes from the fact base (review/BRIEF.md section 1.3) with the
 * corrected wording from DECISIONS / OVERRIDES / verify-accuracy / verify-confidentiality.
 * Page number budget (outside demos): $3.6M (projected), 1,400+ SKUs, 50,000+ transactions, 400+ venues (menu-board chapter only).
 * Owner feedback 2026-12-02: keep the page calm. Three decision rows, five chapters.
 * Never use the en dash or em dash characters in this file's strings.
 */
import type { DecisionRow, SystemMapConfig } from "@/components/board";

export const legendsChapters = [
  { id: "brief", number: "01", title: "The brief" },
  { id: "concepts", number: "02", title: "New concepts" },
  { id: "pricing", number: "03", title: "Fan-friendly pricing" },
  { id: "menus", number: "04", title: "Menu boards" },
  { id: "foundation", number: "05", title: "Data foundation" },
];

/* ------------------------------------------------------------------ */
/* FIG. 02: from receipts to a pilot                                    */
/* ------------------------------------------------------------------ */
export const pricingFlow: SystemMapConfig = {
  title: "From receipts to a pilot",
  desc:
    "Order and item tables are reconciled in Databricks SQL. Historical elasticity per SKU and a stand sales heatmap feed a break-even test for each candidate price. Items whose predicted lift clears the bar advance to an A/B pilot design on matched treatment and control stands; the rest are held.",
  columns: ["SOURCE", "RECONCILE", "MODEL", "TEST", "DECIDE", "PILOT"],
  colWidth: 196,
  rowHeight: 96,
  nodes: [
    { id: "order", label: "Order table", sub: "one row per order", col: 0, row: 0 },
    { id: "item", label: "Item table", sub: "one row per line", col: 0, row: 1 },
    { id: "recon", label: "Reconcile", sub: "Databricks SQL · 50,000+ txns", col: 1, row: 0, rowSpan: 2, variant: "spine" },
    { id: "elast", label: "Historical elasticity", sub: "per SKU · 1,400+", col: 2, row: 0 },
    { id: "heat", label: "Stand heatmap", sub: "where a change matters", col: 2, row: 1 },
    { id: "be", label: "Break-even test", sub: "lift needed = P0 / P1 - 1", col: 3, row: 0, rowSpan: 2, variant: "accent" },
    { id: "adv", label: "Advance", sub: "predicted lift clears it", col: 4, row: 0, variant: "ok" },
    { id: "hold", label: "Hold", sub: "not this round", col: 4, row: 1, variant: "muted" },
    { id: "ab", label: "A/B pilot design", sub: "treatment vs matched control", col: 5, row: 0, rowSpan: 2, variant: "accent" },
  ],
  edges: [
    { from: "order", to: "recon" },
    { from: "item", to: "recon" },
    { from: "recon", to: "elast" },
    { from: "recon", to: "heat" },
    { from: "elast", to: "be" },
    { from: "heat", to: "be" },
    { from: "be", to: "adv", variant: "hot" },
    { from: "be", to: "hold", variant: "muted" },
    { from: "adv", to: "ab", variant: "hot" },
  ],
  steps: [
    { id: "r", label: "Reconcile", nodes: ["order", "item", "recon"], caption: "The order and item tables have to agree. I reconciled them first, so every later step uses the same revenue." },
    { id: "m", label: "Model", nodes: ["recon", "elast", "heat"], caption: "Elasticity shows which items respond to price. The heatmap shows which stands would feel it." },
    { id: "t", label: "Test", nodes: ["elast", "heat", "be"], caption: "For each lower price: how many more units does it need just to break even?" },
    { id: "d", label: "Decide", nodes: ["be", "adv", "hold"], caption: "Only items whose predicted lift clears that bar move on. The rest get held." },
    { id: "p", label: "Pilot", nodes: ["adv", "ab"], caption: "The items that move on go into an A/B pilot design: treatment stands against matched control stands." },
  ],
  caption: "Step through it or read left to right. Every item has to pass a test before I'd recommend it.",
};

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

export const legendsNotClaiming = [
  "The $3.6M is a model projection. The A/B pilot was designed, not run while I was there.",
  "The menu-board optimizer is a working prototype built at AT&T Stadium and designed to scale across Legends' venues. Rolling it out was the next step.",
  "Strategy names and product roles here are examples, not the production rule set.",
  "No real prices, elasticities, stand sales or venue results here. Every demo uses synthetic data.",
];

export const legendsStack = ["Databricks SQL", "Price elasticity", "Sales heatmaps", "Experiment design", "AI agents", "LLMs", "PowerPoint"];
