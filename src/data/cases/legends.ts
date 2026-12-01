/**
 * Legends Global case page: copy and diagram configs.
 * Every number here comes from the fact base (review/BRIEF.md section 1.3) with the
 * corrected wording from DECISIONS / OVERRIDES / verify-accuracy / verify-confidentiality.
 * Page number budget (outside demos): $3.6M (projected), 1,400+ SKUs, 50,000+ transactions, 400+ venues.
 * Never use the en dash or em dash characters in this file's strings.
 */
import type { DecisionRow, SystemMapConfig } from "@/components/board";

export const legendsChapters = [
  { id: "brief", number: "01", title: "The brief" },
  { id: "concepts", number: "02", title: "New concepts" },
  { id: "pricing", number: "03", title: "Fan-friendly pricing" },
  { id: "menus", number: "04", title: "Menu boards" },
  { id: "foundation", number: "05", title: "Data foundation" },
  { id: "presented", number: "06", title: "How I presented it" },
];

export const legendsQuestions = [
  { id: "concepts", number: "01", project: "New concepts", question: "Are we missing high-potential products?", status: "PRESENTED" },
  { id: "pricing", number: "02", project: "Fan-friendly pricing", question: "Which items can we price down while growing total revenue?", status: "PROJECTED" },
  { id: "menus", number: "03", project: "Menu boards", question: "How can menu boards speed up decisions and lift sales?", status: "IN PROGRESS" },
];

/** Breadth tile: every workstream, with an honest status. */
export const legendsWorkstreams = [
  { label: "New concepts and assortment", note: "recommendation", status: "PRESENTED" },
  { label: "Fan-friendly pricing model", note: "plus an A/B pilot design", status: "PROJECTED" },
  { label: "Menu-board optimizer", note: "working prototype", status: "IN PROGRESS" },
  { label: "Sales data reconciliation", note: "Databricks SQL", status: "VALIDATED" },
  { label: "POS metrics for FIFA match analysis", note: "ad hoc analysis", status: "VALIDATED" },
  { label: "KPI and OKR dashboard", note: "a coworker's project", status: "CONTRIBUTED" },
];

