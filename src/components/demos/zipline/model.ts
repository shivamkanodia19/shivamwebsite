// SYNTHETIC - not real company data. Illustrative delivery-business model for the
// "Move a lever" demo. None of these numbers describe Zipline.

export type LeverKey = "customers" | "frequency" | "merchants" | "revenue" | "varCost" | "fixed";

export type Inputs = Record<LeverKey, number>;

/** Synthetic cap: each merchant can fill at most this many orders a month. */
export const ORDERS_PER_MERCHANT = 400;
/** Synthetic price response: demand is quoted at this revenue per order... */
export const REF_PRICE = 12;
/** ...and moves with this made-up elasticity when revenue per order changes. */
export const ELASTICITY = -1.5;

export type Branch = "demand" | "supply" | "economics";

export type LeverSpec = {
  key: LeverKey;
  label: string;
  short: string;
  branch: Branch;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
};

export const formatInt = (v: number) => Math.round(v).toLocaleString("en-US");

export function money(v: number): string {
  const sign = v < 0 ? "-" : "";
  const a = Math.abs(v);
  if (a >= 1_000_000) return `${sign}$${(a / 1_000_000).toFixed(2)}M`;
  if (a >= 10_000) return `${sign}$${Math.round(a / 1000)}k`;
  if (a >= 1000) return `${sign}$${(a / 1000).toFixed(1)}k`;
  return `${sign}$${Math.round(a)}`;
}

export function signedMoney(v: number): string {
  if (Math.abs(v) < 50) return "$0";
  return `${v > 0 ? "+" : ""}${money(v)}`;
}

export const levers: LeverSpec[] = [
  { key: "customers", label: "Active customers", short: "Customers", branch: "demand", min: 1000, max: 50000, step: 500, format: formatInt },
  { key: "frequency", label: `Orders per customer a month (at $${REF_PRICE} an order)`, short: "Order frequency", branch: "demand", min: 0.5, max: 6, step: 0.1, format: (v) => v.toFixed(1) },
  { key: "merchants", label: `Merchants (each fills up to ${ORDERS_PER_MERCHANT} orders a month)`, short: "Merchants", branch: "supply", min: 10, max: 300, step: 5, format: formatInt },
  { key: "revenue", label: "Revenue per order", short: "Revenue per order", branch: "economics", min: 6, max: 20, step: 0.5, format: (v) => `$${v.toFixed(2)}` },
  { key: "varCost", label: "Variable cost per order", short: "Variable cost per order", branch: "economics", min: 2, max: 12, step: 0.25, format: (v) => `$${v.toFixed(2)}` },
  { key: "fixed", label: "Fixed costs per month", short: "Fixed costs", branch: "economics", min: 50000, max: 500000, step: 10000, format: (v) => money(v) },
];

export const leverByKey = Object.fromEntries(levers.map((l) => [l.key, l])) as Record<LeverKey, LeverSpec>;

export const defaultInputs: Inputs = { customers: 12000, frequency: 2, merchants: 80, revenue: 12, varCost: 5, fixed: 150000 };

export const presets: { id: string; label: string; inputs: Inputs }[] = [
  { id: "start", label: "Starting point", inputs: defaultInputs },
  { id: "supply", label: "Supply-limited", inputs: { customers: 20000, frequency: 2.4, merchants: 90, revenue: 12, varCost: 7, fixed: 150000 } },
  { id: "thin", label: "Thin margin", inputs: { customers: 25000, frequency: 2.5, merchants: 220, revenue: 12, varCost: 10.5, fixed: 120000 } },
];

export type Outcome = {
  demand: number;
  priceFactor: number;
  cap: number;
  orders: number;
  unfilled: number;
  marginPerOrder: number;
  contribution: number;
  profit: number;
  constraint: "demand-limited" | "supply-limited";
};

export function evaluate(i: Inputs): Outcome {
  const priceFactor = Math.pow(i.revenue / REF_PRICE, ELASTICITY);
  const demand = i.customers * i.frequency * priceFactor;
  const cap = i.merchants * ORDERS_PER_MERCHANT;
  const orders = Math.min(demand, cap);
  const marginPerOrder = i.revenue - i.varCost;
  const contribution = orders * marginPerOrder;
  return {
    demand,
    priceFactor,
    cap,
    orders,
    unfilled: Math.max(0, demand - cap),
    marginPerOrder,
    contribution,
    profit: contribution - i.fixed,
    constraint: demand <= cap ? "demand-limited" : "supply-limited",
  };
}

export type Sensitivity = { key: LeverKey; down: number; up: number; best: number };

/** Profit change from moving each lever -10% and +10%, sorted by the larger swing. */
export function tornado(i: Inputs): Sensitivity[] {
  const base = evaluate(i).profit;
  return levers
    .map(({ key }) => {
      const down = evaluate({ ...i, [key]: i[key] * 0.9 }).profit - base;
      const up = evaluate({ ...i, [key]: i[key] * 1.1 }).profit - base;
      return { key, down, up, best: Math.max(down, up) };
    })
    .sort((a, b) => Math.max(Math.abs(b.down), Math.abs(b.up)) - Math.max(Math.abs(a.down), Math.abs(a.up)));
}

type Pilotable = Exclude<LeverKey, "fixed">;

const pilotPlans: Record<Pilotable, (dir: "up" | "down") => string> = {
  customers: () => "Pilot: a local sign-up push in one zone for 4 weeks. KPI: new active customers per week. Guardrail: margin per order. Control: a matched zone.",
  frequency: () => "Pilot: a repeat-order offer for existing customers in one zone for 4 weeks. KPI: orders per customer per month. Guardrail: margin per order. Control: a matched zone.",
  merchants: () => "Pilot: +10% merchants in one zone for 4 weeks. KPI: fulfilled orders per day. Guardrail: delivery time. Control: a matched zone.",
  revenue: (dir) =>
    dir === "up"
      ? "Pilot: a small fee or basket-size test in one zone for 4 weeks. KPI: revenue per order. Guardrail: orders per customer. Control: a matched zone."
      : "Pilot: a lower delivery fee in one zone for 4 weeks. KPI: orders per customer. Guardrail: margin per order. Control: a matched zone.",
  varCost: () => "Pilot: batching and routing changes in one zone for 4 weeks. KPI: variable cost per order. Guardrail: delivery time. Control: a matched zone.",
};

export type PilotDraft = { lever: LeverKey; dir: "up" | "down"; gain: number; plan: string; note?: string };

/** Pick the lever with the best +/-10% gain that a zone pilot can actually test. */
export function draftPilot(i: Inputs): PilotDraft {
  const ranked = tornado(i).filter((s) => s.best >= 50).sort((a, b) => b.best - a.best);
  const pick = (s: Sensitivity): PilotDraft => {
    const dir = s.up >= s.down ? "up" : "down";
    return { lever: s.key, dir, gain: s.best, plan: pilotPlans[s.key as Pilotable](dir) };
  };
  const top = ranked[0];
  if (!top) {
    return { lever: "customers", dir: "up", gain: 0, plan: "No single 10% move helps here. Go back to the tree: the problem is the model, not one lever." };
  }
  if (top.key === "fixed") {
    const next = ranked.find((s) => s.key !== "fixed");
    const note = "Fixed costs rank first, but they move through planning (sites, staffing), not a zone test, so the pilot goes to the next lever.";
    if (!next) return { lever: "fixed", dir: "down", gain: top.best, plan: "No zone pilot fits here. Fixed costs are a planning decision.", note };
    return { ...pick(next), note };
  }
  return pick(top);
}
