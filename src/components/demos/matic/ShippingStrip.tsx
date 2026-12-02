import "./matic-demos.css";

/** Process strip: dots on a line, no cards. */
export function ShippingStrip({ stops }: { stops: { label: string; status?: string }[] }) {
  return (
    <ol className="mt-strip" aria-label="How PulseMatic went from discovery to physician testing">
      {stops.map((stop) => (
        <li key={stop.label} className={stop.status ? "is-milestone" : ""}>
          <span className="mt-strip-dot" aria-hidden="true" />
          <span className="mt-strip-label">{stop.label}</span>
        </li>
      ))}
    </ol>
  );
}
