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
  /** wordmark or full logo, for case covers */
  logo: string;
  /** square app-icon style mark, for the small logo tiles */
  mark: string;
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
    logo: "/brand/zipline-mark.png",
    mark: "/brand/zipline-mark.png",
    site: "https://www.zipline.com/",
    siteLabel: "zipline.com",
    card: {
      headline: "Next up: commercial strategy at Zipline.",
      summary: "I'm joining the Commercial Operations team in Austin in spring 2027. Here's how I'd think about growing drone delivery.",
      metrics: [
        { value: "Spring '27", label: "start date" },
        { value: "Austin", label: "Commercial Operations team" },
      ],
      cta: "How I'm thinking about it",
    },
  },
  matic: {
    slug: "matic",
    company: "Matic",
    role: "Product Engineering Intern",
    place: "Plano",
    when: "Jun to Aug 2026",
    logo: "/brand/matic-logo-dark.svg",
    mark: "/brand/matic-mark.svg",
    site: "https://maticinside.ai/",
    siteLabel: "maticinside.ai",
    card: {
      headline: "An AI inbox that drafts replies for physicians.",
      summary: "I led the build of PulseMatic, built to handle 50 to 100 refill, lab, and chart tasks a day, now in physician testing. It's integrated into Provider AI.",
      metrics: [
        { value: "~90 min", label: "projected time back per physician, per day" },
        { value: "90%", label: "of drafts approved on first pass, in physician testing" },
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
    mark: "/brand/legends-mark.png",
    site: "https://legendsglobal.com/",
    siteLabel: "legendsglobal.com",
    card: {
      headline: "Pricing and menus for AT&T Stadium & the Dallas Cowboys.",
      summary: "Modeled fan-friendly pricing, benchmarked 10+ NFL venues, recommended two new concepts and designed a pilot. The tools are designed to scale across Legends' 400+ venues.",
      metrics: [
        { value: "$3.6M", label: "projected annual uplift from fan-friendly pricing" },
        { value: "1,400+", label: "SKUs modeled from historical elasticity" },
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
    when: "Dec 2025 to Jul 2026",
    logo: "/brand/clinicalhours-mark.png",
    mark: "/brand/clinicalhours-mark.png",
    site: "https://clinicalhours.org/",
    siteLabel: "clinicalhours.org",
    card: {
      headline: "Volunteer software for free clinics.",
      summary: "I ran partnerships, pricing and growth. 1,000+ students signed up, and our partner clinic moved its whole volunteer program onto it.",
      metrics: [
        { value: "+325%", label: "volunteer applications at our partner clinic" },
        { value: "Top 10%", label: "of Y Combinator applicants" },
      ],
      cta: "Read the case",
    },
  },
};

/** Ithil Labs has no case page: its row links to the company site. Client names stay off the site. */
export const ithil = {
  company: "Ithil Labs",
  role: "Co-founder & COO",
  when: "Nov 2026 to now",
  mark: "/brand/ithil-mark.png",
  site: "https://www.ithillabs.com",
  headline: "Small, specialized AI models that companies can own. Funded pilots with Whataburger and Althais.",
  metric: { value: "+27%", label: "medical coding case accuracy vs. a 120B model" },
} as const;

/** Landing order: incoming first, then most recent. */
export const experienceOrder: (CaseSlug | "ithil")[] = ["zipline", "ithil", "matic", "legends", "clinicalhours"];
