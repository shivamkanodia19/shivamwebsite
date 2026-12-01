// SYNTHETIC: not real company or patient data. Every patient, value, threshold and message
// below is invented for the demo. The refill-age bands are an illustrative protocol only.
// Never use the en dash or em dash characters in this file's strings.

export const CHART_SECTIONS = ["Meds", "Allergies", "Recent labs", "Problems", "Vitals", "Notes", "Imaging", "History"] as const;
export type ChartSection = (typeof CHART_SECTIONS)[number];

export type ItemKind = "lab" | "refill" | "chart" | "message";

export type InboxItem = {
  id: string;
  patient: string;
  initials: string;
  kind: ItemKind;
  title: string;
  /** which interactive input this item exposes */
  control?: "potassium" | "visitDays" | "controlled";
  sections: ChartSection[];
  basedOn: string[];
};

export const KIND_LABEL: Record<ItemKind, string> = { lab: "Lab", refill: "Refill", chart: "Chart update", message: "Message" };

export const INBOX: InboxItem[] = [
  {
    id: "a",
    patient: "Patient A",
    initials: "PA",
    kind: "lab",
    title: "Lipid panel",
    sections: ["Recent labs", "Notes", "Meds"],
    basedOn: ["Lipid trend, last 3 panels", "Last visit plan", "Med list"],
  },
  {
    id: "b",
    patient: "Patient B",
    initials: "PB",
    kind: "lab",
    title: "Potassium",
    control: "potassium",
    sections: ["Recent labs", "Meds", "Problems"],
    basedOn: ["Potassium history", "Med list", "Problem list"],
  },
  {
    id: "c",
    patient: "Patient C",
    initials: "PC",
    kind: "refill",
    title: "Lisinopril 10 mg",
    control: "visitDays",
    sections: ["Meds", "Vitals", "Notes"],
    basedOn: ["Med list", "Last BP readings", "Last visit date"],
  },
  {
    id: "d",
    patient: "Patient D",
    initials: "PD",
    kind: "refill",
    title: "Sleep medication",
    control: "controlled",
    sections: ["Meds", "Allergies", "Notes"],
    basedOn: ["Med list", "Allergies", "Last visit plan"],
  },
  {
    id: "e",
    patient: "Patient E",
    initials: "PE",
    kind: "chart",
    title: "Outside visit summary",
    sections: ["Vitals", "History", "Notes"],
    basedOn: ["Outside summary", "Vitals log", "History"],
  },
  {
    id: "f",
    patient: "Patient F",
    initials: "PF",
    kind: "message",
    title: "Refill question",
    sections: ["Meds", "Notes"],
    basedOn: [],
  },
];

export type DemoInputs = {
  /** mmol/L, synthetic reference range 3.5 to 5.0 */
  potassium: number;
  /** days since the last visit (refill protocol, illustrative) */
  visitDays: number;
  /** is Patient D's refill a controlled substance? */
  controlled: boolean;
};

export const DEFAULT_INPUTS: DemoInputs = { potassium: 4.1, visitDays: 60, controlled: false };

/** Illustrative refill protocol bands (synthetic; not any customer's protocol). */
export const REFILL_BANDS = { bridge: 120, route: 240 };

export type Triage =
  | { outcome: "draft"; summary: string; draft: string; note?: string }
  | { outcome: "escalate"; rule: string; summary: string };

/** The deterministic gate + draft templates. Pure function of the item and the inputs. */
export function triage(item: InboxItem, inputs: DemoInputs): Triage {
  switch (item.id) {
    case "a":
      return {
        outcome: "draft",
        summary: "LDL 96 mg/dL, steady and inside the goal set at the last visit.",
        draft: "Good news: your cholesterol is right where your doctor wanted it, about the same as last time. Keep taking your current medicine. We will check it again at your next yearly visit.",
      };
    case "b": {
      const k = inputs.potassium;
      if (k >= 6) return { outcome: "escalate", rule: "Critical value (HH)", summary: `Potassium ${k.toFixed(1)} mmol/L is in the critical range.` };
      if (k > 5) return { outcome: "escalate", rule: "Abnormal flag (H)", summary: `Potassium ${k.toFixed(1)} mmol/L is above the reference range.` };
      return {
        outcome: "draft",
        summary: `Potassium ${k.toFixed(1)} mmol/L, inside the 3.5 to 5.0 reference range.`,
        draft: "Your potassium level came back normal. No changes are needed to your medicines. Reply here if you have any questions.",
      };
    }
    case "c": {
      const days = inputs.visitDays;
      if (days > REFILL_BANDS.route)
        return { outcome: "escalate", rule: `Protocol: over ${REFILL_BANDS.route} days since visit`, summary: `Last visit ${days} days ago. Route to physician.` };
      if (days >= REFILL_BANDS.bridge)
        return {
          outcome: "draft",
          summary: `Last visit ${days} days ago. 30-day bridge + visit flag.`,
          draft: "We sent a 30-day supply of your blood pressure medicine to your pharmacy. Please book a visit in the next month so your doctor can check in before the next refill.",
          note: "Visit flag added",
        };
      return {
        outcome: "draft",
        summary: `Last visit ${days} days ago. Refill as requested.`,
        draft: "Your refill for lisinopril has been sent to your pharmacy. Keep taking it once a day as before.",
      };
    }
    case "d":
      if (inputs.controlled) return { outcome: "escalate", rule: "Controlled Rx fails closed", summary: "Controlled substance refill. No draft, physician only." };
      return {
        outcome: "draft",
        summary: "Non-controlled refill, active on the med list, no allergy conflicts.",
        draft: "Your refill has been sent to your pharmacy. Take it as directed, and let us know if your sleep has changed.",
      };
    case "e":
      return {
        outcome: "draft",
        summary: "Outside clinic sent two blood pressure readings and a visit note.",
        draft: "Proposed chart update: add the two outside blood pressure readings to vitals and attach the outside visit note to history. No medication changes reported.",
      };
    case "f":
    default:
      return { outcome: "escalate", rule: "Red-flag symptom", summary: "Message mentions chest pain since last night." };
  }
}

/** Index values only. Ratios match the reported results (82% lower token cost, 64% lower latency); absolute values are hidden. */
export const INDEX = { full: { tokens: 100, latency: 100 }, retrieval: { tokens: 18, latency: 36 } };
