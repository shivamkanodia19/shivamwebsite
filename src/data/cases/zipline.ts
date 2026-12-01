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
    line: "Historical data showed which items respond to price. A price cut had to pay for itself.",
  },
  {
    projectId: "matic",
    to: "/work/matic",
    company: "Matic",
    question: "What makes a physician trust it?",
    line: "I came in focused on speed and reliability. Physicians cared about trust and time saved.",
  },
  {
    projectId: "clinicalhours",
    to: "/work/clinicalhours",
    company: "ClinicalHours",
    question: "Who's actually the bottleneck?",
    line: "Clinics weren't struggling to find students. They were struggling to manage them.",
  },
];

/** The method, in four steps. */
export const methodSteps = [
  { n: "1", title: "Name the problem", body: "Pick one outcome a number can answer." },
  { n: "2", title: "Diagnose the drivers", body: "Break it down until each piece is something a team can change." },
  { n: "3", title: "Find the binding constraint", body: "What's limiting the outcome right now? Not what looks biggest." },
  { n: "4", title: "Prove it small", body: "One zone, one KPI set in advance, a matched control. Then scale." },
];

/** FIG. 01: KPI tree for a delivery business. Generic; my framework, not Zipline data. */
export const kpiTree: SystemMapConfig = {
  title: "A KPI tree for a delivery business",
  desc:
    "Operating profit is contribution margin minus fixed costs. Contribution margin is orders fulfilled times margin per order. Orders fulfilled is the lower of demand (customers times order frequency) and supply (merchants times coverage). Margin per order is revenue minus variable cost (energy, materials, wear and tear, ops labor). Fixed costs are sites, salaries and insurance. Levers: grow demand, grow supply, improve economics.",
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
      caption: "More customers, or more orders each. Only pays if supply has room.",
    },
    {
      id: "supply",
      label: "Grow supply",
      color: "var(--clinical-text)",
      caption: "More merchants raise the ceiling. Only pays if supply is the bottleneck.",
    },
    {
      id: "economics",
      label: "Improve economics",
      color: "var(--zipline-text)",
      caption: "Make more or spend less on every order.",
    },
  ],
  caption: "Pick a lever to see what it moves.",
};

export const ziplineDecisions: DecisionRow[] = [
  {
    call: "Start from the binding constraint, not the biggest-looking lever",
    gaveUp: "Pushing on every lever at once",
    why: "If merchants cap orders, more demand just builds a waitlist.",
  },
  {
    call: "Pilot in one zone, against a matched control zone",
    gaveUp: "The speed of a network-wide rollout",
    why: "A control separates the lever from seasonality and noise.",
  },
  {
    call: "One KPI per pilot, picked before it starts",
    gaveUp: "A dashboard that tracks everything",
    why: "Pick the metric afterward and any result looks like a win.",
  },
  {
    call: "Keep fixed costs on their own branch",
    gaveUp: "One blended cost-per-order number",
    why: "A blended number hides whether you need growth or efficiency.",
  },
];

export const ziplineNotClaiming = [
  "I haven't started at Zipline yet. Nothing here describes Zipline's data, plans or my work there.",
  "The KPI tree is my own framework.",
  "Every number in the demo is made up.",
];

export const ziplineStack = ["Databricks SQL", "Python", "Price elasticity", "Experiment design", "SARIMA forecasting", "KPI trees"];
