/**
 * Temper case page copy and diagram config.
 * Facts: review/temper-local.md (the real system: a paper-trading options strategy lab on Alpaca).
 * Page number budget (outside demos): 30s, 60s, 1 writer, ~4.7 points of premium.
 * Never: commit counts, test counts, quote counts, "conflicts: 0". Paper trading only.
 * Never use the en dash or em dash characters in this file's strings.
 */
import type { DecisionRow, SystemMapConfig } from "@/components/board";

export const TEMPER_DASHBOARD_URL = "https://alphaforge-rho.vercel.app";

export const temperMeta = ["Personal build", "Live", "Paper trading only"];

export const temperReceipts = [
  { value: "30s", label: "orders loop: sync fills, reprice or cancel, recover stuck orders", status: "PAPER ONLY" },
  { value: "60s", label: "entries, exits, and ledger loops, each with its own lock", status: "PAPER ONLY" },
  { value: "1", label: "writer per concern: only the orders loop may change an order once it exists", status: "PAPER ONLY" },
];

export const temperOwned = [
  "Designed and built the whole system: engine, database, dashboard, and research harness",
  "Split the engine into four roles on their own cadences, with one writer per concern",
  "Made exits impossible to abandon, and entries easy to abandon",
  "Built a research harness meant to catch me fooling myself",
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
    guard: "Each role holds its own lock row. If the last pass is still running, the new one skips.",
  },
  {
    risk: "Two roles race on the same row",
    guard: "One writer per concern. State changes are compare-and-set, so a stale write fails instead of overwriting.",
  },
  {
    risk: "A slow entries pass delays a stop",
    guard: "Exits run in their own role on their own clock. Nothing upstream can hold them up.",
  },
  {
    risk: "An order gets stuck at the broker",
    guard: "The orders role looks for stuck orders on every pass and recovers them.",
  },
  {
    risk: "The engine itself goes quiet",
    guard: "A heartbeat check, nightly database backups, and kill-switch runbooks.",
  },
];

/** FIG. 03: the research harness, as a stepper. */
export const researchMap: SystemMapConfig = {
  title: "Temper research harness: four guards between a backtest and a belief",
  desc:
    "A strategy idea is backtested on real historical option chains, entering at the real ask and exiting through a validated Black-Scholes model. It then has to beat a date-matched control, hold up under inference clustered by week, survive a trials ledger with a Sidak correction for every attempt, and pass a one-shot out-of-sample exam before it can run on the paper account. Anything that fails is discarded.",
  columns: ["IDEA", "BACKTEST", "CONTROL", "INFERENCE", "LEDGER", "EXAM"],
  colWidth: 190,
  rowHeight: 104,
  nodes: [
    { id: "idea", label: "Strategy idea", sub: "rules, written first", col: 0, row: 0 },
    { id: "chains", label: "Real option chains", sub: "historical, DoltHub", col: 1, row: 0, variant: "spine" },
    { id: "model", label: "Modeled exit", sub: "Black-Scholes, validated", col: 1, row: 1, variant: "dashed" },
    { id: "control", label: "Matched control", sub: "same dates, no signal", col: 2, row: 0, variant: "accent" },
    { id: "cluster", label: "Clustered by week", sub: "no fake sample size", col: 3, row: 0, variant: "accent" },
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
        "Entries use the real ask from historical option chains. Exits are modeled with Black-Scholes, because the exact exit quote is often missing, and the model was checked against real quotes first.",
    },
    {
      id: "control",
      label: "Matched control",
      nodes: ["chains", "control", "discard"],
      caption:
        "Every strategy is compared with a control on the same dates. If the market went up that month, the control went up too, so the strategy only gets credit for what it added.",
    },
    {
      id: "cluster",
      label: "Clustered inference",
      nodes: ["control", "cluster"],
      caption:
        "Trades in the same week share the same market. I cluster by week, so a burst of trades in one good week counts as one piece of evidence, not many.",
    },
    {
      id: "ledger",
      label: "Trials ledger",
      nodes: ["cluster", "ledger", "discard"],
      caption:
        "Every variant I try goes in the ledger, including the ones I would rather forget. The bar for significance rises with each attempt (a Sidak correction).",
    },
    {
      id: "exam",
      label: "One-shot exam",
      nodes: ["ledger", "exam", "paper"],
      caption:
        "A held-out window is opened once, at the end. One that fails is not tuned and retried on the same window.",
    },
  ],
  caption: "Step through the guards. Each one exists because of a specific way a backtest can lie.",
};

export const temperDecisions: DecisionRow[] = [
  {
    call: "Four engine roles on their own cadences, not one big loop",
    gaveUp: "The simplicity of one loop that does everything in order",
    why: "In one loop, a slow entries pass delays the stop check behind it. Separate roles fail alone and never queue behind each other.",
  },
  {
    call: "One writer per concern, with compare-and-set state changes",
    gaveUp: "Some convenience: a role cannot just fix a row it does not own",
    why: "Two roles can never race on the same row. A stale write fails loudly instead of silently overwriting newer state.",
  },
  {
    call: "Exits are never abandoned. Entries are.",
    gaveUp: "Some entries that would have worked if I had chased the price",
    why: "A missed entry costs nothing. An exit that gives up leaves open risk on the book.",
  },
  {
    call: "Limit orders that walk from the mid, not market orders",
    gaveUp: "Speed, and a few fills that never happen",
    why: "Option spreads are wide. Crossing them on every trade turns a small edge into a loss.",
  },
  {
    call: "Model the exit price, and measure the model's error",
    gaveUp: "Exact exit prices in research",
    why: "Historical chains often lack the exit quote. A model with a known error beats pretending the data is complete.",
  },
  {
    call: "A one-shot out-of-sample exam",
    gaveUp: "The chance to keep tuning against the final window",
    why: "A window I have peeked at is no longer out of sample.",
  },
];

export const temperNotClaiming = [
  "This is paper trading on an Alpaca paper account. Nothing on this page is a claim of real returns.",
  "The research harness makes it harder to fool myself. It does not prove any strategy has an edge.",
  "The exit model has a measured error against real quotes, and research results inherit that error.",
  "The demos use synthetic prices. The cadences, the reprice ladder, and the abandon rules come from the live engine.",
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