/* ------------------------------------------------------------------ */
/* FIG. 01: the whole summer as one system                              */
/* ------------------------------------------------------------------ */
export const legendsMap: SystemMapConfig = {
  title: "Four subsystems over one data spine",
  desc:
    "Peer NFL venue sales and DFW fan demographics feed benchmarking and new-concept recommendations. POS order and item tables are reconciled in Databricks SQL, which feeds both the pricing model (historical elasticity, an A/B pilot design, a projected $3.6M a year) and validated stadium metrics. Stand SKU lists feed an agentic workflow with rule guardrails that drafts menu boards designed to scale across the 400+ venue portfolio.",
  columns: ["INPUTS", "VALIDATE", "ANALYZE", "DECIDE", "OUTPUT"],
  colWidth: 228,
  rowHeight: 92,
  nodes: [
    { id: "nfl", label: "Peer NFL venue sales", col: 0, row: 0, group: "s01" },
    { id: "dfw", label: "DFW fan demographics", col: 0, row: 1, group: "s01" },
    { id: "pos", label: "POS order + item tables", sub: "sales tables", col: 0, row: 2, group: ["s02", "s04"] },
    { id: "menus", label: "Stand SKU lists", sub: "selected per stand", col: 0, row: 4, group: "s03" },
    { id: "bench", label: "Peer benchmarking", sub: "venues + local comps", col: 1, row: 0, rowSpan: 2, group: "s01" },
    { id: "sql", label: "Databricks SQL validation", sub: "revenue · units · txns · AOV", col: 1, row: 2, rowSpan: 2, group: ["s02", "s04"], variant: "spine", tag: "the spine" },
    { id: "assort", label: "Assortment gaps", sub: "new concepts", col: 2, row: 0, rowSpan: 2, group: "s01" },
    { id: "elast", label: "Historical elasticity", sub: "+ sales heatmaps · 1,400+ SKUs", col: 2, row: 2, group: "s02" },
    { id: "fifa", label: "Stadium POS metrics", sub: "FIFA match analysis", col: 2, row: 3, group: "s04" },
    { id: "agent", label: "Agentic workflow + rules", sub: "product roles · strategies · guardrails", col: 1, row: 4, colSpan: 2, group: "s03" },
    { id: "ab", label: "A/B pilot design", sub: "matched stands", col: 3, row: 2, group: "s02" },
    { id: "kpi", label: "KPI / OKR dashboard", sub: "contributed", col: 3, row: 3, group: "s04", variant: "dashed" },
    { id: "opt", label: "Board drafts", sub: "placement · sizing · layout", col: 3, row: 4, group: "s03" },
    { id: "recs", label: "Concept recommendation", sub: "venue + F&B stakeholders", col: 4, row: 0, rowSpan: 2, group: "s01" },
    { id: "uplift", label: "$3.6M a year", sub: "model projection, pilot not run", col: 4, row: 2, group: "s02", variant: "accent" },
    { id: "truth", label: "Numbers that agree", sub: "one source of truth", col: 4, row: 3, group: "s04" },
    { id: "venues", label: "Designed to scale", sub: "400+ venue portfolio", col: 4, row: 4, group: "s03", variant: "accent" },
  ],
  edges: [
    { from: "nfl", to: "bench", group: "s01" },
    { from: "dfw", to: "bench", group: "s01" },
    { from: "bench", to: "assort", group: "s01" },
    { from: "assort", to: "recs", group: "s01" },
    { from: "pos", to: "sql", group: "s02" },
    { from: "sql", to: "elast", group: "s02" },
    { from: "elast", to: "ab", group: "s02" },
    { from: "ab", to: "uplift", group: "s02" },
    { from: "sql", to: "fifa", group: "s04" },
    { from: "fifa", to: "kpi", group: "s04", variant: "dashed" },
    { from: "fifa", to: "truth", group: "s04" },
    { from: "menus", to: "agent", group: "s03" },
    { from: "agent", to: "opt", group: "s03" },
    { from: "opt", to: "venues", group: "s03" },
  ],
  groups: [
    { id: "s02", label: "Pricing", color: "var(--gold-text)", caption: "Pricing: reconciled sales, historical elasticity and heatmaps, a break-even test per item, then an A/B pilot design. The model projects $3.6M a year." },
    { id: "s03", label: "Menu boards", color: "var(--clinical-text)", caption: "Menu boards: product roles and merchandising strategies, with deterministic guardrails, turn a stand's SKU list into a draft board." },
    { id: "s04", label: "Data foundation", color: "var(--matic-text)", caption: "Data foundation: order- and item-level tables reconciled so revenue, units, transactions and AOV agree before anything is modeled." },
    { id: "s01", label: "New concepts", color: "var(--series-units)", caption: "New concepts: peer venues, local restaurants and DFW demographics narrowed into two rice-bowl concepts for a concert menu." },
  ],
  caption: "One validated data spine feeds two of the four subsystems. Pick a subsystem to trace it.",
};

/* ------------------------------------------------------------------ */
/* FIG. 03: from receipts to a pilot                                    */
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
    { id: "hold", label: "Hold", sub: "dead end, for now", col: 4, row: 1, variant: "muted" },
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
    { id: "r", label: "Reconcile", nodes: ["order", "item", "recon"], caption: "Two tables that should agree usually don't. I reconciled order- and item-level sales first, so every later step stands on the same revenue." },
    { id: "m", label: "Model", nodes: ["recon", "elast", "heat"], caption: "Historical elasticity says which items are price-responsive. The heatmap says which stands would feel a change." },
    { id: "t", label: "Test", nodes: ["elast", "heat", "be"], caption: "For each candidate price: how much more volume would the lower price need just to break even?" },
    { id: "d", label: "Decide", nodes: ["be", "adv", "hold"], caption: "Advance only the items whose predicted lift clears that bar. Everything else is held, not argued for." },
    { id: "p", label: "Pilot", nodes: ["adv", "ab"], caption: "The advanced items go to an A/B pilot design: treatment stands against matched control stands, before anything rolls out." },
  ],
  caption: "Step through it, or read it left to right: a falsifiable test sits between the data and the recommendation.",
};

