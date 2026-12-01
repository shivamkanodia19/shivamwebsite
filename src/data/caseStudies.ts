/**
 * Shared case identity data (landing cards, covers, NextCase links).
 * Every number here must exist in the fact base (review/BRIEF.md section 1)
 * with the corrected wording from DECISIONS / OVERRIDES / verify-*.md.
 * Never use the en dash or em dash characters in this file's strings.
 */

export type CaseSlug = "zipline" | "matic" | "legends" | "clinicalhours";

export type HeadlineMetric = {
  value: string;
  label: string;
};

export type CaseCard = {
  headline: string;
  summary: string;
  metrics: [HeadlineMetric, HeadlineMetric];
  /** optional breadth chips under the summary */
  chips?: string[];
  cta: string;
};

export type CaseIdentity = {
  slug: CaseSlug;
  company: string;
  role: string;
  /** city shown after the role, e.g. "Plano" */
  place: string;
  /** date pill, e.g. "Jun to Aug 2026" */
  when: string;
  logo: string;
  site: string;
  siteLabel: string;
  card: CaseCard;
};

export const caseStudies: Record<CaseSlug, CaseIdentity> = {
  zipline: {
    slug: "zipline",
    company: "Zipline",
    role: "Commercial Strategy & Operations Intern",
    place: "Austin",
    when: "Spring 2027",
    logo: "/brand/zipline-logo.png",
    site: "https://www.zipline.com/",
    siteLabel: "zipline.com",
    card: {
      headline: "Next: commercial strategy for drone delivery.",
      summary: "I'm joining Zipline's Commercial Operations team this spring. How I'd think about growing drone delivery: more orders, more merchants, better unit economics.",
      metrics: [
        { value: "Spring '27", label: "start date" },
        { value: "Commercial Ops", label: "team, Austin" },
      ],
      cta: "What I'm walking in with",
    },
  },
  matic: {
    slug: "matic",
    company: "Matic",
    role: "Software Engineering Intern",
    place: "Plano",
    when: "Jun to Aug 2026",
    logo: "/brand/matic-logo-dark.svg",
    site: "https://maticinside.ai/",
    siteLabel: "maticinside.ai",
    card: {
      headline: "An AI inbox that drafts physicians' replies, and knows when not to.",
      summary: "I led the build of PulseMatic, which handles 50 to 100 refill, lab, and chart tasks a day and is integrated into Provider AI, Matic's flagship product, now in physician testing.",
      metrics: [
        { value: "~90 min", label: "a day it's built to give back to each physician" },
        { value: "90%", label: "of drafts approved by physicians on first pass" },
      ],
      cta: "Read the case",
    },
  },
  legends: {
    slug: "legends",
    company: "Legends Global",
    role: "Business Insights Intern",
    place: "Frisco",
    when: "Jun to Aug 2026",
    logo: "/brand/legends-global-logo-dark.svg",
    site: "https://legendsglobal.com/",
    siteLabel: "legendsglobal.com",
    card: {
      headline: "Pricing, menus, and new concepts for AT&T Stadium, with tools designed to scale to 400+ venues.",
      summary: "Three projects for the Dallas Cowboys' stadium, from a pricing model to a menu-board optimizer, presented to venue and F&B stakeholders.",
      metrics: [
        { value: "$3.6M", label: "projected annual uplift from fan-friendly pricing" },
        { value: "1,400+", label: "SKUs modeled in Databricks SQL" },
      ],
      chips: ["Pricing", "Menu boards", "New concepts", "POS data"],
      cta: "Read the case",
    },
  },
  clinicalhours: {
    slug: "clinicalhours",
    company: "ClinicalHours",
    role: "Co-founder",
    place: "College Station",
    when: "Dec 2025 to May 2026",
    logo: "/brand/clinicalhours-logo.png",
    site: "https://clinicalhours.org/",
    siteLabel: "clinicalhours.org",
    card: {
      headline: "The software a free clinic runs its volunteers on.",
      summary: "I co-founded ClinicalHours and led partnerships, pricing, and go-to-market. 1,000+ students signed up, and our pilot clinic moved its whole volunteer program onto it.",
      metrics: [
        { value: "+325%", label: "volunteer applications at the pilot clinic" },
        { value: "Top 10%", label: "of Y Combinator applicants" },
      ],
      cta: "Read the case",
    },
  },
};

/** Landing order: incoming first, then chronology. */
export const experienceOrder: CaseSlug[] = ["zipline", "matic", "legends", "clinicalhours"];
