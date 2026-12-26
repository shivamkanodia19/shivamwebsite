/**
 * Shared case identity data (landing cards, covers, NextCase links).
 * Every number here must exist in the fact base (review/BRIEF.md section 1)
 * with the corrected wording from DECISIONS / OVERRIDES / verify-*.md.
 * Never use the en dash or em dash characters in this file's strings.
 */

export type CaseSlug = "matic" | "legends" | "clinicalhours";

export type CaseCard = {
  headline: string;
  summary: string;
  /** the outcome as one plain sentence, shown after the headline on the home page. No figures here: those live on the case pages. */
  result: string;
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
      result: "In testing, they approved most drafts on the first pass.",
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
      result: "I modeled which items could cost fans less and still grow revenue.",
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
      result: "Our partner clinic moved its whole volunteer program onto it.",
      cta: "Read the case",
    },
  },
};

/** Roles without a case page: the row links to the company site. */
export const zipline = {
  company: "Zipline",
  role: "Commercial Strategy & Operations Intern",
  when: "Spring 2027",
  mark: "/brand/zipline-mark.png",
  site: "https://www.zipline.com/",
  headline: "Commercial operations team, Austin.",
  result: "",
} as const;

export const ithil = {
  company: "Ithil Labs",
  role: "Co-founder & COO",
  when: "Nov 2026 to now",
  mark: "/brand/ithil-mark.png",
  site: "https://www.ithillabs.com",
  headline: "Small, specialized AI models that companies can own.",
  result: "Funded pilots with Whataburger and Althais. On medical coding, ours beat a much larger model.",
} as const;

/** Landing order: incoming first, then most recent. */
export const experienceOrder: (CaseSlug | "zipline" | "ithil")[] = ["zipline", "ithil", "matic", "legends", "clinicalhours"];
