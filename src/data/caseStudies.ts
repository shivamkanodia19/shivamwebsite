export type CaseTone = "matic" | "legends" | "clinical";

export type ResultLine = {
  label: string;
  value: string;
};

export type ProcessStep = {
  title: string;
  detail: string;
};

export type InternshipProject = {
  number: string;
  title: string;
  what: string;
  result: string;
};

export type SingleProjectCase = {
  card: CaseCard;
  stack: string[];
  kind: "single";
  slug: "matic" | "clinicalhours";
  tone: CaseTone;
  company: string;
  role: string;
  when: string;
  where: string;
  site: string;
  siteLabel: string;
  logo: string;
  logoClass: string;
  title: string;
  lede: string;
  results: ResultLine[];
  processLabel: string;
  processTitle: string;
  steps: ProcessStep[];
  deliverableTitle: string;
};

export type MultiProjectCase = {
  card: CaseCard;
  stack: string[];
  kind: "multi";
  slug: "legends";
  tone: CaseTone;
  company: string;
  role: string;
  when: string;
  where: string;
  site: string;
  siteLabel: string;
  logo: string;
  logoClass: string;
  title: string;
  lede: string;
  results: ResultLine[];
  projects: InternshipProject[];
};

export type CaseStudy = SingleProjectCase | MultiProjectCase;

export type HeadlineMetric = {
  value: string;
  label: string;
};

export type CaseCard = {
  headline: string;
  summary: string;
  metrics: [HeadlineMetric, HeadlineMetric];
};

