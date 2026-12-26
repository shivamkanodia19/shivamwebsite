import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { DemoTile, useAutoplay } from "@/components/board";
import { categoryOrder, venueSkus, type BoardSku, type StrategyId, type VenueType } from "./data";
import "./legendsDemos.css";
import "../demos-shared.css";

type Role = "Hero" | "Anchor" | "Workhorse" | "Add-on";
type Tile = { kind: "sku"; sku: BoardSku; role: Role } | { kind: "combo"; id: string; name: string; price: number; parts: string };

const venues: VenueType[] = ["stadium", "arena", "amphitheater"];
const CAP = 5;
const rules: { id: StrategyId; label: string }[] = [
  { id: "hero", label: "Best sellers first" },
  { id: "bundle", label: "Add a combo" },
  { id: "limit", label: "Fewer choices per screen" },
  { id: "labels", label: "Describe the food" },
];

/** Illustrative, deterministic role rules (example roles, not the production rule set). */
function assignRoles(skus: BoardSku[]): Map<string, Role> {
  const roles = new Map<string, Role>();
  for (const sku of skus) if (sku.salesRank <= 3 && sku.margin >= 0.6) roles.set(sku.id, "Hero");
  for (const cat of categoryOrder) {
    const inCat = skus.filter((s) => s.category === cat && !roles.has(s.id));
    if (inCat.length > 1) {
      const top = inCat.reduce((a, b) => (b.price > a.price ? b : a));
      roles.set(top.id, "Anchor");
    }
  }
  for (const sku of skus) if (!roles.has(sku.id)) roles.set(sku.id, sku.price < 6 ? "Add-on" : "Workhorse");
  return roles;
}

function formatPrice(value: number, plain: boolean) {
  if (plain) return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)));
  return `$${value.toFixed(2)}`;
}

