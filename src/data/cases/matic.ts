/**
 * Matic / PulseMatic case page copy and diagram config.
 * Every number here must exist in the fact base (review/BRIEF.md section 1.2)
 * with the corrected wording from DECISIONS / OVERRIDES / verify-*.md.
 * Page number budget (outside demos): 50 to 100, 90%, 64% / 82%, ~90 min.
 * Never use the en dash or em dash characters in this file's strings.
 */
import type { DecisionRow, SystemMapConfig } from "@/components/board";

export const maticMeta = ["Software Engineering Intern (part-time)", "Matic", "Jun to Aug 2026", "Plano"];

export const maticReceipts = [
  { value: "50 to 100", label: "refill, lab, and chart tasks a day it handles", status: "IN PHYSICIAN TESTING" },
  { value: "90%", label: "of drafts approved by physicians on first pass", status: "IN PHYSICIAN TESTING" },
  { value: "-64% / -82%", label: "latency and token cost, retrieval vs. full-chart prompts", status: "REPORTED" },
  { value: "~90 min", label: "a day it's built to give back to each physician", status: "PROJECTED" },
];

export const maticOwned = [
  "Led the build of PulseMatic, from physician discovery to integration into Provider AI",
  "Put deterministic safety rules in front of any model, so risky items skip the draft",
  "Chose retrieval of the relevant chart sections over full-chart prompts",
  "Shipped through CI/CD on Cloud Run with automated accuracy checks",
];

export const maticChapters = [
  { id: "problem", number: "01", title: "The problem" },
  { id: "how", number: "02", title: "How it works" },
  { id: "try", number: "03", title: "Try it" },
  { id: "redesign", number: "04", title: "The redesign" },
  { id: "shipping", number: "05", title: "Shipping it" },
];

/** FIG. 01: the pipeline. Six columns x 3 rows; viewBox ~1176 wide so SVG text stays at 12px+ on desktop. */
export const maticFlow: SystemMapConfig = {
  title: "PulseMatic pipeline: one sweep through the inbox",
  desc:
    "A scheduled sweep pulls lab results and refill requests from the EHR inbox. A deterministic safety gate runs first; if a rule fires, the item goes to a clinician with no draft. Otherwise only the relevant chart sections are retrieved, an LLM on Vertex AI drafts a reply that cites its sources, the draft is staged, and a physician approves it before an exactly-once write-back.",
  columns: ["INTAKE", "GATE", "CONTEXT", "DRAFT", "REVIEW", "WRITE-BACK"],
  colWidth: 196,
  rowHeight: 100,
  nodes: [
    { id: "inbox", label: "EHR inbox", sub: "labs · refills · chart updates", col: 0, row: 0 },
    { id: "sweep", label: "Scheduled sweep", sub: "scheduled · Cloud Run", col: 0, row: 1, variant: "spine" },
    { id: "gate", label: "Safety gate", sub: "rules only, no model call", col: 1, row: 1, variant: "spine" },
    { id: "esc", label: "Escalate to clinician", sub: "no draft written", col: 1, row: 2, variant: "escalate" },
    { id: "full", label: "Full chart prompt", sub: "every section, every time", col: 2, row: 0, variant: "dashed", tag: "before" },
    { id: "rag", label: "Retrieve chart sections", sub: "result history · plan · meds", col: 2, row: 1, variant: "accent" },
    { id: "checks", label: "Accuracy checks", sub: "release gate in CI/CD", col: 3, row: 0, variant: "muted" },
    { id: "draft", label: "Draft reply", sub: "LLM on Vertex AI · cites sources", col: 3, row: 1, variant: "accent" },
    { id: "staged", label: "Staged for review", sub: "Firestore · nothing sent yet", col: 4, row: 1 },
    { id: "console", label: "Physician console", sub: "approve · edit · flag", col: 4, row: 2, variant: "ok" },
    { id: "write", label: "Exactly-once write-back", sub: "claim · write · read back · sync", col: 5, row: 2, variant: "accent" },
    { id: "pai", label: "Provider AI", sub: "Matic's flagship product", col: 5, row: 1, variant: "muted" },
  ],
  edges: [
    { from: "inbox", to: "sweep" },
    { from: "sweep", to: "gate" },
    { from: "gate", to: "esc", label: "rule fired", variant: "escalate" },
    { from: "gate", to: "rag" },
    { from: "full", to: "draft", variant: "muted" },
    { from: "rag", to: "draft", variant: "hot" },
    { from: "checks", to: "draft", variant: "dashed" },
    { from: "draft", to: "staged" },
    { from: "draft", to: "console", label: "flag unsupported", variant: "escalate" },
    { from: "staged", to: "console" },
    { from: "esc", to: "console", label: "ESCALATE · no draft", variant: "escalate" },
    { from: "console", to: "write", variant: "dashed" },
    { from: "write", to: "pai" },
  ],
  steps: [
    {
      id: "detect",
      label: "Detect",
      nodes: ["inbox", "sweep"],
      caption: "On a schedule, a sweep finds new lab results and refill requests in the EHR. A sweep instead of a chatbot means every item gets the same treatment, in the same order.",
    },
    {
      id: "gate",
      label: "Gate",
      nodes: ["sweep", "gate", "esc", "console"],
      edges: [["sweep", "gate"], ["gate", "esc"], ["esc", "console"]],
      caption: "Before any model runs, deterministic rules check for critical lab values, red-flag symptoms and controlled substances. If one fires, nothing is drafted. The item goes straight to the clinician.",
    },
    {
      id: "retrieve",
      label: "Retrieve",
      nodes: ["gate", "full", "rag", "draft"],
      edges: [["gate", "rag"], ["rag", "draft"], ["full", "draft"]],
      caption: "Instead of sending the whole chart, I retrieve only the sections a request touches: the result's history, the last note's plan, the med list. That cut latency 64% and token cost 82%.",
    },
    {
      id: "draft",
      label: "Draft",
      nodes: ["rag", "draft", "checks", "staged"],
      edges: [["rag", "draft"], ["checks", "draft"], ["draft", "staged"]],
      caption: "An LLM on Vertex AI writes the reply and cites what it was based on. Automated accuracy checks run as a release gate in CI/CD, and drafts the sources don't support are flagged for the physician.",
    },
    {
      id: "review",
      label: "Review + write back",
      nodes: ["staged", "console", "write", "pai"],
      edges: [["staged", "console"], ["console", "write"], ["write", "pai"]],
      caption: "Drafts wait for a physician. Nothing reaches the EHR without approval. Approved notes are written back exactly once, then read back to confirm they landed.",
    },
  ],
  caption: "Step through the sweep. The gate decides before the model; retrieval decides what the model sees; a physician decides what goes out.",
};