export const caseStudies: Record<"matic" | "legends" | "clinicalhours", CaseStudy> = {
  matic: {
    kind: "single",
    slug: "matic",
    tone: "matic",
    card: {
      headline: "An AI inbox that gives physicians back 90 minutes a day.",
      summary: "I built PulseMatic, which drafts replies to refill, lab, and chart requests inside Matic's flagship product.",
      metrics: [
        { value: "~90 min", label: "saved per physician, per day" },
        { value: "90%", label: "of drafts approved on first pass" },
      ],
    },
    stack: ["Python", "Retrieval pipeline", "LLM evaluation", "Cloud Run", "CI/CD"],
    company: "Matic",
    role: "Software Engineering Intern",
    when: "Jun to Aug 2026",
    where: "Plano, part-time",
    site: "https://maticinside.ai/",
    siteLabel: "maticinside.ai",
    logo: "/brand/matic-logo-dark.svg",
    logoClass: "case-logo-matic",
    title: "PulseMatic, the physician inbox.",
    lede: "Physicians lose hours a day to refill, lab, and chart requests. I built PulseMatic, an AI inbox inside Provider AI, Matic's flagship product, that drafts those replies and sends anything it can't support to a physician.",
    results: [
      { label: "Time saved", value: "About 90 minutes per physician per day" },
      { label: "Daily tasks automated", value: "50 to 100 refill, lab, and chart tasks" },
      { label: "First-pass approval", value: "90% in physician review" },
      { label: "Retrieval vs. full-chart prompts", value: "64% lower latency, 82% lower token cost" },
    ],
    processLabel: "Build",
    processTitle: "How I built it",
    steps: [
      { title: "Sat with physicians", detail: "I turned physician feedback into user stories and acceptance criteria before writing code." },
      { title: "Retrieved, didn't dump", detail: "I replaced full-chart prompts with retrieval of only the relevant chart sections in the Python pipeline. That cut latency 64% and token cost 82%." },
      { title: "Gated every draft", detail: "Accuracy checks run first. Supported drafts go to the physician to confirm; everything else escalates." },
      { title: "Shipped inside the product", detail: "I set up CI/CD on Cloud Run and shipped into Provider AI for physician testing." },
    ],
    deliverableTitle: "How the workflow works",
  },
  legends: {
    kind: "multi",
    slug: "legends",
    tone: "legends",
    card: {
      headline: "A pricing model for 1,400+ items at AT&T Stadium.",
      summary: "I modeled food and beverage pricing for the Cowboys' stadium, then built a menu platform for the wider Legends portfolio.",
      metrics: [
        { value: "$3.6M", label: "projected annual revenue uplift" },
        { value: "400+", label: "venues on the menu platform I built" },
      ],
    },
    stack: ["Python", "Databricks SQL", "Price elasticity", "A/B test design", "AI agent workflows", "Dashboards"],
    company: "Legends Global",
    role: "Business Insights Intern",
    when: "Jun to Aug 2026",
    where: "Frisco, part-time",
    site: "https://legendsglobal.com/",
    siteLabel: "legendsglobal.com",
    logo: "/brand/legends-global-logo-dark.svg",
    logoClass: "case-logo-legends",
    title: "Food and beverage work across Legends venues.",
    lede: "I worked on food and beverage pricing and product decisions for AT&T Stadium and the Dallas Cowboys, then turned that work into tools for the rest of the Legends venue portfolio.",
    results: [
      { label: "Pricing model", value: "1,400+ SKUs" },
      { label: "Revenue", value: "$3.6M projected annual uplift" },
      { label: "Menu platform", value: "Built for 400+ venues" },
      { label: "Merchandising", value: "10 behavioral strategies encoded" },
    ],
    projects: [
      {
        number: "01",
        title: "Stadium food and beverage recommendations",
        what: "I benchmarked peer NFL venue sales and DFW fan demographics, then proposed assortment changes and new concepts.",
        result: "Presented recommendations to venue stakeholders.",
      },
      {
        number: "02",
        title: "Pricing model for 1,400+ SKUs",
        what: "I modeled price elasticity and sales heatmaps in Python and Databricks SQL, then designed an A/B pilot for targeted SKUs and stands.",
        result: "$3.6M projected annual revenue uplift.",
      },
      {
        number: "03",
        title: "Menu platform for the venue portfolio",
        what: "I built a menu optimization platform where AI agent workflows and a rule-based system apply 10 behavioral merchandising strategies.",
        result: "Built for 400+ venues to speed guest decisions and shorten lines.",
      },
      {
        number: "04",
        title: "FIFA match revenue dashboard",
        what: "I validated order- and item-level POS data in Databricks SQL and built a dashboard comparing revenue, units, transactions, and average order value across AT&T Stadium FIFA matches.",
        result: "One source of truth for venue stakeholders.",
      },
    ],
  },
  clinicalhours: {
    kind: "single",
    slug: "clinicalhours",
    tone: "clinical",
    card: {
      headline: "The software a free clinic runs its volunteers on.",
      summary: "I co-founded ClinicalHours and led partnerships, pricing, and go-to-market. 1,000+ students signed up.",
      metrics: [
        { value: "+325%", label: "volunteer applications at the pilot clinic" },
        { value: "Top 10%", label: "of Y Combinator applicants" },
      ],
    },
    stack: ["Customer discovery", "Pricing", "Go-to-market", "SQL", "Product"],
    company: "ClinicalHours",
    role: "Co-founder",
    when: "Dec 2025 to May 2026",
    where: "College Station",
    site: "https://clinicalhours.org/",
    siteLabel: "clinicalhours.org",
    logo: "/brand/clinicalhours-logo.png",
    logoClass: "case-logo-clinical",
    title: "The volunteer desk, in software.",
    lede: "Free clinics run on student volunteers and spreadsheets. I co-founded ClinicalHours so clinics can recruit, schedule, and track volunteer hours in one place. Our pilot clinic now runs its whole volunteer program on it.",
    results: [
      { label: "Users", value: "1,000+ student users" },
      { label: "Applications", value: "Up 325% to 150+" },
      { label: "Recruiting time", value: "Down 50%" },
      { label: "Pricing", value: "$750 to $1,250 per clinic per year" },
      { label: "Pilot clinic", value: "BCS Free Health Clinic, full volunteer program" },
    ],
    processLabel: "Founding",
    processTitle: "How we got from idea to a live clinic",
    steps: [
      { title: "Talked to both sides", detail: "I interviewed clinic admins and students, and their answers shaped the roadmap." },
      { title: "Set pricing", detail: "I set pricing at $750 to $1,250 per clinic per year, based on those interviews." },
      { title: "Built one recruiting path", detail: "Role-based intake, review, and onboarding replaced manual coordination." },
      { title: "Moved the clinic over", detail: "BCS Free Health Clinic moved its full volunteer program onto the platform." },
      { title: "Grew through orgs and peers", detail: "My SQL analysis of signup, referral, and retention data shifted marketing to pre-health organizations and peer referrals. We added 300 users in 2 weeks, after 400 in the first 2.5 months." },
    ],
    deliverableTitle: "Clinic workflow and live product",
  },
};

export const experienceOrder = ["matic", "legends", "clinicalhours"] as const;
