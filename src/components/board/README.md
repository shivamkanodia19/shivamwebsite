# Proof Board components

Shared building blocks for the case pages. Import everything from `@/components/board`.
Visual system: dark ink canvas with one signal color (`--signal`), raised tiles for things you look at, **near-black wells only for things you can try** (demos). Pointer effects (glow, trailing ring, tile spotlights, scroll reveals) live in `src/components/fx/SiteFx.tsx` and are decorative only.

Keep case pages light: one or two things to try per page, and `FlowLine` (a row of steps on a wire) wherever a full diagram would only be showing order.

Hard content rules (OVERRIDES / DECISIONS): every number from the fact base with its honest status; at most 4 numbers per detail page outside demos; no count-ups, carousels, gradient text, glow, emoji; never the en dash or em dash characters in visible text (write "to" or "-"); synthetic demo data always labeled.

## Page skeleton

```tsx
import { Board, CaseCover, CaseLayout, Chapter, ChapterNav, DemoTile, DemoReadouts, Figure, NextCase, NotClaiming, Slider, StackLine, SystemMap, Tile } from "@/components/board";
import "./legends.css"; // page CSS lives next to the page: src/pages/cases/<page>.css

export function LegendsPage() {
  return (
    <CaseLayout accent="legends" current="legends" title="Legends Global case study | Shivam Kanodia">
      <CaseCover
        logo={{ src: "/brand/legends-global-logo-dark.svg", alt: "Legends Global logo", invert: true }}
        meta={["Business Insights Intern", "Legends Global", "Jun to Aug 2026", "Frisco"]}
        thesis="One stadium, three questions, and tools designed to scale to 400+ venues."
        receipts={[{ value: "$3.6M", label: "projected annual uplift", status: "PROJECTED" }]}
        owned={{ items: ["...", "..."] }}
      />
      <ChapterNav items={[{ id: "brief", number: "01", title: "The brief" }, { id: "pricing", number: "02", title: "Pricing" }]} />
      <Chapter id="brief" number="01" title="The brief" visual={
        <Board>
          <Figure span={12} number="02" label="SYSTEM MAP" title="Four subsystems, one data spine" badge="illustrative" legend={[{ label: "data", kind: "solid" }]}>
            <SystemMap config={legendsMap} filters />
          </Figure>
          <DemoTile span={8} kicker="LIVE DEMO · 01" title="Move the price. Watch units and revenue disagree." onReset={reset} caption="What this shows: ...">
            <Slider label="Price change" min={-30} max={40} value={d} onChange={setD} format={(v) => `${v > 0 ? "+" : ""}${v}%`} />
            <DemoReadouts items={[{ label: "Units", value: 92 }, { label: "Revenue", value: 104, tone: "up" }]} verdict="Inelastic: volume dips, but revenue rises." />
          </DemoTile>
          <Tile span={4}>...</Tile>
        </Board>
      }>
        <p>First-person prose, max 62ch.</p>
      </Chapter>
      <NotClaiming items={["The $3.6M is a projection, not a measured result."]} />
      <StackLine items={["Databricks SQL", "Price elasticity"]} />
      <NextCase projectId="clinicalhours" to="/work/clinicalhours" name="ClinicalHours" line="Students weren't the bottleneck. Clinics were." />
    </CaseLayout>
  );
}
```

## Components and props

