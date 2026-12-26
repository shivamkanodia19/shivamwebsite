import { useMemo, useRef, useState } from "react";
import { DemoReadouts, DemoTile, Slider, useAutoplay } from "@/components/board";
import { priceItems, type PriceItem } from "./data";
import "./legendsDemos.css";
import "../demos-shared.css";

const SCALE = 0.6; // bars run from 0% to 60% lift

const roundQuarter = (value: number) => Math.round(value * 4) / 4;
const defaultPrices = () => Object.fromEntries(priceItems.map((item) => [item.id, roundQuarter(item.p0 * 0.85)])) as Record<string, number>;

const money = (value: number) => `$${value.toFixed(2)}`;
const lift = (value: number) => `${Math.round(value * 100)}%`;

/** Extra units needed to keep the same margin, against the extra units past elasticity predicts. */
function evaluate(item: PriceItem, p1: number) {
  const need = (item.p0 - item.unitCost) / (p1 - item.unitCost) - 1;
  const predicted = Math.pow(p1 / item.p0, item.elasticity) - 1;
  const changed = p1 < item.p0 - 0.001;
  return { need, predicted, changed, advance: changed && predicted >= need };
}

/** Demo: fan-friendly pilot simulator (break-even lift vs predicted lift, advance or hold). */
export function PricingSimulator() {
  const [prices, setPrices] = useState<Record<string, number>>(defaultPrices);
  const [selected, setSelected] = useState<string>("nachos");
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

  const results = useMemo(() => priceItems.map((item) => ({ item, p1: prices[item.id], r: evaluate(item, prices[item.id]) })), [prices]);
  const current = results.find((row) => row.item.id === selected) ?? results[0];
  const { item, p1, r } = current;

  const reset = () => {
    setPrices(defaultPrices());
    setSelected("nachos");
    dir.current = -1;
    resume();
  };

  let verdict: string;
  if (!r.changed) verdict = "This is today's price. Move the slider to test a cut.";
  else if (r.advance) verdict = `Worth testing. The cut needs ${lift(r.need)} more sales to pay for itself, and past sales point to ${lift(r.predicted)}.`;
  else verdict = `Leave it. The cut needs ${lift(r.need)} more sales to pay for itself, and past sales only point to ${lift(r.predicted)}.`;

  return (
    <DemoTile
      span={12}
      id="pricing-demo"
      title="Test a price cut"
      description="The bar is how many more we expect to sell. It has to pass the white tick to pay for the cut."
      onReset={reset}
      bodyRef={bodyRef}
    >
      <div className="lgd-price-grid">
          <div className="lgd-price-detail">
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
              items={[]}
              verdict={verdict}
              quiet={playing}
            />
          </div>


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
                  <span className={`lgd-badge ${res.advance ? "lgd-badge-go" : "lgd-badge-hold"}`}>{res.advance ? "Test it" : "Leave it"}</span>
                  <span className="lgd-bar" aria-hidden="true">
                    <span className={`lgd-bar-fill ${res.advance ? "is-go" : ""}`} style={{ width: `${predPos * 100}%` }} />
                    {res.changed ? <span className="lgd-bar-tick" style={{ left: `${needPos * 100}%` }} /> : null}
                  </span>
                  <span className="sr-only">
                    {res.changed ? `needs ${lift(res.need)}, predicted ${lift(res.predicted)}` : "at today's price"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </DemoTile>
  );
}
