/**
 * Temper case page copy and diagram config.
 * Facts: review/temper-local.md (the real system: a paper-trading options strategy lab on Alpaca).
 * Page number budget (outside demos): 30s, 60s, ~4.7 points of premium. "One writer" is a label, not a number.
 * Never: commit counts, test counts, quote counts, "conflicts: 0". Paper trading only.
 * Never use the en dash or em dash characters in this file's strings.
 */
import type { DecisionRow, SystemMapConfig } from "@/components/board";

export const TEMPER_DASHBOARD_URL = "https://alphaforge-rho.vercel.app";

export const temperMeta = ["Personal build", "Live", "Paper trading only"];

export const temperReceipts = [
  { value: "30s", label: "orders loop: syncs fills, reprices or cancels, recovers stuck orders", status: "PAPER ONLY" },
  { value: "60s", label: "entries, exits, and ledger loops, each with its own lock", status: "PAPER ONLY" },
  { value: "One owner", label: "per piece of data. Once an order exists, only the orders job can change it", status: "PAPER ONLY" },
];

export const temperOwned = [
  "Built the whole thing: engine, database, dashboard, research harness",
  "Split the engine into four jobs, and gave each piece of data one owner",
  "Made exits impossible to abandon. Entries are easy to drop",
  "Built a research harness to catch me fooling myself",
];

export const temperChapters = [
  { id: "idea", number: "01", title: "The idea" },
  { id: "engine", number: "02", title: "The engine" },
  { id: "fills", number: "03", title: "Getting filled" },
  { id: "dashboard", number: "04", title: "Live dashboard" },
  { id: "research", number: "05", title: "Research" },
  { id: "tradeoffs", number: "06", title: "Trade-offs" },
];

/** The four engine roles. Cadences and responsibilities are from the live engine. */
export type EngineRoleId = "orders" | "exits" | "entries" | "ledger";

export const engineRoles: {
  id: EngineRoleId;
  every: 30 | 60;
  owns: string;
  never: string;
  concern: string;
  broker: string;
  color: string;
}[] = [
  {
    id: "orders",
    every: 30,
    owns: "Sync fills, reprice or cancel working orders, recover stuck ones",
    never: "Never submits new orders",
    concern: "working orders",
    broker: "sync · reprice",
    color: "var(--accent)",
  },
  {
    id: "exits",
    every: 60,
    owns: "Stop, target, trailing, and time exits, plus the expiry sweep",
    never: "Never modifies working orders",
    concern: "exit plans",
    broker: "submit exits",
    color: "var(--warn)",
  },
  {
    id: "entries",
    every: 60,
    owns: "Features, signals, contract selection, entry orders",
    never: "Never touches existing orders",
    concern: "signals and entries",
    broker: "submit entries",
    color: "var(--series-units)",
  },
  {
    id: "ledger",
    every: 60,
    owns: "Account and position sync, reconciliation, snapshots",
    never: "Never places orders",
    concern: "account and snapshots",
    broker: "read account",
    color: "var(--gold-text)",
  },
];

export const temperFailureModes = [
  {
    risk: "A run overlaps the last one",
    guard: "Each job has its own lock. If the last run is still going, the new one skips.",
  },
  {
    risk: "Two roles race on the same row",
    guard: "Each piece of data has one owner. An update checks the current value first, so an old update can't overwrite a newer one.",
  },
  {
    risk: "A slow entries pass delays a stop",
    guard: "Exits run on their own clock. Nothing upstream can hold them up.",
  },
  {
    risk: "An order gets stuck at the broker",
    guard: "The orders role checks for stuck orders every pass and recovers them.",
  },
  {
    risk: "The engine itself goes quiet",
    guard: "Heartbeat check, nightly database backups, kill-switch runbooks.",
  },
];

