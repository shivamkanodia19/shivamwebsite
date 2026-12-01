import type { ChapterItem, DecisionRow, Receipt } from "@/components/board";

/*
 * ClinicalHours case page copy. Every number here comes from the fact base
 * (BRIEF 1.4 with DECISIONS / OVERRIDES / verify-* corrections):
 * 1,000+ students (owner-confirmed), +325% and 150+ applications, -50% recruiting
 * time, top 10% of YC applicants, $750 to $1,250 per clinic per year.
 * Proposed automations are always labeled proposed. No en/em dashes in visible text.
 */

export const chMeta = ["Co-founder", "ClinicalHours", "Dec 2025 to May 2026", "College Station"];

export const chReceipts: Receipt[] = [
  { value: "1,000+", label: "students signed up" },
  { value: "+325%", label: "volunteer applications at our partner clinic, vs. its manual process", status: "MVP DEPLOYED" },
  { value: "-50%", label: "recruiting time vs. the clinic's manual process", status: "MVP DEPLOYED" },
];

export const chOwned = [
  "Clinic partnerships, from discovery calls to our first deployment",
  "Pricing, set from what clinic admins told us",
  "Go-to-market, including the SQL work that refocused our growth",
  "The roadmap, rebuilt around how clinics run their volunteers",
];

export const chChapters: ChapterItem[] = [
  { id: "pivots", number: "01", title: "Two pivots" },
  { id: "pilot", number: "02", title: "Deployed at a clinic" },
  { id: "growth", number: "03", title: "Try it: growth" },
  { id: "business", number: "04", title: "The business" },
  { id: "calls", number: "05", title: "The calls" },
];

/* ---------- FIG. 01: two pivots ---------- */

export type PivotStation = { step: string; title: string; sub: string };
export type PivotInsight = { quote: string; source: string };

export const pivotStations: PivotStation[] = [
  { step: "Start", title: "Marketplace for students", sub: "find, apply, track" },
  { step: "Pivot 1", title: "Free clinics, not hospitals", sub: "a new customer for the same tool" },
  { step: "Pivot 2", title: "Workforce ops for clinics", sub: "recruit · screen · onboard · schedule · track hours" },
];

export const pivotInsights: PivotInsight[] = [
  { quote: "Big hospitals already run volunteer software.", source: "a hospital volunteer manager, paraphrased" },
  { quote: "Clinics need help managing volunteers, not finding them.", source: "what we took from free clinic discovery" },
];

/* ---------- FIG. 02: the volunteer desk, before and after ---------- */

export const beforeSources = ["Email threads", "Spreadsheets", "Calendar", "PDF forms", "Text threads"];

export type PipelineStage = { id: string; label: string; sub: string; portal: "student" | "admin" };

export const pipeline: PipelineStage[] = [
  { id: "apply", label: "Waitlist / Apply", sub: "no account needed", portal: "student" },
  { id: "review", label: "Review", sub: "full applicant history", portal: "admin" },
  { id: "interview", label: "Interview", sub: "synced to clinic calendar", portal: "admin" },
  { id: "onboard", label: "Onboarding", sub: "templated email by position", portal: "admin" },
  { id: "schedule", label: "Scheduled", sub: "volunteer schedule", portal: "admin" },
  { id: "hours", label: "Hours tracked", sub: "per volunteer", portal: "student" },
];

export const proposedRules = [
  { trigger: "applicant submitted", condition: "complete?", action: "route to review" },
  { trigger: "onboarding incomplete", condition: "2 weeks?", action: "remind" },
  { trigger: "month end", condition: "active?", action: "send evaluation" },
];

export const shippedToPilot = [
  "A waitlist that needs no account",
  "Interview scheduling synced to the clinic's calendar",
  "Templated bulk email by position",
  "CSV import of every existing volunteer",
  "Full applicant history in one place",
];

export const askedNext = [
  "Automations that route, remind and evaluate",
  "Per-role onboarding checklists",
  "Monthly volunteer evaluations",
];

/* ---------- 04: recognition ---------- */

export const chRecognition = [
  { title: "Good Bull Pitch", detail: "3rd place" },
  { title: "Texas A&M Ideas Challenge", detail: "Finalist" },
  { title: "Meloy Bullet Pitch", detail: "3rd place" },
  { title: "Meloy Accelerator", detail: "Joined, with a grant" },
  { title: "Y Combinator", detail: "Top 10% of applicants" },
];

/* ---------- 05: calls ---------- */

export const chDecisions: DecisionRow[] = [
  {
    call: "Free clinics, not hospitals.",
    gaveUp: "Bigger budgets and bigger names.",
    why: "A hospital volunteer manager told us big hospitals already have volunteer software. Our first free clinic was still on email and spreadsheets.",
  },
  {
    call: "Build for the clinic coordinator.",
    gaveUp: "The student marketplace as the center of the product.",
    why: "Coordinators were buried in email threads and spreadsheets. So the product had to save their time.",
  },
  {
    call: "One clinic, its whole program.",
    gaveUp: "A bigger headline: lots of clinics each trying a piece.",
    why: "Running one clinic's whole program showed us every handoff that breaks. Their next asks became the roadmap.",
  },
  {
    call: "Narrow marketing to pre-health orgs and peer referrals.",
    gaveUp: "Reach across every channel at once.",
    why: "SQL on signups, referrals and retention pointed there. Growth picked up within two weeks.",
  },
];

export const chNotClaiming = [
  "ClinicalHours was pre-revenue while I was there. The price range came from discovery, not signed contracts.",
  "The numbers come from one partner clinic, measured against its own manual process.",
  "1,000+ is students who signed up, not clinics.",
  "The automations and the credential check in Fig. 02 are proposed or in development. We didn't ship them while I was there.",
];

export const chStack = ["Customer discovery", "Pricing", "Go-to-market", "SQL", "React", "TypeScript", "Supabase", "LLMs", "Automated outreach"];
