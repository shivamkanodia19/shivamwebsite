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
    title: "Agents propose. Rails decide.",
    line: "A stock and options trader where AI agents suggest trades and a deterministic risk engine has the final say on every order.",
    receipts: ["294 unit tests", "0 live orders without manual confirmation"],
    chips: ["Stocks + options", "Risk-gated", "Test-covered engine"],
    diagram: true,
  },
  {
    id: "sideline-saturday",
    kicker: "Multiplayer game",
    title: "Two-player football on a real physics engine.",
    line: "Sideline Saturday is an online head-to-head football game running a real-time physics simulation.",
    receipts: ["221 unit and end-to-end tests", "Brier score 0.086 on 100k seeded plays (measured locally)", "120 FPS (measured locally)"],
    chips: ["2-player online", "Real-time sim", "Physics engine"],
    shot: { src: "/img/sideline-saturday-catch.png", alt: "Sideline Saturday gameplay" },
  },
  {
    id: "alphaforge",
    kicker: "Social trading",
    title: "Strava for paper trading.",
    line: "AlphaForge is a social paper-trading app with a live feed and a leaderboard that only counts verified accounts.",
    receipts: [],
    chips: ["Paper accounts", "Leaderboard", "Risk-adjusted"],
    shot: { src: "/img/alphaforge-leaderboard.png", alt: "AlphaForge leaderboard" },
  },
  {
    id: "felt",
    kicker: "Multiplayer card game",
    title: "Poker and blackjack, coached.",
    line: "Felt is multiplayer Hold'em with an AI opponent, plus blackjack with live strategy hints.",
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
    ownership: "I designed the flow from conversation to structured clinical information.",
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
    ownership: "I designed it in Figma and deployed it.",
    proof: "Designed and deployed",
  },
];

export type Tool = { name: string; blurb: string; mark: string; href?: string; linkLabel?: string };

export const tools: Tool[] = [
  {
    name: "Sticky Markdown Notes",
    blurb: "Desktop notes wired into an agent system, so each note becomes context the agents can act on.",
    mark: "≡",
    href: "https://github.com/shivamkanodia19/sticky-markdown-note",
    linkLabel: "GitHub",
  },
  {
    name: "Google Tasks Sync",
    blurb: "Syncs Google Tasks with cloud agents, so tagging a task kicks off an autonomous run.",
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