/** FIG. 03: the research harness, as a stepper. */
export const researchMap: SystemMapConfig = {
  title: "Temper research harness: four checks before I trust a backtest",
  desc:
    "A strategy idea is backtested on real historical option chains, entering at the real ask and exiting through a validated Black-Scholes model. It then has to beat a date-matched control, hold up when trades from the same week count as one, survive a trials ledger with a Sidak correction for every attempt, and pass a one-shot exam on data it has never seen before it can run on the paper account. Anything that fails is discarded.",
  columns: ["IDEA", "BACKTEST", "CONTROL", "INFERENCE", "LEDGER", "EXAM"],
  colWidth: 190,
  rowHeight: 104,
  nodes: [
    { id: "idea", label: "Strategy idea", sub: "rules, written first", col: 0, row: 0 },
    { id: "chains", label: "Real option chains", sub: "historical, DoltHub", col: 1, row: 0, variant: "spine" },
    { id: "model", label: "Modeled exit", sub: "Black-Scholes, validated", col: 1, row: 1, variant: "dashed" },
    { id: "control", label: "Matched control", sub: "same dates, no signal", col: 2, row: 0, variant: "accent" },
    { id: "cluster", label: "Clustered by week", sub: "same week counts once", col: 3, row: 0, variant: "accent" },
    { id: "ledger", label: "Trials ledger", sub: "Sidak: every try counts", col: 4, row: 0, variant: "accent" },
    { id: "exam", label: "One-shot exam", sub: "held-out window, once", col: 5, row: 0, variant: "hot" },
    { id: "paper", label: "Paper account", sub: "runs live, no money", col: 5, row: 1, variant: "ok" },
    { id: "discard", label: "Discarded", sub: "not tuned on the same window", col: 2, row: 1, colSpan: 3, variant: "escalate" },
  ],
  edges: [
    { from: "idea", to: "chains" },
    { from: "chains", to: "model", label: "exit", variant: "dashed" },
    { from: "chains", to: "control" },
    { from: "control", to: "cluster" },
    { from: "cluster", to: "ledger" },
    { from: "ledger", to: "exam" },
    { from: "exam", to: "paper", label: "pass" },
    { from: "ledger", to: "discard", label: "fails", variant: "escalate" },
  ],
  steps: [
    {
      id: "backtest",
      label: "Backtest",
      nodes: ["idea", "chains", "model"],
      caption:
        "Entries use the real ask from historical option chains. Exits are modeled with Black-Scholes, since the exit quote is often missing. I checked the model against real quotes first.",
    },
    {
      id: "control",
      label: "Matched control",
      nodes: ["chains", "control", "discard"],
      caption:
        "Every strategy is compared with a control on the same dates. If the market went up, so did the control. The strategy only gets credit for what it added.",
    },
    {
      id: "cluster",
      label: "Clustered inference",
      nodes: ["control", "cluster"],
      caption:
        "Trades in the same week share the same market. I cluster by week, so one good week counts once.",
    },
    {
      id: "ledger",
      label: "Trials ledger",
      nodes: ["cluster", "ledger", "discard"],
      caption:
        "Every variant I try goes in the ledger, even the ones I'd rather forget. The bar rises with each attempt (a Sidak correction).",
    },
    {
      id: "exam",
      label: "One-shot exam",
      nodes: ["ledger", "exam", "paper"],
      caption:
        "A held-out window gets opened once, at the end. If a strategy fails, I don't tune it and retry on the same window.",
    },
  ],
  caption: "Step through the checks. Each one exists because of a specific way a backtest can go wrong.",
};

export const temperDecisions: DecisionRow[] = [
  {
    call: "Four engine roles instead of one big loop",
    gaveUp: "The simplicity of one loop",
    why: "In one loop, a slow entries pass delays the stop check behind it. Separate roles never wait on each other.",
  },
  {
    call: "One owner per piece of data, and updates that check first",
    gaveUp: "Convenience. A role can't just fix a row it doesn't own",
    why: "Two jobs can't race on the same row. An old update fails loudly instead of quietly overwriting a newer one.",
  },
  {
    call: "Exits are never abandoned. Entries are.",
    gaveUp: "Some entries that would've worked if I chased",
    why: "A missed entry costs nothing. An exit that gives up leaves open risk on the book.",
  },
  {
    call: "Limit orders that walk from the mid",
    gaveUp: "Speed, and a few fills that never happen",
    why: "Option spreads are wide. Crossing them every trade turns a small edge into a loss.",
  },
  {
    call: "Model the exit price, and measure the model's error",
    gaveUp: "Exact exit prices in research",
    why: "Historical chains often miss the exit quote. A model with a known error beats pretending the data is complete.",
  },
  {
    call: "One shot at data the strategy has never seen",
    gaveUp: "Tuning against the final window",
    why: "Once I peek at that data, it isn't a fair test anymore.",
  },
];

export const temperNotClaiming = [
  "This is paper trading on an Alpaca paper account. Nothing here is a claim of real returns.",
  "The harness makes it harder to fool myself. It doesn't prove any strategy has an edge.",
  "The exit model has a measured error, and research results carry it.",
  "Demo prices are synthetic. The cadences, reprice ladder, and abandon rules come from the live engine.",
];

export const temperStack = [
  "Next.js",
  "Vercel",
  "Supabase Postgres (RLS on every table)",
  "Supabase Edge Functions",
  "Alpaca paper trading",
  "Options market data",
  "Black-Scholes",
  "Recharts",
  "Zod",
];