/* ------------------------------------------------------------------ */
/* FIG. 04: how a board gets drafted                                    */
/* ------------------------------------------------------------------ */
export const boardFlow: SystemMapConfig = {
  title: "How a board gets drafted",
  desc:
    "A stand's selected SKUs, ranked by sales, go to a role-assignment step. A strategy layer and deterministic rule guardrails both feed an LLM board draft; the rules have the final say. The output is a proposed board: placement, sizing and layout.",
  columns: ["INPUT", "ROLES", "STRATEGY + RULES", "DRAFT", "OUTPUT"],
  colWidth: 228,
  rowHeight: 92,
  nodes: [
    { id: "skus", label: "Stand SKU list", sub: "selected SKUs · sales rank", col: 0, row: 0, rowSpan: 2 },
    { id: "roles", label: "Role assignment", sub: "agentic workflow", col: 1, row: 0, rowSpan: 2, tag: "example roles" },
    { id: "strat", label: "Strategy layer", sub: "behavioral merchandising", col: 2, row: 0 },
    { id: "rules", label: "Rule guardrails", sub: "deterministic", col: 2, row: 1, variant: "spine" },
    { id: "draft", label: "LLM board draft", sub: "maps SKUs to a board", col: 3, row: 0, rowSpan: 2 },
    { id: "out", label: "Proposed board", sub: "placement · sizing · layout", col: 4, row: 0, rowSpan: 2, variant: "ok" },
  ],
  edges: [
    { from: "skus", to: "roles" },
    { from: "roles", to: "strat" },
    { from: "roles", to: "rules" },
    { from: "strat", to: "draft" },
    { from: "rules", to: "draft", variant: "hot" },
    { from: "draft", to: "out" },
  ],
  caption: "The model proposes; the rules decide. A draft that breaks a guardrail never reaches the board.",
};

export const legendsDecisions: DecisionRow[] = [
  {
    call: "Reconcile the sales tables before modeling anything",
    gaveUp: "Time at the start of the summer that could have gone to the model",
    why: "Elasticity estimated on revenue that doesn't add up is wrong with confidence. Every later step reads from the same reconciled numbers.",
  },
  {
    call: "Set the bar at break-even lift, item by item",
    gaveUp: "A longer, more exciting list of price cuts",
    why: "A lower price has to earn its volume. If the predicted lift doesn't clear the break-even lift, the cut is a giveaway, not fan-friendly pricing.",
  },
  {
    call: "Design a pilot on matched stands instead of recommending a rollout",
    gaveUp: "A faster, bigger recommendation",
    why: "Historical elasticity is an estimate. Treatment stands against matched controls is how the venue finds out whether it holds before it bets on it.",
  },
  {
    call: "Give deterministic rules the final say over the LLM draft",
    gaveUp: "Some layout freedom in the drafts",
    why: "Brand rules and price formatting can't be probabilistic. The model is good at proposing a layout; guardrails keep every draft shippable.",
  },
  {
    call: "Recommend concepts the stadium can mostly make already",
    gaveUp: "More novel dishes with more sourcing",
    why: "New ingredients are the usual failure mode for a menu launch. I flagged the few items that would need sourcing instead of hiding them.",
  },
];

export const legendsNotClaiming = [
  "The $3.6M is a projection from the pricing model. The A/B pilot was designed, not run while I was there.",
  "The menu-board optimizer is a working prototype built at AT&T Stadium and designed to scale across Legends' 400+ venues. Rolling it out across the portfolio was the next step.",
  "The KPI and OKR dashboard was a coworker's project that I contributed to. The strategy names and product roles on this page are examples of the types, not the production rule set.",
  "No real prices, elasticities, stand sales or venue results appear on this page. Every demo runs on synthetic data.",
];

export const legendsStack = ["Databricks SQL", "Price elasticity", "Sales heatmaps", "Experiment design", "Agentic workflows", "LLMs", "PowerPoint"];
