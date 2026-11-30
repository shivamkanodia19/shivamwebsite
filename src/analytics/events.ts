export type AnalyticsEventProperties = {
  $pageview: Record<string, never>;
  section_viewed: {
    section_id: string;
    section_label: string;
    visibility_threshold: number;
  };
  section_engaged: { section_id: string; active_milliseconds: number };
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
    "nav-projects",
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
    "temper-bots",
  ],
  label: [
    "All experience",
    "ClinicalHours site",
    "Email",
    "Explore work",
    "Felt",
    "Legends site",
    "LinkedIn",
    "Matic site",
    "Powerlifting",
    "Projects",
    "Research poster",
    "Resume",
    "Selected work",
    "Sticky Markdown Notes",
    "Temper",
    "Work",
    "Zipline",
  ],
  placement: ["footer", "hero", "navigation", "pitch", "resume-section"],
  project_id: ["case-study", "cattle-futures-research", "celvio", "clara", "clinicalhours", "finseek", "legends", "matic", "persona", "projects", "temper"],
  project_name: ["Case Study", "Cattle Futures Research", "Celvio", "Clara", "ClinicalHours", "FinSeek", "Legends Global", "Matic", "Persona", "Projects", "Temper"],
  section_id: ["builds", "clinicalhours", "contact", "hero", "options-bots", "projects", "recognition", "research", "resume", "selected", "work"],
  section_label: ["ClinicalHours", "Experience", "Hackathon projects", "Outside work", "Personal builds", "Recognition", "Research", "Resume", "Selected work", "Work"],
} as const;