| Component | Props | Notes |
|---|---|---|
| `CaseLayout` | `accent: "matic" \| "legends" \| "clinical" \| "zipline" \| "temper" \| "neutral"`, `title` (document.title), `current?` (switcher highlight), `hideSwitcher?`, `backTo?` (`/#work`), `backLabel?` (`All work`), `children` | Skip link, 2px progress bar, Navbar, top bar (back pill + case switcher), `<main id="page-main">` inside `.site-container`, SiteFooter, scroll-to-top, `MotionConfig reducedMotion="user"`, and the accent CSS variables. |
| `Board` | `children`, `as?`, `className?`, `id?`, aria | 12-col grid, gap 12. 6 cols at <=1100px, 1 col at <=720px. Source order = mobile order. |
| `Tile` | `span?: number \| { lg, md? }` (lg of 12, md of 6), `rows?` (desktop only), `tone?: "white" \| "paper" \| "dark" \| "deep" \| "accent" \| "tint"`, `lift?`, `flush?`, `as?`, `className?`, `style?` | Radius 22, padding 28 (20 at 390), 1px line border, flat. |
| `tileProps(opts)` | same options | Returns `{ className, style }` so a link can BE the tile: `<CaseLink {...tileProps({ span: 4, lift: true })} />`. |
| `DemoTile` | `title`, `kicker?`, `description?`, `tag?` (default `SYNTHETIC DATA`), `onReset?`, `resetLabel?`, `headerSlot?`, `caption?`, `span?` (default 8), `rows?`, `id?` | Dark tile; header with the tag and Reset button. Children = controls + stage + readouts. |
| `DemoReadouts` | `items: { label, value, tone?: "default" \| "up" \| "down" \| "hot" }[]`, `verdict?` | 3 or 4 cells + one-line verdict inside `aria-live="polite"`. |
| `Segmented<T>` | `label`, `options: { value, label }[]`, `value`, `onChange`, `light?` | Pill buttons with `aria-pressed` (keyboard-operable). |
| `Slider` | `label`, `min`, `max`, `step?`, `value`, `onChange`, `format?`, `light?` | Labelled range, 24px thumb, 44px hit area, `aria-valuetext`. |
| `Figure` | `number` ("02"), `label?`, `title`, `description?`, `badge?: "synthetic" \| "illustrative" \| "real"`, `legend?: { label, kind?: "solid" \| "dashed" \| "escalate" \| "dot", color? }[]`, `caption?`, `tone?: "white" \| "paper"`, `span?` (12) | Light diagram frame: `FIG. 02 · LABEL`, title, badge, body, legend + caption. |
| `SystemMap` | `config: SystemMapConfig`, `filters?`, `stepper?`, `step?`/`onStepChange?` (controlled), `group?`/`onGroupChange?`, `theme?: "light" \| "dark"` | See below. |
| `CaseCover` | `logo?: { src, alt, invert?, square? }`, `meta: string[]`, `thesis` (the h1; plain text, no `<em>` emphasis), `lede?`, `receipts?: { value, label, status? }[]`, `note?`, `owned?: { title?, items }`, `aside?`, `stamp?`, `actions?`, `tone?: "dark" \| "tint"` | Dark band uses `--accent-deep`, tint band uses `--accent-tint`. `owned` is the "What I owned" tile (replaces the old hero-metric tile). |
| `ChapterNav` | `items: { id, number?, title, note? }[]`, `variant?: "pills" \| "toc"`, `label?`  | Pills = sticky bar under the nav that highlights the chapter in view. |
| `Chapter` | `id`, `number?` or `kicker?`, `title`, `children` (prose), `visual?` | Section with an optional kicker, display title, prose (62ch), then visual. |
| `DecisionTable` | `rows: { call, gaveUp, why }[]`, `caption?`, `headers?` | The call / What I gave up / Why. Stacks on mobile. |
| `PullQuote` | `children`, `cite?`, `size?: "md" \| "lg"` | Serif quote mark in `--accent-hot`. |
| `NotClaiming` | `items: ReactNode[]`, `title?` | Dashed box. |
| `StackLine` | `items: string[]`, `label?` | Mono chips. |
| `NextCase` | `projectId`, `to`, `name`, `line?`, `label?` | Dark footer link; accessible name "Next: {name}". |
| `StatusStamp` | `status` (PROJECTED, DESIGNED, IN PHYSICIAN TESTING, PILOT, MODELED, PRESENTED, VALIDATED, REPORTED, IN PROGRESS, PROPOSED, CONCEPT, INCOMING, PAPER ONLY), `variant?: "light" \| "dark" \| "solid"`, `dashed?` | Rotated -2deg mono stamp. |
| `Kicker` | `children`, `tone?: "muted" \| "accent" \| "on-dark" \| "hot"`, `dot?`, `as?` | Mono 12px uppercase. |
| `useInViewLoop(ref, { amount? })` | returns `{ active, inView, reduced }` | `active` only when on screen, tab visible, and no reduced motion. Render the final static frame when `reduced`. |
| `useLoopTimer(active, ms, cb)` | | setInterval that runs only while `active`. |
| `revealOnce` | spread on a `motion.*` element | Reveal-once spring (opacity, y 16, scale .985). |