export const gateRules = [
  { name: "Critical lab flag", body: "A result flagged critical high, critical low or abnormal never gets a routine reply." },
  { name: "Red-flag symptoms", body: "An ER red-flag screen pulls out messages that need a clinician now." },
  { name: "Controlled substances", body: "Refill requests for controlled substances fail closed." },
];

export const writeBackSteps = [
  { name: "Claim", body: "One worker owns the item" },
  { name: "Write", body: "Send the approved note" },
  { name: "Read back", body: "Confirm it landed" },
  { name: "Mark synced", body: "Only now is it sent" },
];

export const maticDecisions: DecisionRow[] = [
  {
    call: "Retrieve relevant chart sections instead of sending the full chart",
    gaveUp: "The simplicity of one big prompt",
    why: "64% lower latency, 82% lower token cost, and drafts cite what they used",
  },
  {
    call: "Rules decide draft vs. escalate before any model runs",
    gaveUp: "Some items a model could have handled",
    why: "A critical value should never get a routine message",
  },
  {
    call: "Focus on lab results and refills",
    gaveUp: "Patient cases, which branch into too many paths",
    why: "Ship the high-volume, well-defined work first",
  },
  {
    call: "Stage everything for physician approval",
    gaveUp: "Full automation",
    why: "Trust comes first; automation can ramp later",
  },
];

export const shippingStops = [
  { label: "Physician discovery" },
  { label: "User stories + acceptance criteria" },
  { label: "Agile sprints" },
  { label: "CI/CD on Cloud Run" },
  { label: "Sprint-review demos" },
  { label: "Integrated into Provider AI" },
  { label: "Physician testing", status: "IN PHYSICIAN TESTING" },
];

export const handoff = [
  "Architecture decision docs",
  "A logic graph of the drafting system",
  "Research on every message type in the EHR inbox",
  "Agent docs and a knowledge-transfer session",
];

export const maticNotClaiming = [
  "The 90 minutes is a projection of the time this workflow is built to give back, not a measured result. The 90% is first-pass approval in physician testing.",
  "I led the build of PulseMatic. The console redesign was team work, so I write it as \"we\".",
  "No patient data appears anywhere on this page. Every patient, value and message in the demos is synthetic.",
];

export const maticStack = ["Python", "Google ADK", "RAG", "LLMs on Vertex AI", "Cloud Run", "Firestore", "Cloud Scheduler", "CI/CD"];
