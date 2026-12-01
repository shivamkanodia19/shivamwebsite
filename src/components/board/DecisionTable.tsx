import type { ReactNode } from "react";
import "./board.css";

export type DecisionRow = { call: ReactNode; gaveUp: ReactNode; why: ReactNode };

/** Editorial 3-column table: The call | What I gave up | Why. Stacks on mobile. */
export function DecisionTable({ rows, caption, headers = ["The call", "What I gave up", "Why"] }: { rows: DecisionRow[]; caption?: string; headers?: [string, string, string] }) {
  return (
    <div className="decision-wrap">
      <table className="decision-table">
        {caption ? <caption className="kicker">{caption}</caption> : null}
        <thead>
          <tr>
            {headers.map((header) => <th key={header} scope="col">{header}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              <th scope="row" data-label={headers[0]}>{row.call}</th>
              <td data-label={headers[1]}>{row.gaveUp}</td>
              <td data-label={headers[2]}>{row.why}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