### SystemMap config

```ts
const maticFlow: SystemMapConfig = {
  title: "PulseMatic request flow",
  desc: "An inbox request passes a deterministic gate, retrieval of relevant chart sections, an LLM draft, and accuracy checks before a physician reviews it.",
  columns: ["INTAKE", "GATE", "CONTEXT", "DRAFT", "REVIEW"],
  colWidth: 220, rowHeight: 96,               // viewBox units; the SVG scales to the tile width
  nodes: [
    { id: "req", label: "Inbox request", sub: "refill · lab · chart", col: 0, row: 0 },
    { id: "full", label: "Full chart prompt", col: 2, row: 0, variant: "dashed", tag: "before" },
    { id: "rag", label: "Retrieve relevant sections", col: 2, row: 1, variant: "accent" },
    { id: "esc", label: "Flagged for physician", col: 4, row: 1, variant: "escalate" },
  ],
  edges: [
    { from: "req", to: "rag" },
    { from: "rag", to: "esc", label: "unsupported", variant: "escalate" },
  ],
  groups: [{ id: "s02", label: "02 Pricing", color: "var(--gold-text)", caption: "One-line result" }],  // filter chips
  steps: [{ id: "gate", label: "Gate", nodes: ["req"], caption: "Before any model runs..." }],        // stepper
  caption: "Default caption under the map.",
};
```

- Node variants: `default`, `spine` (heavier), `accent` (accent tint), `hot` (filled `--accent-hot`), `dashed` (proposed / before), `ok`, `escalate`, `muted`. Edge variants: `solid`, `dashed`, `escalate`, `hot`, `muted`; `group` colors an edge with its group color.
- Desktop renders an SVG (`role="img"` + `<title>` + `<desc>`); at <=720px the same config renders as a vertical column-by-column list, so it never scrolls sideways. Labels wrap at 2 lines; keep `label` short and put detail in `sub`.
- Filter chips and the stepper are HTML buttons (keyboard); hover on a node is a mouse-only bonus. The caption is `aria-live`.

## CSS conventions

- Tokens live in `src/index.css` `:root` (DIRECTION section 2 with OVERRIDES): `--canvas`, `--tile`, `--ink`, `--muted`, `--line`, `--night`, `--on-night`, company accents (`--matic`, `--matic-text`, `--gold`, `--gold-text`, `--legends`, `--clinical`, `--zipline`, `--lime`...), series (`--series-units`, `--series-revenue`, `--heat-0..4`), `--ok`, `--warn`, type scale (`--t-h1`, `--t-h2`, `--t-metric`, `--t-body`...), spacing `--s-1..9`, radii `--r-tile`, `--r-panel`, `--r-chart`, `--r-pill`. Fonts: `--font-display` (Bricolage Grotesque), `--font-serif` (Instrument Serif, italic accent words only), `--font-sans` (Inter), `--font-mono` (JetBrains Mono).
- Accent variables set by `CaseLayout`: `--accent` (text-safe accent), `--accent-hot` (bright accent, fills/strokes, on dark), `--accent-tint`, `--accent-deep` (dark cover band), `--on-accent`. Use these in page CSS instead of hard-coding company colors where possible.
- Page CSS: `src/pages/cases/<page>.css`, imported by the page, with selectors prefixed by the page (e.g. `.lg-heatmap`). Demos/diagrams used by one page go in `src/pages/cases/<page>/` or inline in the page file.
- `src/index.css` is loaded after component CSS, so a bare `.kicker` there beats a single-class override; use two classes (`.kicker.my-kicker`) when overriding a shared class.
- Text >= 12px everywhere at 390px (SVG text too: never let a viewBox scale it below 12px on mobile; switch layouts instead).

## Do not touch (shared, owned by the foundation)

`src/index.css`, `src/components/board/*`, `src/components/landing/*`, `src/components/{Hero,ProfileSections,Navbar,SiteFooter,CaseLink,Motion}.tsx`, `src/App.tsx`, `src/data/caseStudies.ts`, `src/analytics/events.ts` (ask the lead to register new tracked ids/labels). Need a new shared feature? Ask the lead.
