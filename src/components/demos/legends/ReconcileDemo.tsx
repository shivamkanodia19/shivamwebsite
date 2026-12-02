import { useRef, useState } from "react";
import { DemoReadouts, DemoTile, useAutoplay } from "@/components/board";
import { itemRows, orders } from "./data";
import "./legendsDemos.css";
import "../demos-shared.css";

type Phase = "raw" | "flagged" | "fixed";

const money = (value: number) => `$${value.toFixed(2)}`;

/** Mini-demo: reconcile order-level and item-level sales. */
export function ReconcileDemo() {
  const [phase, setPhase] = useState<Phase>("raw");
  const lines = phase === "fixed" ? itemRows.filter((row) => !row.issue) : itemRows;

  const rollup = orders.map((order) => {
    const mine = lines.filter((row) => row.order === order.id);
    const sum = mine.reduce((acc, row) => acc + row.amount, 0);
    const issue = itemRows.find((row) => row.order === order.id && row.issue)?.issue;
    return { id: order.id, revenue: order.revenue, lines: mine.length, sum, issue, ok: Math.abs(sum - order.revenue) < 0.001 };
  });
  const revenue = lines.reduce((acc, row) => acc + row.amount, 0);
  const orderTotal = orders.reduce((acc, row) => acc + row.revenue, 0);
  const units = lines.length;
  const txns = orders.length;
  const aov = revenue / txns;
  const agree = Math.abs(revenue - orderTotal) < 0.001;

  const bodyRef = useRef<HTMLDivElement>(null);
  const next = () => setPhase((p) => (p === "raw" ? "flagged" : p === "flagged" ? "fixed" : "raw"));
  const { playing } = useAutoplay(bodyRef, 2800, next);
  const label = phase === "raw" ? "Find mismatches" : phase === "flagged" ? "Fix them" : "Start over";

  const verdict =
    phase === "raw"
      ? `The item table says ${money(revenue)}. The order table says ${money(orderTotal)}. Something is counted twice.`
      : phase === "flagged"
        ? "Two orders disagree: a refunded line is still counted, and one line is duplicated."
        : "Both tables agree. Revenue, units, transactions and AOV now come from one source of truth.";

  return (
    <DemoTile
      span={12}
      id="reconcile-demo"
      bodyRef={bodyRef}
      title="Make the two tables agree first."
      description={`8 orders on one side, ${itemRows.length} item lines on the other. They should add up to the same revenue.`}
      headerSlot={
        <button type="button" className="demo-btn lgd-btn-hot" onClick={next}>
          {label}
        </button>
      }
      caption="Synthetic rows. This check has to pass before any model runs."
    >
      <div className="lgd-recon-grid">
        <div className="lgd-recon demo-panel">
          <table className="lgd-recon-table">
            <caption className="sr-only">Order revenue compared with the sum of item lines, per order</caption>
            <thead>
              <tr>
                <th scope="col">order</th>
                <th scope="col">order table</th>
                <th scope="col">item lines</th>
                <th scope="col">item sum</th>
              </tr>
            </thead>
            <tbody>
              {rollup.map((row) => {
                const state = phase === "raw" ? "" : row.issue ? (phase === "flagged" ? "is-bad" : "is-fixed") : "";
                return (
                  <tr key={row.id} className={state}>
                    <th scope="row">{row.id}</th>
                    <td>{money(row.revenue)}</td>
                    <td>{row.lines}</td>
                    <td>
                      {money(row.sum)}
                      {state === "is-bad" ? <span className="lgd-recon-flag">{row.issue === "refund" ? "refund still counted" : "duplicate line"}</span> : null}
                      {state === "is-fixed" ? <span className="lgd-recon-flag">fixed</span> : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <DemoReadouts
          items={[
            { label: "Revenue", value: money(revenue), tone: agree ? "up" : phase === "flagged" ? "down" : "default" },
            { label: "Units", value: units, tone: agree ? "up" : "default" },
            { label: "Transactions", value: txns },
            { label: "AOV", value: money(aov), tone: agree ? "up" : "default" },
          ]}
          verdict={verdict}
          quiet={playing}
        />
      </div>
    </DemoTile>
  );
}
