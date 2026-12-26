/* ClinicalHours case page data. */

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

/* ---------- 04: recognition ---------- */

export const chRecognition = [
  { title: "Good Bull Pitch", detail: "3rd place" },
  { title: "Texas A&M Ideas Challenge", detail: "Finalist" },
  { title: "Meloy Bullet Pitch", detail: "3rd of 60" },
  { title: "Meloy Accelerator", detail: "Joined, with a grant" },
  { title: "Y Combinator application", detail: "Top 10% of applicants" },
];
