import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { tileProps } from "@/components/board/tileProps";
import { AnimatedBeam } from "@/components/board/AnimatedBeam";
import { Segmented } from "@/components/board/DemoTile";
import { useAutoplay } from "@/components/board/useInViewLoop";

/* ---------------------------------------------------------------- */
/* Aggie Venture Fund: scoring board                                 */
/* Real: 9 startups scored on market, product, traction, unit        */
/* economics, team; sectors healthcare, energy, cybersecurity,       */
/* consumer services; 4 invited to pitch; memos co-written with a    */
/* 3-person team; re-scored after founder Q&A; $10K grant recommended */
/* for one. Names and individual scores are illustrative.            */
/* ---------------------------------------------------------------- */

const CRITERIA = ["Market", "Product", "Traction", "Unit econ.", "Team"] as const;

type Startup = { id: string; sector: string; first: number[]; afterQA?: number[]; pitched?: boolean; grant?: boolean };

const STARTUPS: Startup[] = [
  { id: "A", sector: "Healthcare", first: [4, 4, 3, 3, 5], afterQA: [4, 5, 4, 4, 5], pitched: true, grant: true },
  { id: "B", sector: "Energy", first: [5, 3, 3, 2, 4], afterQA: [5, 3, 2, 2, 4], pitched: true },
  { id: "C", sector: "Cybersecurity", first: [4, 4, 2, 3, 4], afterQA: [4, 3, 2, 3, 3], pitched: true },
  { id: "D", sector: "Consumer", first: [3, 4, 4, 3, 3], afterQA: [3, 4, 4, 2, 3], pitched: true },
  { id: "E", sector: "Healthcare", first: [3, 3, 2, 2, 4] },
  { id: "F", sector: "Energy", first: [4, 2, 1, 2, 3] },
  { id: "G", sector: "Consumer", first: [2, 3, 3, 2, 3] },
  { id: "H", sector: "Cybersecurity", first: [3, 2, 2, 3, 2] },
  { id: "I", sector: "Healthcare", first: [2, 3, 1, 2, 3] },
];

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

