import { Fragment } from "react";
import { motion } from "framer-motion";
import { pivotInsights, pivotStations } from "@/data/cases/clinicalhours";
import "./clinicalhours-demos.css";

const description =
  "Two pivots. ClinicalHours started in December 2025 as a marketplace where students find, apply to and track clinical volunteering. " +
  "After a hospital volunteer manager said big hospitals already run volunteer software, we turned to free clinics. " +
  "Free clinic discovery then showed that clinics, not students, were the real problem, so the product became workforce operations for clinics: recruit, screen, onboard, schedule and track hours. " +
  "Timeline: rough MVP in December 2025, launch in January 2026, deployed at a partner clinic in spring 2026.";

const axis = [
  { when: "Dec 2025", what: "rough MVP" },
  { when: "Jan 2026", what: "launch" },
  { when: "Spring 2026", what: "MVP deployed at a clinic" },
];

/** FIG. 01 body: three stations, two insights that moved us between them, and a date axis. */
export function PivotPath() {
  return (
    <div className="chp" role="img" aria-label={description}>
      <ol className="chp-track">
        {pivotStations.map((station, index) => (
          <Fragment key={station.title}>
            <motion.li
              className={`chp-station chp-station-${index}`}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.45, delay: index * 0.35, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <span className="chp-step">{station.step}</span>
              <strong className="chp-title">{station.title}</strong>
              <span className="chp-sub">{station.sub}</span>
            </motion.li>
            {index < pivotInsights.length ? (
              <motion.li
                className="chp-insight"
                aria-hidden="true"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.45, delay: index * 0.35 + 0.2 }}
              >
                <span className="chp-arrow" />
                <q className="chp-quote">{pivotInsights[index].quote}</q>
                <span className="chp-source">{pivotInsights[index].source}</span>
              </motion.li>
            ) : null}
          </Fragment>
        ))}
      </ol>
      <ol className="chp-axis" aria-hidden="true">
        {axis.map((tick) => (
          <li key={tick.when}>
            <i />
            <strong>{tick.when}</strong> {tick.what}
          </li>
        ))}
      </ol>
    </div>
  );
}
