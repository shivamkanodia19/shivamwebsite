import { useState } from "react";
import { Segmented } from "@/components/board";

type View = "search" | "map" | "clinics";

const views: Record<View, { path: string; alt: string }> = {
  search: { path: "clinicalhours.org/opportunities", alt: "ClinicalHours search results for Houston: a list of hospitals and clinics that take student volunteers, beside a map." },
  map: { path: "clinicalhours.org/map", alt: "ClinicalHours map of the United States with clusters of places to volunteer in every region." },
  clinics: { path: "clinicalhours.org/enterprise", alt: "The ClinicalHours page for clinics, headlined Workforce operations for safety-net clinics." },
};

/** The live site in a browser frame, one tab per side of the product. */
export function ProductShots() {
  const [view, setView] = useState<View>("search");
  return (
    <div className="chx-shot">
      <Segmented<View>
        light
        label="ClinicalHours pages"
        value={view}
        onChange={setView}
        options={[
          { value: "search", label: "Search" },
          { value: "map", label: "Map" },
          { value: "clinics", label: "For clinics" },
        ]}
      />
      <div className="chx-browser">
        <div className="chx-browser-bar" aria-hidden="true"><span>{views[view].path}</span></div>
        <img key={view} src={`/img/clinicalhours-${view}.jpg`} alt={views[view].alt} loading="lazy" width={1800} height={1125} />
      </div>
    </div>
  );
}
