import { useMemo, useState } from "react";
import { DemoReadouts, DemoTile, Segmented, Slider } from "@/components/board";
import "../demos-shared.css";

/*
 * LIVE DEMO 03: why the trials ledger exists.
 * Every strategy here is SYNTHETIC noise (p-values drawn uniformly from a fixed seed): none has an edge.
 * Without a ledger the bar stays at p < 0.05 per test. With it, the bar is Sidak-corrected for every try.
 */

type Ledger = "off" | "on";

const MAX = 60;
const ALPHA = 0.05;

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(42);
const P_VALUES = Array.from({ length: MAX }, () => rand());

export function TrialsLedger() {
  const [tried, setTried] = useState(20);
  const [ledger, setLedger] = useState<Ledger>("off");

  const s = useMemo(() => {
    const ps = P_VALUES.slice(0, tried);
    const sidak = 1 - Math.pow(1 - ALPHA, 1 / tried);
    const bar = ledger === "on" ? sidak : ALPHA;
    const naive = ps.filter((p) => p < ALPHA).length;
    const pass = ps.filter((p) => p < bar).length;
    const fluke = 1 - Math.pow(1 - ALPHA, tried);
    return { ps, sidak, bar, naive, pass, fluke };
  }, [tried, ledger]);

  let verdict: string;
  if (ledger === "off") {
    verdict = s.naive > 0
      ? `${s.naive} of ${tried} look like winners. None has an edge: every strategy here is noise.`
      : `Nothing looks like a winner yet. Keep trying: the chance of at least one fluke is ${Math.round(s.fluke * 100)}%.`;
  } else {
    verdict = s.pass === 0
      ? `The bar rises to p < ${s.sidak.toFixed(4)}. Nothing passes${s.naive > 0 ? `, and the ${s.naive === 1 ? "fluke is" : `${s.naive} flukes are`} caught` : ""}.`
      : `${s.pass} still pass the corrected bar. That is what the out-of-sample exam is for.`;
  }

  return (
    <DemoTile
      span={{ lg: 8, md: 6 }}
      kicker="LIVE DEMO · 03 · TRIALS LEDGER"
      title="Try enough strategies and one will look like a winner."
      description="Every strategy below is pure noise. Try more of them, then turn on the ledger that counts every attempt."
      onReset={() => {
        setTried(20);
        setLedger("off");
      }}
      caption="What this shows: if you don't count every attempt, trying more ideas makes up a winner. Synthetic p-values from a fixed seed. The correction is the Sidak rule the harness uses."
      className="tp-trials"
    >
      <div className="tp-trials-controls">
        <Slider label="Strategies tried" min={1} max={MAX} value={tried} onChange={setTried} />
        <div className="tp-ctl">
          <span className="tp-ctl-label">Trials ledger</span>
          <Segmented<Ledger> label="Trials ledger" value={ledger} onChange={setLedger} options={[{ value: "off", label: "Off" }, { value: "on", label: "On (Sidak)" }]} />
        </div>
      </div>

      <ul className="tp-grid" aria-label={`${tried} synthetic strategies. ${s.pass} clear the bar of p < ${s.bar < 0.01 ? s.bar.toFixed(4) : s.bar.toFixed(2)}.`}>
        {P_VALUES.map((p, i) => {
          const shown = i < tried;
          const passes = shown && p < s.bar;
          const caught = shown && ledger === "on" && p < ALPHA && !passes;
          return (
            <li
              key={i}
              className={["tp-cell", shown ? "is-shown" : "", passes ? "is-win" : "", caught ? "is-caught" : ""].filter(Boolean).join(" ")}
              aria-hidden="true"
            />
          );
        })}
      </ul>
      <div className="tp-grid-key" aria-hidden="true">
        <span><i className="tp-cell is-shown" /> noise, no edge</span>
        <span><i className="tp-cell is-shown is-win" /> looks like a winner</span>
        <span><i className="tp-cell is-shown is-caught" /> fluke caught by the ledger</span>
      </div>

      <DemoReadouts
        items={[
          { label: "Look like winners", value: s.pass, tone: s.pass > 0 ? "hot" : "default" },
          { label: "Bar per test", value: `p < ${s.bar < 0.01 ? s.bar.toFixed(4) : s.bar.toFixed(2)}` },
          { label: "Chance of any fluke", value: `${Math.round((ledger === "on" ? ALPHA : s.fluke) * 100)}%`, tone: ledger === "off" ? "down" : "up" },
        ]}
        verdict={verdict}
      />
    </DemoTile>
  );
}
