import type { CaseSlug } from "@/data/caseStudies";

/**
 * The landing page reads every role through the same four stages.
 * Each line restates a fact already on that role's case page; add nothing new here.
 * Never use the en dash or em dash characters in this file's strings.
 */
export const loopStages = [
  { id: "find", label: "Find the bottleneck", short: "Bottleneck" },
  { id: "call", label: "Make the call", short: "The call" },
  { id: "build", label: "Build the fix", short: "The build" },
  { id: "run", label: "Run it, measure it", short: "Result" },
] as const;

export type LoopStageId = (typeof loopStages)[number]["id"];

export type LoopRow = { find: string; call: string; build: string; run: { value: string; label: string } };

export const loopRows: Record<CaseSlug, LoopRow> = {
  zipline: {
    find: "Is growth capped by demand, supply or margin? A driver tree tells you where to look.",
    call: "Start from the bottleneck, not the biggest-looking lever.",
    build: "One zone, a few weeks, one KPI picked in advance, a matched control.",
    run: { value: "Spring '27", label: "start date, Commercial Operations in Austin" },
  },
  matic: {
    find: "Physicians lose hours to refill requests, lab results and chart updates.",
    call: "Rules decide what's safe to draft before any model runs.",
    build: "PulseMatic: an AI inbox that drafts the reply. A physician approves every message.",
    run: { value: "~90 min", label: "projected time back per physician, per day" },
  },
  legends: {
    find: "Fans notice prices. Where does a lower price bring in enough extra sales to pay for itself?",
    call: "A break-even bar for each item. Only what clears it goes to the pilot.",
    build: "A price elasticity model across 1,400+ SKUs, and an A/B pilot designed for targeted stands.",
    run: { value: "$3.6M", label: "projected annual uplift from fan-friendly pricing" },
  },
  clinicalhours: {
    find: "Students weren't the bottleneck. Clinics were.",
    call: "Free clinics, not hospitals. One clinic, its whole volunteer program.",
    build: "Volunteer management software, deployed at our partner clinic.",
    run: { value: "+325%", label: "volunteer applications at our partner clinic" },
  },
};
