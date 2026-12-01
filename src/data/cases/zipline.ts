/**
 * Zipline (incoming) page copy and diagram config.
 * Not a case study: no claims of work done. The framework is "how I think about it",
 * from my own notes (fact base Z6), never Zipline data, plans or results.
 * Facts used: Z1 role, Z2 Commercial Operations team, Z3 Austin, TX, Z4 Spring 2027,
 * Z5 company line (attributed). No Zipline stats.
 * Never use the en dash or em dash characters in this file's strings.
 */
import type { ChapterItem, DecisionRow, SystemMapConfig } from "@/components/board";
import type { CaseProjectId } from "@/components/CaseLink";

export const ziplineMeta = ["Incoming", "Zipline", "Spring 2027"];

export const ziplineCompanyLine = "Zipline delivers food, groceries and medicine by drone.";

export const ziplineFacts = [
  { label: "Role", value: "Commercial Strategy & Operations Intern" },
  { label: "Team", value: "Commercial Operations" },
  { label: "City", value: "Austin, TX" },
  { label: "Starts", value: "Spring 2027" },
];

export const ziplineChapters: ChapterItem[] = [
  { id: "walking-in", number: "01", title: "What I bring" },
  { id: "framework", number: "02", title: "The framework" },
  { id: "try", number: "03", title: "Move a lever" },
  { id: "prove", number: "04", title: "Prove it" },
];

/** Chapter 01: the same first move in three jobs. Links to the real case pages. */
export const sameFirstMove: { projectId: CaseProjectId; to: string; company: string; question: string; line: string }[] = [
  {
    projectId: "legends",
    to: "/work/legends",
    company: "Legends Global",
    question: "Which prices actually move demand?",
    line: "Historical elasticity showed which items were price-responsive, and a lower price had to earn its volume before it advanced.",
  },
  {
    projectId: "matic",
    to: "/work/matic",
    company: "Matic",
    question: "What do physicians need to trust?",
    line: "Physicians cared more about trust, fit with their workflow and real time saved than about speed or cost. That changed the design.",
  },
  {
    projectId: "clinicalhours",
    to: "/work/clinicalhours",
    company: "ClinicalHours",
    question: "Who is the real bottleneck?",
    line: "Students were not the constraint. Clinics were, so the product had to work for the clinic first.",
  },
];

/** The method, in four steps. */
export const methodSteps = [
  { n: "1", title: "Name the problem", body: "One outcome, stated so a number can answer it." },
  { n: "2", title: "Diagnose the drivers", body: "Break the outcome into a tree until each leaf is something a team can change." },
  { n: "3", title: "Find the binding constraint", body: "Ask which branch is actually limiting the outcome right now, not which looks biggest." },
  { n: "4", title: "Prove it small", body: "A pilot in one zone, one KPI set in advance, a matched control, then scale." },
];

/** FIG. 01: KPI tree for a delivery business. Generic; my framework, not Zipline data. */
export const kpiTree: SystemMapConfig = {
  title: "A KPI tree for a delivery business",
  desc:
    "Operating profit splits into contribution margin minus fixed costs. Contribution margin is orders fulfilled times margin per order. Orders fulfilled is the lower of demand (customers times order frequency) and supply (merchants times coverage). Margin per order is revenue per order minus variable cost per order, which covers energy, materials, wear and tear, and ops labor. Fixed costs cover sites, salaries and insurance. Three levers attach: grow demand, grow supply, improve economics.",
  columns: ["OUTCOME", "SPLIT", "DRIVERS", "LEVERS"],
  colWidth: 260,
  rowHeight: 100,
  nodes: [
    { id: "profit", label: "Operating profit", sub: "margin minus fixed costs", col: 0, row: 1, rowSpan: 2, variant: "spine" },
    { id: "cm", label: "Contribution margin", sub: "orders × margin per order", col: 1, row: 1, group: ["demand", "supply", "economics"] },
    { id: "fixed", label: "Fixed costs", sub: "sites · salaries · insurance", col: 1, row: 3, group: "economics" },
    { id: "orders", label: "Orders fulfilled", sub: "the lower of demand and supply", col: 2, row: 0, group: ["demand", "supply"], variant: "accent" },
    { id: "margin", label: "Margin per order", sub: "revenue minus variable cost", col: 2, row: 2, group: "economics", variant: "accent" },
    { id: "demand", label: "Demand", sub: "customers × order frequency", col: 3, row: 0, group: "demand" },
    { id: "supply", label: "Supply", sub: "merchants × coverage", col: 3, row: 1, group: "supply" },
    { id: "rev", label: "Revenue per order", sub: "what each delivery brings in", col: 3, row: 2, group: "economics" },
    { id: "var", label: "Variable cost per order", sub: "energy · materials · wear and tear · ops labor", col: 3, row: 3, group: "economics" },
  ],
  edges: [
    { from: "profit", to: "cm" },
    { from: "profit", to: "fixed", label: "minus" },
    { from: "cm", to: "orders" },
    { from: "cm", to: "margin" },
    { from: "orders", to: "demand", group: "demand" },
    { from: "orders", to: "supply", label: "caps", group: "supply", variant: "dashed" },
    { from: "margin", to: "rev", group: "economics" },
    { from: "margin", to: "var", group: "economics" },
  ],
  groups: [
    {
      id: "demand",
      label: "Grow demand",
      color: "var(--series-units)",
      caption: "More orders: more customers, or the same customers ordering more often. It only pays while supply has room to fulfil them.",
    },
    {
      id: "supply",
      label: "Grow supply",
      color: "var(--clinical-text)",
      caption: "More merchants and more coverage raise the ceiling on orders. It only pays when supply is the binding constraint.",
    },
    {
      id: "economics",
      label: "Improve economics",
      color: "var(--zipline-text)",
      caption: "More revenue or less variable cost on every order, and fixed costs spread over more orders.",
    },
  ],
  caption: "Pick a lever to see which branches it moves. Orders are capped by whichever of demand and supply is lower.",
};

export const ziplineDecisions: DecisionRow[] = [
  {
    call: "Start from the binding constraint, not the biggest-looking lever",
    gaveUp: "Pushing on every lever at once",
    why: "If merchants cap orders, more demand only builds a waitlist. The tree has to say which side is limiting before anyone spends.",
  },
  {
    call: "Pilot in one zone, against a matched control zone",
    gaveUp: "The speed of a network-wide rollout",
    why: "A matched zone separates the effect of the lever from seasonality and noise. A rollout with no control can't tell them apart.",
  },
  {
    call: "One KPI per pilot, written down before it starts",
    gaveUp: "A dashboard that tracks everything",
    why: "Choosing the metric afterwards lets any result look like a win. One KPI plus a guardrail metric keeps the test honest.",
  },
  {
    call: "Keep fixed costs on their own branch",
    gaveUp: "One blended cost-per-order number",
    why: "Blended cost hides whether the fix is growth (spread fixed costs over more orders) or efficiency (cut the variable cost of each one).",
  },
];

export const ziplineNotClaiming = [
  "I haven't started at Zipline yet. Nothing on this page describes Zipline's data, plans or my work there.",
  "The KPI tree is my own framework for a delivery business, written from my own notes before I join.",
  "Every number in the demo is synthetic, made up to show how the levers interact.",
];

export const ziplineStack = ["Databricks SQL", "Python", "Price elasticity", "Experiment design", "SARIMA forecasting", "KPI trees"];
