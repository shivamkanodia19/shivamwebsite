import { motion, useReducedMotion } from "framer-motion";
import { Tile } from "@/components/board";
import "./clinicalhours-demos.css";

/** Pilot clinic applications: before (1x, no absolute label) vs after (4.25x, 150+). Real figures. */
export function PilotBars() {
  const reduced = useReducedMotion() ?? false;
  return (
    <Tile span={{ lg: 5, md: 6 }} className="chb">
      <div className="chb-head">
        <p className="kicker kicker-accent">Partner clinic · one cycle</p>
        <span className="badge badge-real">Real figures</span>
      </div>
      <h3 className="ch-tile-title">Applications, before and after.</h3>
      <div
        className="chb-bars"
        role="img"
        aria-label="Volunteer applications at the partner clinic rose 325 percent in one cycle, to more than 150, compared with its manual process."
      >
        <div className="chb-col">
          <div className="chb-track">
            <motion.span
              className="chb-bar"
              initial={reduced ? false : { height: 0 }}
              animate={reduced ? { height: "23.5%" } : undefined}
              whileInView={{ height: "23.5%" }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
            />
          </div>
          <span className="chb-label">Manual process</span>
        </div>
        <div className="chb-col">
          <div className="chb-track">
            <motion.span
              className="chb-bar chb-bar-hot"
              initial={reduced ? false : { height: 0 }}
              animate={reduced ? { height: "100%" } : undefined}
              whileInView={{ height: "100%" }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 1, delay: 0.15, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <span className="chb-val">+325%</span>
            </motion.span>
          </div>
          <span className="chb-label">On ClinicalHours</span>
        </div>
      </div>
      <p className="chb-foot">
        <strong>+325%</strong> applications and <strong>-50%</strong> recruiting time, measured at our partner clinic against its own manual process.
      </p>
    </Tile>
  );
}

/** Light tile: the growth loop behind the demo (query, refocus, users). */
export function GrowthLoop() {
  const steps = [
    { k: "Query", t: "SQL on signup, referral and retention data", s: "where do students come from, who brings friends, who stays" },
    { k: "Decide", t: "Refocus on pre-health orgs and peer referrals", s: "fewer channels, better ones" },
    { k: "Grow", t: "Students who refer more students", s: "the loop feeds the next query" },
  ];
  return (
    <Tile span={{ lg: 4, md: 6 }} tone="paper" className="chl">
      <p className="kicker kicker-accent">Growth loop</p>
      <h3 className="ch-tile-title">I let the data pick the channel.</h3>
      <ol
        className="chl-steps"
        role="img"
        aria-label="Growth loop: SQL analysis of signup, referral and retention data, then refocusing marketing on pre-health student orgs and peer referrals, then more students who refer more students, which feeds the next query."
      >
        {steps.map((step, i) => (
          <li key={step.k}>
            <span className="chl-num">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <span className="chl-k">{step.k}</span>
              <strong>{step.t}</strong>
              <span className="chl-s">{step.s}</span>
            </div>
          </li>
        ))}
      </ol>
      <p className="chl-back" aria-hidden="true">
        ↺ back to 01
      </p>
    </Tile>
  );
}
