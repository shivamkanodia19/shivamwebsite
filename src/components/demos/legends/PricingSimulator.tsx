import { useMemo, useRef, useState } from "react";
import { DemoReadouts, DemoTile, Segmented, Slider, useAutoplay } from "@/components/board";
import { priceItems, type PriceItem } from "./data";
import "./legendsDemos.css";
import "../demos-shared.css";

type Mode = "margin" | "revenue";

const SCALE = 0.6; // bars run from 0% to 60% lift

const roundQuarter = (value: number) => Math.round(value * 4) / 4;
const defaultPrices = () => Object.fromEntries(priceItems.map((item) => [item.id, roundQuarter(item.p0 * 0.85)])) as Record<string, number>;

const money = (value: number) => `$${value.toFixed(2)}`;
const pct = (value: number) => `${value >= 0 ? "+" : "-"}${Math.abs(value * 100).toFixed(1)}%`;
const signedMoney = (value: number) => `${value >= 0 ? "+" : "-"}$${Math.abs(Math.round(value)).toLocaleString("en-US")}`;

function evaluate(item: PriceItem, p1: number, mode: Mode) {
  const needRevenue = item.p0 / p1 - 1;
  const needMargin = (item.p0 - item.unitCost) / (p1 - item.unitCost) - 1;
  const predicted = Math.pow(p1 / item.p0, item.elasticity) - 1;
  const need = mode === "margin" ? needMargin : needRevenue;
  const changed = p1 < item.p0 - 0.001;
  const advance = changed && predicted >= need;
  const units1 = item.baseUnitsPerGame * (1 + predicted);
  const dRevenue = units1 * p1 - item.baseUnitsPerGame * item.p0;
  const dMargin = units1 * (p1 - item.unitCost) - item.baseUnitsPerGame * (item.p0 - item.unitCost);
  return { needRevenue, needMargin, need, predicted, changed, advance, dRevenue, dMargin };
}

