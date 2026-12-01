import { useState } from "react";
import type { CaseSlug } from "@/data/caseStudies";
import { ExperienceCards } from "./ExperienceCards";

/** The four experience cards. */
export function ExperienceBlock() {
  const [linked, setLinked] = useState<CaseSlug | null>(null);
  return (
    <div className="xp-block">
      <ExperienceCards linked={linked} onLink={setLinked} />
    </div>
  );
}
