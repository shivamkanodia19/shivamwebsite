export type Build = {
  id: string;
  kicker: string;
  title: string;
  line: string;
  receipts: string[];
  chips: string[];
  shot?: { src: string; alt: string };
  diagram?: boolean;
  href?: string;
  linkLabel?: string;
};

export const builds: Build[] = [
  {
    id: "trader",
    kicker: "Autonomous trading",
    title: "A trader where the risk engine has the last word.",
    line: "A separate build from Temper: a stock and options trader. AI agents suggest trades. Fixed rules decide which ones go through.",
    receipts: ["Every order passes a deterministic risk check", "No live order without manual confirmation"],
    chips: ["Stocks + options", "Risk-gated", "Rules over the model"],
    diagram: true,
  },
  {
    id: "sideline-saturday",
    kicker: "Multiplayer game",
    title: "Two-player football on a real physics engine.",
    line: "Sideline Saturday is an online head-to-head football game on a real-time physics sim.",
    receipts: [],
    chips: ["2-player online", "Real-time sim", "Physics engine"],
    shot: { src: "/img/sideline-saturday-catch.png", alt: "Sideline Saturday gameplay" },
  },
  {
    id: "alphaforge",
    kicker: "Social trading",
    title: "Temper's earlier social leaderboard.",
    line: "Strava for paper trading, from back when Temper's repo was called AlphaForge. It had a live feed, and the leaderboard only counted verified accounts.",
    receipts: [],
    chips: ["Paper accounts", "Leaderboard", "Risk-adjusted"],
    shot: { src: "/img/alphaforge-leaderboard.png", alt: "Temper's earlier social leaderboard" },
  },
  {
    id: "felt",
    kicker: "Multiplayer card game",
    title: "Poker and blackjack with a coach built in.",
    line: "Felt is multiplayer Hold'em against an AI opponent. The blackjack table gives you strategy hints as you play.",
    receipts: [],
    chips: ["Realtime multiplayer", "Poker AI", "Strategy hints"],
    shot: { src: "/img/felt-blackjack.png", alt: "Felt blackjack table" },
    href: "https://felt.bet",
    linkLabel: "Play it",
  },
];

export type CompetitionProject = {
  id: string;
  name: string;
  type: string;
  description: string;
  ownership?: string;
  proof: string;
};

export const competitionProjects: CompetitionProject[] = [
  {
    id: "persona",
    name: "Persona",
    type: "Digital identity",
    description: "A digital identity product concept.",
    proof: "2nd place, Product@TAMU Ideathon",
  },
  {
    id: "jpmorgan",
    name: "JPMorgan Chase app redesign",
    type: "Consumer finance",
    description: "A redesign of the Chase consumer banking app.",
    proof: "3rd place, Product@TAMU",
  },
  {
    id: "finseek",
    name: "FinSeek",
    type: "Fraud detection",
    description: "A full-stack fraud detection platform.",
    ownership: "I built the model ensemble, API, risk dashboard, and containerized delivery.",
    proof: "Built at TAMUHack",
  },
  {
    id: "clara",
    name: "Clara",
    type: "Healthcare workflow",
    description: "An AI voice intake concept for clinical pre-visit workflows.",
    ownership: "I designed the flow from a conversation to structured clinical info.",
    proof: "Working workflow prototype",
  },
  {
    id: "celvio",
    name: "Celvio",
    type: "Medical device",
    description: "A wearable NMES rehabilitation concept.",
    ownership: "I owned product strategy, the business case, PCB layout, and the pulse generator circuitry.",
    proof: "Business case and product demonstration",
  },
  {
    id: "study-buddy",
    name: "Study Buddy",
    type: "AI study tools",
    description: "Personalized AI study tools.",
    proof: "Built and presented at Google Labs Make-A-Thon",
  },
  {
    id: "blackjack-simulator",
    name: "Blackjack Simulator",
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
