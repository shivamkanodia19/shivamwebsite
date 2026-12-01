import { useRef, useState } from "react";
import { useScroll } from "framer-motion";
import type { CaseSlug } from "@/data/caseStudies";
import { ExperienceCards } from "./ExperienceCards";
import { WorkTimeline } from "./WorkTimeline";

/** Timeline rail + the four experience cards, sharing one hover / focus state. */
export function ExperienceBlock() {
  const ref = useRef<HTMLDivElement>(null);
  const [linked, setLinked] = useState<CaseSlug | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.55"] });
  return (
    <div ref={ref} className="xp-block">
      <WorkTimeline progress={scrollYProgress} linked={linked} onLink={setLinked} />
      <ExperienceCards linked={linked} onLink={setLinked} />
    </div>
  );
}