/** Demo: fan-friendly pilot simulator (break-even lift vs predicted lift, advance or hold). */
export function PricingSimulator() {
  const [prices, setPrices] = useState<Record<string, number>>(defaultPrices);
  const [selected, setSelected] = useState<string>("nachos");
  const [mode, setMode] = useState<Mode>("margin");
  const bodyRef = useRef<HTMLDivElement>(null);
  const dir = useRef<-1 | 1>(-1);

  // Autoplay: sweep the selected item's price down past break-even and back, then move to the next item.
  const { playing, resume } = useAutoplay(bodyRef, 380, () => {
    const it = priceItems.find((x) => x.id === selected) ?? priceItems[0];
    const cur = prices[it.id];
    const low = roundQuarter(it.p0 * 0.62);
    const home = roundQuarter(it.p0 * 0.85);
    if (dir.current === -1) {
      if (cur > low) setPrices((prev) => ({ ...prev, [it.id]: roundQuarter(cur - 0.25) }));
      else dir.current = 1;
    } else if (cur < home) {
      setPrices((prev) => ({ ...prev, [it.id]: roundQuarter(cur + 0.25) }));
    } else {
      dir.current = -1;
      const i = priceItems.findIndex((x) => x.id === it.id);
      setSelected(priceItems[(i + 1) % priceItems.length].id);
    }
  });

  const results = useMemo(() => priceItems.map((item) => ({ item, p1: prices[item.id], r: evaluate(item, prices[item.id], mode) })), [prices, mode]);
  const current = results.find((row) => row.item.id === selected) ?? results[0];
  const advanced = results.filter((row) => row.r.advance);
  const { item, p1, r } = current;
  const cut = 1 - p1 / item.p0;

  const reset = () => {
    setPrices(defaultPrices());
    setSelected("nachos");
    setMode("margin");
    dir.current = -1;
    resume();
  };

  let verdict: string;
  if (!r.changed) verdict = `${item.name} is at today's price. Move the slider to test a cut.`;
  else if (r.advance)
    verdict = `Advance. A ${Math.round(cut * 100)}% cut needs ${pct(r.need)} more units to keep ${mode}, and history predicts ${pct(r.predicted)}. It earns its volume, so it goes to the pilot.`;
  else
    verdict = `Hold. The cut needs ${pct(r.need)} more units to keep ${mode}, but history only predicts ${pct(r.predicted)}. Fans would get a cheaper ${item.name.toLowerCase()} and the venue would lose ${mode}.`;

  return (
    <DemoTile
      span={12}
      id="pricing-demo"
      title="A price cut has to earn its volume."
      description="The white tick is the extra volume a cut needs to break even. The bar is what historical elasticity predicts. Bar past the tick: it advances."
      onReset={reset}
      bodyRef={bodyRef}
      caption="Synthetic prices, costs and elasticities. None of the real model's numbers are here."
    >
      <div className="lgd-price-top">
        <Segmented<Mode>
          label="Break-even on"
          value={mode}
          onChange={setMode}
          options={[
            { value: "margin", label: "Keep margin" },
            { value: "revenue", label: "Keep revenue" },
          ]}
        />
        <p className="lgd-price-summary" aria-live={playing ? "off" : "polite"}>
          <strong>{advanced.length} of {priceItems.length}</strong> items advance
        </p>
      </div>

      <div className="lgd-price-grid">
        <ul className="lgd-price-list" aria-label="Items. Select one to adjust its price.">
          {results.map(({ item: row, p1: price, r: res }) => {
            const needPos = Math.min(Math.max(res.need, 0), SCALE) / SCALE;
            const predPos = Math.min(Math.max(res.predicted, 0), SCALE) / SCALE;
            const isSel = row.id === selected;
            return (
              <li key={row.id}>
                <button
                  type="button"
                  className="lgd-price-row"
                  aria-pressed={isSel}
                  onClick={() => setSelected(row.id)}
                >
                  <span className="lgd-price-name">
                    {row.name}
                    <span className="lgd-price-was">
                      {money(row.p0)} to {money(price)}
                    </span>
                  </span>
                  <span className={`lgd-badge ${res.advance ? "lgd-badge-go" : "lgd-badge-hold"}`}>{res.advance ? "Advance" : "Hold"}</span>
                  <span className="lgd-bar" aria-hidden="true">
                    <span className={`lgd-bar-fill ${res.advance ? "is-go" : ""}`} style={{ width: `${predPos * 100}%` }} />
                    {res.changed ? <span className="lgd-bar-tick" style={{ left: `${needPos * 100}%` }} /> : null}
                  </span>
                  <span className="sr-only">
                    {res.changed ? `needs ${pct(res.need)}, predicted ${pct(res.predicted)}` : "at today's price"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="lgd-price-side">
          <div className="lgd-price-detail">
            <p className="kicker kicker-on-dark">Selected · elasticity {item.elasticity.toFixed(1)}</p>
            <h4 className="lgd-price-title">{item.name}</h4>
            <Slider
              label="New price"
              min={roundQuarter(item.p0 * 0.5)}
              max={item.p0}
              step={0.25}
              value={p1}
              onChange={(value) => setPrices((prev) => ({ ...prev, [item.id]: value }))}
              format={(value) => `${money(value)} (${value < item.p0 ? "-" : ""}${Math.round((1 - value / item.p0) * 100)}%)`}
            />
            <DemoReadouts
              items={[
                { label: `Lift needed (${mode})`, value: r.changed ? pct(r.need) : "0%" },
                { label: "Predicted lift", value: pct(r.predicted), tone: r.advance ? "up" : "default" },
                { label: "Revenue / game", value: signedMoney(r.dRevenue), tone: r.dRevenue >= 0 ? "up" : "down" },
                { label: "Margin / game", value: signedMoney(r.dMargin), tone: r.dMargin >= 0 ? "up" : "down" },
              ]}
              verdict={verdict}
              quiet={playing}
            />
          </div>

          <div className="lgd-pilot demo-panel">
            <div className="lgd-pilot-head">
              <p className="kicker kicker-on-dark">Pilot design · illustrative</p>
              <p className="lgd-pilot-items" aria-live={playing ? "off" : "polite"}>
                {advanced.length ? `Testing: ${advanced.map((row) => row.item.name).join(", ")}` : "No item clears the bar yet, so there is nothing to pilot."}
              </p>
            </div>
            <div className="lgd-stands" aria-label="Three treatment stands at the new prices, three matched control stands at today's prices">
              <div>
                <span className="lgd-stand-label">Treatment</span>
                <span className="lgd-stand-row">
                  {["T1", "T2", "T3"].map((s) => (
                    <span key={s} className={`lgd-stand is-test ${advanced.length ? "" : "is-off"}`}>{s}</span>
                  ))}
                </span>
              </div>
              <div>
                <span className="lgd-stand-label">Matched control</span>
                <span className="lgd-stand-row">
                  {["C1", "C2", "C3"].map((s) => (
                    <span key={s} className="lgd-stand">{s}</span>
                  ))}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DemoTile>
  );
}
