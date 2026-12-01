import "./board.css";

/** One row of mono chips. */
export function StackLine({ items, label = "Stack" }: { items: string[]; label?: string }) {
  return (
    <div className="stack-line">
      <p className="kicker">{label}</p>
      <ul aria-label={label}>
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}
