import type { LinkProps } from "react-router-dom";
import { Link } from "react-router-dom";
import { captureAnalyticsEvent } from "@/analytics/client";

const caseProjects = {
  matic: "Matic",
  legends: "Legends Global",
  clinicalhours: "ClinicalHours",
  zipline: "Zipline",
  temper: "Temper",
  projects: "Projects",
} as const;

export type CaseProjectId = keyof typeof caseProjects;

type CaseLinkProps = LinkProps & {
  projectId: CaseProjectId;
};

/** A router Link that records project_opened. Pass className so the link can BE the card/tile. */
export function CaseLink({ projectId, onClick, ...props }: CaseLinkProps) {
  return (
    <Link
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          captureAnalyticsEvent("project_opened", {
            project_id: projectId,
            project_name: caseProjects[projectId],
          });
        }
      }}
    />
  );
}
