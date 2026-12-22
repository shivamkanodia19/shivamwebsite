export type Build = {
  id: string;
  /** card accent, dark enough for small text on white */
  accent: string;
  kicker: string;
  title: string;
  line: string;
  shot?: { src: string; alt: string };
  diagram?: boolean;
  href?: string;
  linkLabel?: string;
};

export const builds: Build[] = [
  {
    id: "trader",
    accent: "#2F5F8A",
    kicker: "Autonomous trading",
    title: "A trader where the risk engine has the last word.",
    line: "A stock and options trader, separate from Temper. AI agents suggest trades, fixed rules check every one, and nothing goes live without my confirmation.",
    diagram: true,
  },
  {
    id: "sideline-saturday",
    accent: "#17734A",
    kicker: "Multiplayer game",
    title: "Two-player football on a real physics engine.",
    line: "Sideline Saturday is an online head-to-head football game on a real-time physics sim.",
    shot: { src: "/img/sideline-saturday-catch.png", alt: "Sideline Saturday gameplay" },
  },
  {
    id: "felt",
    accent: "#8A5A0B",
    kicker: "Multiplayer card game",
    title: "Poker and blackjack with a coach built in.",
    line: "Felt is multiplayer Hold'em against an AI opponent. The blackjack table gives you strategy hints as you play.",
    shot: { src: "/img/felt-blackjack.png", alt: "Felt blackjack table" },
    href: "https://retro-play-chips.vercel.app",
    linkLabel: "Play it",
  },
];

export type CompetitionProject = {
  id: string;
  name: string;
  /** month it was built, e.g. "Oct 2026" */
  date: string;
  /** card accent, dark enough for small text on white */
  accent: string;
  type: string;
  description: string;
  ownership?: string;
  proof: string;
  /** a photo makes the card full width */
  photo?: { src: string; alt: string };
  article?: string;
};

export const problemsWorthSolving = {
  photo: "/img/problems-worth-solving.jpg",
  article: "https://news.engineering.tamu.edu/news/2026/11/05/pitch-competition-spotlights-unsolved-healthcare-problems/",
};

/** Newest first. */
export const competitionProjects: CompetitionProject[] = [
  {
    id: "problems-worth-solving",
    name: "Problems Worth Solving",
    date: "Oct 2026",
    accent: "#7A1F1F",
    type: "Infrastructure",
    description: "Why excavation crews still hit buried utility lines, even with 811 and modern locating tools.",
    ownership: "I talked with public works, contractor safety and pipeline safety experts to find where the process breaks.",
    proof: "Honorable mention, $250",
    photo: { src: problemsWorthSolving.photo, alt: "Shivam holding the $250 honorable mention check at Problems Worth Solving, with two Meloy Program hosts" },
    article: problemsWorthSolving.article,
  },
  {
    id: "clara",
    name: "Clara",
    date: "Oct 2026",
    accent: "#0A7A59",
    type: "Healthcare workflow",
    description: "An AI voice intake concept for clinical pre-visit workflows.",
    ownership: "I designed the flow from a conversation to structured clinical info.",
    proof: "Working workflow prototype",
  },
  {
    id: "celvio",
    name: "Celvio",
    date: "May 2026",
    accent: "#1B6E80",
    type: "Medical device",
    description: "A wearable NMES rehabilitation concept.",
    ownership: "I owned product strategy, the business case, PCB layout, and the pulse generator circuitry.",
    proof: "Business case and product demonstration",
  },
  {
    id: "finseek",
    name: "FinSeek",
    date: "Feb 2026",
    accent: "#B03A2E",
    type: "Fraud detection",
    description: "A full-stack fraud detection platform.",
    ownership: "I built the model ensemble, API, risk dashboard, and containerized delivery.",
    proof: "Built at TAMUHack",
  },
  {
    id: "jpmorgan",
    name: "JPMorgan Chase app redesign",
    date: "Dec 2025",
    accent: "#2F5F8A",
    type: "Consumer finance",
    description: "A redesign of the Chase consumer banking app.",
    proof: "3rd place, Product@TAMU",
  },
  {
    id: "persona",
    name: "Persona",
    date: "Nov 2025",
    accent: "#5A3E91",
    type: "Digital identity",
    description: "A digital identity product concept.",
    proof: "2nd place, Product@TAMU Ideathon",
  },
  {
    id: "study-buddy",
    name: "Study Buddy",
    date: "Oct 2025",
    accent: "#8A5A0B",
    type: "AI study tools",
    description: "Personalized AI study tools.",
    proof: "Presented at Google Labs Make-A-Thon",
  },
  {
    id: "blackjack-simulator",
    name: "Blackjack Simulator",
    date: "Aug 2025",
    accent: "#17734A",
    type: "Training simulator",
    description: "A React blackjack training simulator.",
    ownership: "I designed it in Figma and shipped it.",
    proof: "Designed and deployed",
  },
];

export type Tool = { name: string; blurb: string; mark: string; href?: string; linkLabel?: string };

export const tools: Tool[] = [
  {
    name: "Sticky Markdown Notes",
    blurb: "Desktop notes my AI agents can read, so any note becomes context they can act on.",
    mark: "≡",
    href: "https://github.com/shivamkanodia19/sticky-markdown-note",
    linkLabel: "GitHub",
  },
  {
    name: "Google Tasks Sync",
    blurb: "Syncs Google Tasks with my AI agents. Tag a task and an agent picks it up.",
    mark: "✓",
  },
];

export const recognition = [
  { title: "Top 10% of Y Combinator applicants", detail: "ClinicalHours" },
  { title: "Aggie Venture Fund", detail: "Cohort 6" },
  { title: "EH EDGE", detail: "1 of 35, 2026 cohort" },
  { title: "Meloy Bullet Pitch", detail: "3rd of 60" },
  { title: "Good Bull Pitch", detail: "3rd place" },
  { title: "Student Research Week", detail: "Presented, Texas A&M" },
] as const;
