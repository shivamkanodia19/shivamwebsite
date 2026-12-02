import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { DemoReadouts, DemoTile, Segmented, useAutoplay } from "@/components/board";
import { categoryOrder, strategies, venueLabels, venueSkus, venueStands, type BoardSku, type StrategyId, type VenueType } from "./data";
import "./legendsDemos.css";
import "../demos-shared.css";

type Role = "Hero" | "Anchor" | "Workhorse" | "Add-on";
type Tile = { kind: "sku"; sku: BoardSku; role: Role } | { kind: "combo"; id: string; name: string; price: number; parts: string };

const venues: VenueType[] = ["stadium", "arena", "amphitheater"];
const CAP = 5;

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
  const [picked, setPicked] = useState<Set<string>>(() => new Set(venueSkus.stadium.map((s) => s.id)));
  const [on, setOn] = useState<Set<StrategyId>>(() => new Set<StrategyId>(["hero", "anchor"]));

  const skus = venueSkus[venue];
  const has = (id: StrategyId) => on.has(id);

  const loadVenue = (next: VenueType) => {
    setVenue(next);
    setPicked(new Set(venueSkus[next].map((s) => s.id)));
  };
  const swapVenue = () => loadVenue(venues[(venues.indexOf(venue) + 1) % venues.length]);
  const toggleSku = (id: string) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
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
    const n = strategies.length;
    const i = tick.current % (n * 2);
    tick.current += 1;
    if (i === n * 2 - 1) swapVenue();
    else toggleStrategy(strategies[i % n].id);
  });
  const reset = () => {
    loadVenue("stadium");
    setOn(new Set<StrategyId>(["hero", "anchor"]));
    tick.current = 0;
    resume();
  };

  const board = useMemo(() => {
    const chosen = skus.filter((s) => picked.has(s.id));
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
  }, [skus, picked, on]);

  // Illustrative heuristics
  const counts = board.screens.map((s) => s.length);
  const busiest = Math.max(...counts);
  const decision = Math.max(4, 8 + 0.6 * Math.max(0, busiest - 4) - (has("highlight") ? 1 : 0));
  const s1 = board.screens[0].filter((t) => t.kind === "sku");
  const premium = s1.filter((t) => t.kind === "sku" && (t.role === "Hero" || t.role === "Anchor")).length;
  const marginMix = s1.length ? Math.round((premium / s1.length) * 100) : 0;
  // Cannibalization proxy: neighbours on a screen from the same category at the same visual size.
  const sizeOf = (t: Tile) => (t.kind !== "sku" ? "C" : has("hero") && t.role === "Hero" ? "L" : has("anchor") && t.role === "Anchor" ? "M" : "S");
  let cannibal = 0;
  for (const screen of board.screens) {
    for (let i = 1; i < screen.length; i += 1) {
      const a = screen[i - 1];
      const b = screen[i];
      if (a.kind === "sku" && b.kind === "sku" && a.sku.category === b.sku.category && sizeOf(a) === sizeOf(b)) cannibal += 1;
    }
  }
  const cannibalLabel = cannibal <= 3 ? "Low" : cannibal <= 5 ? "Medium" : "High";
  const plain = has("format");

  const verdict = on.size === 0
    ? "No strategies on: the board is just a price list, sorted by sales."
    : `${on.size} example ${on.size === 1 ? "strategy" : "strategies"} on. ${[has("hero") ? "Heroes lead their screens." : "", has("limit") ? "Each screen holds at most 5 choices." : "", has("highlight") ? "Highlight boxes outline the heroes." : ""].filter(Boolean).join(" ")} Swap the venue: the same rules apply to a different menu.`.replace(/\s+/g, " ");

  return (
    <DemoTile
      span={12}
      id="menu-demo"
      title="Build a menu board, one rule at a time."
      description="Flip strategies on or off and watch the board rearrange. Swap venue to run the same rules on a different menu."
      tag="SYNTHETIC DATA · EXAMPLE STRATEGIES"
      onReset={reset}
      bodyRef={bodyRef}
      headerSlot={
        <button type="button" className="demo-btn" onClick={swapVenue}>
          Swap venue
        </button>
      }
      caption="Role and strategy names are examples, not the production rule set. The meters are rough heuristics."
    >
      <div className="lgd-mb">
        <div className="lgd-mb-controls">
          <div className="lgd-mb-group">
            <p className="kicker kicker-on-dark">Venue type</p>
            <Segmented<VenueType> label="Venue type" value={venue} onChange={loadVenue} options={venues.map((v) => ({ value: v, label: venueLabels[v] }))} />
          </div>

          <fieldset className="lgd-mb-group lgd-fieldset">
            <legend className="kicker kicker-on-dark">Stand SKUs ({picked.size} of {skus.length})</legend>
            <div className="lgd-check-grid">
              {skus.map((sku) => (
                <label key={sku.id} className="lgd-check">
                  <input type="checkbox" checked={picked.has(sku.id)} onChange={() => toggleSku(sku.id)} />
                  <span>{sku.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <fieldset className="lgd-mb-group lgd-fieldset lgd-mb-strats">
          <legend className="kicker kicker-on-dark">Examples of the strategy types</legend>
          <div className="lgd-strats">
            {strategies.map((s) => (
              <button key={s.id} type="button" className="lgd-strat" aria-pressed={on.has(s.id)} onClick={() => toggleStrategy(s.id)}>
                <span className="lgd-strat-copy">
                  <span className="lgd-strat-label">{s.label}</span>
                  <span className="lgd-strat-effect">{s.effect}</span>
                </span>
                <span className="lgd-switch" aria-hidden="true" />
              </button>
            ))}
          </div>
        </fieldset>

        <div className="lgd-mb-stage">
          <div className="lgd-mb-stagehead">
            <span className="lgd-mb-stand">{venueStands[venue]} · {venueLabels[venue].toUpperCase()}</span>
            <span className="lgd-strip" aria-label={`${on.size} of 10 example strategies active`}>
              {strategies.map((s) => (
                <i key={s.id} className={on.has(s.id) ? "is-on" : ""} />
              ))}
            </span>
          </div>
          <div className="lgd-screens">
            {board.screens.map((screen, si) => (
              <div key={si} className="lgd-screen" aria-label={`Screen ${si + 1}, ${screen.length} items`} role="group">
                <p className="lgd-screen-label">Screen {si + 1}</p>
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
                            S {formatPrice(sku.price, plain)} · M {formatPrice(sku.price + 2.5, plain)} · L {formatPrice(sku.price + 3, plain)}
                          </span>
                        ) : null}
                        {has("labels") ? <span className="lgd-item-desc">{sku.desc}</span> : null}
                        <span className="lgd-item-role">{role}</span>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
          <DemoReadouts
            items={[
              { label: "Est. decision time", value: `${decision.toFixed(1)}s`, tone: decision <= 8 ? "up" : "default" },
              { label: "Premium share, screen 1", value: `${marginMix}%`, tone: "hot" },
              { label: "Cannibalization risk", value: cannibalLabel, tone: cannibalLabel === "High" ? "down" : cannibalLabel === "Low" ? "up" : "default" },
            ]}
            verdict={verdict}
          />
        </div>
      </div>
    </DemoTile>
  );
}