/** LIVE DEMO: menu-board builder with example strategy types. */
export function MenuBoardBuilder() {
  const [venue, setVenue] = useState<VenueType>("stadium");
  const [on, setOn] = useState<Set<StrategyId>>(() => new Set<StrategyId>(["hero"]));

  const skus = venueSkus[venue];
  const has = (id: StrategyId) => on.has(id);

  const loadVenue = (next: VenueType) => {
    setVenue(next);
  };
  const swapVenue = () => loadVenue(venues[(venues.indexOf(venue) + 1) % venues.length]);
  const toggleStrategy = (id: StrategyId) =>
    setOn((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const bodyRef = useRef<HTMLDivElement>(null);
  const tick = useRef(0);
  // Autoplay: flip one strategy at a time, and swap venue after each full round.
  const { resume } = useAutoplay(bodyRef, 2000, () => {
    const n = rules.length;
    const i = tick.current % (n * 2);
    tick.current += 1;
    if (i === n * 2 - 1) swapVenue();
    else toggleStrategy(rules[i % n].id);
  });
  const reset = () => {
    loadVenue("stadium");
    setOn(new Set<StrategyId>(["hero"]));
    tick.current = 0;
    resume();
  };

  const board = useMemo(() => {
    const chosen = skus;
    const roles = assignRoles(chosen);
    const sortCat = (list: BoardSku[]) => {
      const sorted = [...list].sort((a, b) => (on.has("flow") ? a.prepSeconds - b.prepSeconds : a.salesRank - b.salesRank));
      if (on.has("anchor")) {
        const anchorIdx = sorted.findIndex((s) => roles.get(s.id) === "Anchor");
        if (anchorIdx > 0) sorted.unshift(sorted.splice(anchorIdx, 1)[0]);
      }
      return sorted;
    };
    const groups: BoardSku[][] = [
      [...sortCat(chosen.filter((s) => s.category === "Mains")), ...sortCat(chosen.filter((s) => s.category === "Snacks"))],
      sortCat(chosen.filter((s) => s.category === "Drinks")),
      sortCat(chosen.filter((s) => s.category === "Sweets")),
    ];
    let screens: Tile[][] = groups.map((g) => g.map((sku) => ({ kind: "sku" as const, sku, role: roles.get(sku.id)! })));

    if (on.has("hero")) {
      screens = screens.map((screen) => {
        const heroes = screen.filter((t) => t.kind === "sku" && t.role === "Hero");
        return [...heroes, ...screen.filter((t) => !(t.kind === "sku" && t.role === "Hero"))];
      });
    }
    if (on.has("bundle")) {
      const main = chosen.filter((s) => s.category === "Mains").sort((a, b) => a.salesRank - b.salesRank)[0];
      const drink = chosen.filter((s) => s.category === "Drinks").sort((a, b) => a.salesRank - b.salesRank)[0];
      if (main && drink) {
        const price = Math.round((main.price + drink.price) * 0.9 * 2) / 2;
        const combo: Tile = { kind: "combo", id: "combo", name: "Combo", price, parts: `${main.name} + ${drink.name}` };
        const lead = screens[0].filter((t) => t.kind === "sku" && on.has("hero") && t.role === "Hero").length;
        screens[0] = [...screens[0].slice(0, lead), combo, ...screens[0].slice(lead)];
      }
    }
    if (on.has("limit")) {
      const out: Tile[][] = [[], [], []];
      let carry: Tile[] = [];
      screens.forEach((screen, i) => {
        const all = [...carry, ...screen];
        out[i] = i < 2 ? all.slice(0, CAP) : all;
        carry = i < 2 ? all.slice(CAP) : [];
      });
      screens = out;
    }
    return { screens, roles };
  }, [skus, on]);

  const plain = has("format");

  return (
    <DemoTile
      span={12}
      id="menu-demo"
      title="Turn a rule on and the board rearranges"
      tag="SYNTHETIC DATA"
      onReset={reset}
      bodyRef={bodyRef}
      headerSlot={
        <button type="button" className="demo-btn" onClick={swapVenue}>
          Swap venue
        </button>
      }
      caption="Example rules on a made-up menu."
    >
      <div className="lgd-mb">
        <div className="lgd-rules" role="group" aria-label="Menu rules">
          {rules.map((s) => (
            <button key={s.id} type="button" className="lgd-rule" aria-pressed={on.has(s.id)} onClick={() => toggleStrategy(s.id)}>{s.label}</button>
          ))}
        </div>

        <div className="lgd-mb-stage">
          <div className="lgd-screens" aria-live="off">
            {board.screens.map((screen, si) => (
              <div key={si} className="lgd-screen" role="group" aria-label={`Screen ${si + 1}, ${screen.length} items`}>
                {screen.length === 0 ? <p className="lgd-screen-empty">Empty</p> : null}
                <ul>
                  {screen.map((t) => {
                    if (t.kind === "combo") {
                      return (
                        <motion.li layout key={t.id} className="lgd-item lgd-item-combo">
                          <span className="lgd-item-name">{t.name}</span>
                          <span className="lgd-item-price">{formatPrice(t.price, plain)}</span>
                          <span className="lgd-item-desc">{t.parts}</span>
                        </motion.li>
                      );
                    }
                    const { sku, role } = t;
                    const hero = role === "Hero";
                    const cls = [
                      "lgd-item",
                      hero && has("hero") ? "lgd-item-hero" : "",
                      hero && has("highlight") ? "lgd-item-hl" : "",
                      role === "Anchor" && has("anchor") ? "lgd-item-anchor" : "",
                    ].filter(Boolean).join(" ");
                    return (
                      <motion.li layout key={sku.id} className={cls}>
                        <span className="lgd-item-name">
                          {sku.name}
                          {has("badges") && sku.local ? <span className="lgd-chip">Local</span> : null}
                        </span>
                        <span className="lgd-item-price">{formatPrice(sku.price, plain)}</span>
                        {has("decoy") && sku.category === "Drinks" ? (
                          <span className="lgd-item-desc">
                            S {formatPrice(sku.price, plain)}, M {formatPrice(sku.price + 2.5, plain)}, L {formatPrice(sku.price + 3, plain)}
                          </span>
                        ) : null}
                        {has("labels") ? <span className="lgd-item-desc">{sku.desc}</span> : null}
                      </motion.li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DemoTile>
  );
}
