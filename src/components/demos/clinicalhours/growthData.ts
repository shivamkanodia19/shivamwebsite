// SYNTHETIC - not real company data.
// Only the milestones are real (fact base C8): 400 users in the first 2.5 months,
// then +300 in the 2 weeks after marketing refocused on pre-health student orgs and
// peer referrals. Everything between those points, the per-source query results and
// the "keep it broad" line are an illustrative shape.

/** Week the marketing shift happens (about 2.5 months after launch). */
export const SHIFT_WEEK = 11;
export const LAST_WEEK = 13;

/** Cumulative users, weeks 0..11 (synthetic shape; week 0 = 0 and week 11 = 400 are the real anchors). */
export const history = [0, 55, 95, 128, 160, 190, 222, 255, 290, 325, 362, 400];

/** Weeks 12..13 after the refocus. Week 13 = 700 is the real "+300 in 2 weeks" anchor. */
export const focusTail = [520, 700];

/** Weeks 12..13 if the pre-shift pace had simply continued (illustrative counterfactual). */
export const broadTail = [438, 476];

export type Choice = "none" | "broad" | "focus";

export function seriesFor(choice: Choice): number[] {
  if (choice === "focus") return [...history, ...focusTail];
  if (choice === "broad") return [...history, ...broadTail];
  return history;
}

