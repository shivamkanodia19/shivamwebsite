import type { ReactNode } from "react";
import { StatusStamp } from "./StatusStamp";
import "./board.css";

export type Receipt = {
  /** the number, exactly as in the fact base, e.g. "$3.6M" */
  value: string;
  label: string;
  /** honest status, e.g. "PROJECTED" */
  status?: string;
};

type CaseCoverProps = {
  logo?: { src: string; alt: string; /** render white on the dark band */ invert?: boolean; /** square logos (ClinicalHours, Zipline) */ square?: boolean };
  /** meta line pieces, joined with " · ", e.g. ["Software Engineering Intern", "Matic", "Jun to Aug 2026", "Plano"] */
  meta: string[];
  /** the page h1: one sentence, max ~14 words. Plain text, no <em> emphasis. */
  thesis: ReactNode;
  /** 1 to 3 sentences under the thesis */
  lede?: ReactNode;
  /** 0 to 4 receipts. Remember the detail-page budget: at most 4 numbers outside demos. */
  receipts?: Receipt[];
  /** mono line under receipts, e.g. "Presented to AT&T Stadium venue and F&B stakeholders" */
  note?: ReactNode;
  /** "What I owned" tile: 3 to 4 plain-language bullets of scope and decisions */
  owned?: { title?: string; items: ReactNode[] };
  /** replaces the owned tile on the right (e.g. a product shot or mini-diagram) */
  aside?: ReactNode;
  /** a single stamp when there are no receipts, e.g. "STARTS SPRING 2027" */
  stamp?: string;
  /** links row (site link etc.) */
  actions?: ReactNode;
  /** No longer changes the look: every cover is light. */
  tone?: "dark" | "tint";
};

/** Cover band at the top of each case page. */
export function CaseCover({ logo, meta, thesis, lede, receipts, note, owned, aside, stamp, actions }: CaseCoverProps) {
  /* Covers sit on the page canvas now; the tone prop is kept so pages do not need to change. */
  const dark = false;
  const right = aside ?? (owned ? (
    <div className="cover-owned">
      <p className={`kicker ${dark ? "kicker-on-dark" : ""}`}>{owned.title ?? "What I owned"}</p>
      <ul>
        {owned.items.map((item, index) => <li key={index}>{item}</li>)}
      </ul>
    </div>
  ) : null);

  return (
    <header className="cover">
      <div className={`cover-grid ${right ? "" : "cover-grid-single"}`}>
        <div className="cover-main">
          {logo ? <img className={["cover-logo", logo.invert ? "cover-logo-invert" : "", logo.square ? "cover-logo-square" : ""].filter(Boolean).join(" ")} src={logo.src} alt={logo.alt} /> : null}
          <p className={`kicker cover-meta ${dark ? "kicker-on-dark" : ""}`}>{meta.join(" · ")}</p>
          <h1 className="cover-thesis">{thesis}</h1>
          {lede ? <p className="cover-lede">{lede}</p> : null}
          {stamp ? <div className="cover-stamp"><StatusStamp status={stamp} variant={dark ? "dark" : "light"} dashed /></div> : null}
          {actions ? <div className="cover-actions">{actions}</div> : null}
        </div>
        {right ? <div className="cover-aside">{right}</div> : null}
      </div>
      {receipts?.length ? (
        <dl className="cover-receipts" aria-label="At a glance">
          {receipts.map((receipt) => (
            <div key={receipt.label} className="receipt">
              <dt className="receipt-value">{receipt.value}</dt>
              <dd className="receipt-label">{receipt.label}</dd>
              {receipt.status ? <dd className="receipt-stamp"><StatusStamp status={receipt.status} variant={dark ? "dark" : "light"} /></dd> : null}
            </div>
          ))}
        </dl>
      ) : null}
      {note ? <p className={`kicker cover-note ${dark ? "kicker-on-dark" : ""}`}>{note}</p> : null}
    </header>
  );
}
