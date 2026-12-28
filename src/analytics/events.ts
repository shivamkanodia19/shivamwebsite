export type AnalyticsEventProperties = {
  $pageview: Record<string, never>;
  section_viewed: {
    section_id: string;
    section_label: string;
    visibility_threshold: number;
  };
  section_engaged: { section_id: string; active_milliseconds: number };
  /** active time on one page, sent when the visitor leaves it or hides the tab */
  page_time: { page_id: string; active_milliseconds: number; scroll_percent: number };
  /** active time with one section at reading height */
  section_time: { page_id: string; section_id: string; active_milliseconds: number };
  demo_used: { page_id: string };
  element_clicked: {
    element_id: string;
    label: string;
    section_id: string;
    destination_type: string;
  };
  project_opened: { project_id: string; project_name: string };
  resume_viewed: { placement: string };
  pitch_opened: Record<string, never>;
  contact_clicked: { channel: "email" | "linkedin" };
};

export type AnalyticsEventName = keyof AnalyticsEventProperties;

export const analyticsValueRegistry = {
  channel: ["email", "linkedin"],
  destination_type: ["email", "external", "linkedin", "pitch", "project", "resume"],
  element_id: [
    "contact-email",
    "contact-linkedin",
    "footer-resume",
    "hero-resume",
    "hero-work",
    "hero-zipline",
    "ithil-site",
    "nav-contact",
    "nav-projects",
    "nav-recognition",
    "nav-selected",
    "nav-resume",
    "nav-work",
    "powerlifting",
    "pitch-resume",
    "research-poster",
    "build-felt",
    "build-sticky-markdown-notes",
    "case-back",
    "case-clinical-site",
    "case-legends-site",
    "case-matic-site",
    "case-zipline-site",
    "temper-bots",
    "temper-dashboard",
  ],
  label: [
    "All experience",
    "ClinicalHours site",
    "Contact",
    "Email",
    "Explore work",
    "Felt",
    "Ithil Labs",
    "Legends site",
    "LinkedIn",
    "Matic site",
    "Powerlifting",
    "Projects",
    "Recognition",
    "Research poster",
    "Resume",
    "Selected work",
    "Sticky Markdown Notes",
    "Temper",
    "Temper dashboard",
    "Work",
    "Zipline",
    "Zipline site",
  ],
  page_id: ["home", "projects", "matic", "legends", "clinicalhours", "pitch"],
  placement: ["footer", "hero", "navigation", "pitch", "resume-section"],
  project_id: ["case-study", "cattle-futures-research", "celvio", "clara", "clinicalhours", "finseek", "legends", "matic", "persona", "projects", "temper", "zipline"],
  project_name: ["Case Study", "Cattle Futures Research", "Celvio", "Clara", "ClinicalHours", "FinSeek", "Legends Global", "Matic", "Persona", "Projects", "Temper", "Zipline"],
  section_id: ["beyond", "builds", "business", "clinicalhours", "competitions", "contact", "hero", "menus", "pilot", "product", "redesign", "try-first", "options-bots", "projects", "recognition", "research", "resume", "selected", "work"],
  section_label: ["ClinicalHours", "Experience", "Hackathon projects", "Outside work", "Personal builds", "Recognition", "Research", "Resume", "Selected work", "Work"],
} as const;