export function AvfTile() {
  const [stage, setStage] = useState<"first" | "qa">("first");
  const [focus, setFocus] = useState<string>("A");
  const rows = STARTUPS.map((s) => ({ ...s, scores: stage === "qa" && s.afterQA ? s.afterQA : s.first }))
    .sort((a, b) => sum(b.scores) - sum(a.scores));
  const picked = rows.find((r) => r.id === focus) ?? rows[0];
  const boardRef = useRef<HTMLDivElement>(null);
  const tick = useRef(0);
  // Autoplay: walk the four pitched startups, then flip to the re-score after founder Q&A and back.
  const order = ["A", "B", "C", "D"];
  const { playing } = useAutoplay(boardRef, 1900, () => {
    const t = tick.current++;
    if (t % 5 === 4) setStage((s) => (s === "first" ? "qa" : "first"));
    else setFocus(order[t % 5]);
  });

  return (
    <div {...tileProps({ span: { lg: 7, md: 6 }, className: "avf-tile" })}>
      <div className="avf-head">
        <div>
          <p className="kicker kicker-accent">Aggie Venture Fund · Venture Associate · Aug 2026 to now</p>
          <h3 className="beyond-title beyond-title-sm">Nine startups. One grant recommendation.</h3>
        </div>
      </div>
      <p className="avf-copy">
        I scored 9 startups across healthcare, energy, cybersecurity and consumer services on five things. Four got invited to pitch. With a
        3-person team I co-wrote their memos, re-scored each after founder Q&amp;A, and defended a $10K grant recommendation for one in front of
        the investment committee.
      </p>

      <div ref={boardRef} className="avf-board">
        <div className="avf-controls">
          <Segmented
            label="Scoring round"
            options={[
              { value: "first", label: "First pass" },
              { value: "qa", label: "After founder Q&A" },
            ]}
            value={stage}
            onChange={(v) => setStage(v as "first" | "qa")}
            light
          />
          <span className="avf-synth">Startups anonymized · scores illustrative</span>
        </div>

        <table className="avf-grid">
          <caption className="sr-only">Startup scores from 1 to 5 on market, product, traction, unit economics and team, sorted by total.</caption>
          <thead>
            <tr>
              <th scope="col">Startup</th>
              {CRITERIA.map((c) => <th key={c} scope="col" data-short={c.slice(0, 1)}>{c}</th>)}
              <th scope="col">Total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <motion.tr
                layout="position"
                transition={{ type: "spring", stiffness: 260, damping: 30 }}
                key={r.id}
                className={[r.pitched ? "is-pitched" : "", r.grant ? "is-grant" : "", focus === r.id ? "is-focus" : ""].join(" ")}
                onMouseEnter={() => setFocus(r.id)}
              >
                <th scope="row">
                  <button type="button" className="avf-name" onClick={() => setFocus(r.id)} aria-pressed={focus === r.id}>
                    <b>Startup {r.id}</b>
                    <small>{r.sector}</small>
                  </button>
                </th>
                {r.scores.map((v, i) => (
                  <td key={i}>
                    <span className="avf-cell" data-v={v} aria-label={`${CRITERIA[i]} ${v} of 5`}>{v}</span>
                  </td>
                ))}
                <td className="avf-total">
                  {sum(r.scores)}
                  {r.grant ? <span className="avf-tag">$10K rec.</span> : r.pitched ? <span className="avf-tag avf-tag-soft">pitched</span> : null}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>

        <p className="avf-note" aria-live={playing ? "off" : "polite"}>
          <b>Startup {picked.id}</b> · {picked.sector} · {sum(picked.scores)} of 25
          {picked.grant
            ? ". The one we recommended for the $10K grant."
            : picked.pitched
              ? ". Invited to pitch; memo written and re-scored after Q&A."
              : ". Scored, not invited to pitch."}
        </p>
      </div>

      <ol className="avf-funnel" aria-label="Funnel: 9 startups scored, 4 invited to pitch, 1 recommended for a $10K grant">
        <li><b>9</b><span>scored</span></li>
        <li><b>4</b><span>pitched, memos written</span></li>
        <li><b>1</b><span>$10K grant recommended</span></li>
      </ol>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Velo: AI compliance tool (Aggies Invent)                          */
/* Real: built for Pantex (Department of Energy); ranks policy       */
/* changes across 495 documents and 43 federal orders; drafts        */
/* source-cited edits; modeled review time cut 78%; 3rd Overall and  */
/* Most Feasible at Aggies Invent; team won $1,500. Sep 2026.        */
/* ---------------------------------------------------------------- */

export function VeloTile() {
  return (
    <div {...tileProps({ span: { lg: 5, md: 6 }, tone: "dark", className: "velo-tile" })}>
      <p className="kicker kicker-on-dark">Velo · Aggies Invent · Sep 2026</p>
      <h3 className="beyond-title beyond-title-sm">An AI compliance tool, built for a Pantex challenge.</h3>
      <p className="velo-copy">
        Built over a weekend for the Pantex challenge at Aggies Invent. When a federal order changes, Velo finds which internal policies it touches, ranks them, and drafts
        the edit with the source cited, so a reviewer starts from a marked-up draft instead of a blank page.
      </p>
      <AnimatedBeam
        className="velo-flow"
        tone="dark"
        color="#C9B8F2"
        stackBelow={520}
        ariaLabel="Velo pipeline: a federal order changes, Velo searches 495 policy documents, ranks the affected sections, drafts source-cited edits, and a reviewer approves them."
        nodes={[
          { label: "Order changes", sub: "43 federal orders" },
          { label: "Search", sub: "495 documents" },
          { label: "Rank", sub: "most affected first" },
          { label: "Draft", sub: "source-cited edits" },
          { label: "Review", sub: "a human signs off" },
        ]}
      />
      <div className="velo-bottom">
        <dl className="velo-stats">
          <div><dt>-78%</dt><dd>modeled review time</dd></div>
          <div><dt>3rd</dt><dd>overall, plus Most Feasible</dd></div>
          <div><dt>$1,500</dt><dd>team prize</dd></div>
        </dl>
        <figure className="velo-photo">
          <img src="/img/aggies-invent-3rd.jpg" alt="Shivam holding the Aggies Invent 3rd place check" loading="lazy" width={499} height={890} />
        </figure>
      </div>
    </div>
  );
}
