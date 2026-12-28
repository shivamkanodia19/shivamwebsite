import type { ReactNode } from "react";
import "./board.css";

type CaseBriefProps = { did: ReactNode; result: ReactNode; tools: string };

/** The whole case in three short rows. Someone who reads only this should know what happened. */
export function CaseBrief({ did, result, tools }: CaseBriefProps) {
  return (
    <dl className="brief">
      <div><dt>What I did</dt><dd>{did}</dd></div>
      <div className="brief-result"><dt>Result</dt><dd>{result}</dd></div>
      <div className="brief-tools"><dt>Built with</dt><dd>{tools}</dd></div>
    </dl>
  );
}
