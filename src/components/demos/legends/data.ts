// SYNTHETIC: not real company data. Prices, costs, elasticities, volumes, SKUs and
// orders below are made up for the demos on /work/legends. None of the real model's
// numbers appear here. Item values follow verify-confidentiality item 3 so the default
// advance/hold split does not mirror any real recommendation.

export type PriceItem = {
  id: string;
  name: string;
  /** today's price */
  p0: number;
  unitCost: number;
  /** constant price elasticity (negative) */
  elasticity: number;
  baseUnitsPerGame: number;
};

export const priceItems: PriceItem[] = [
  { id: "hotdog", name: "Classic hot dog", p0: 7.5, unitCost: 1.4, elasticity: -0.6, baseUnitsPerGame: 9000 },
  { id: "pretzel", name: "Soft pretzel", p0: 8.0, unitCost: 1.1, elasticity: -0.8, baseUnitsPerGame: 6000 },
  { id: "nachos", name: "Nachos", p0: 11.0, unitCost: 2.2, elasticity: -1.5, baseUnitsPerGame: 5500 },
  { id: "soda", name: "Fountain soda", p0: 7.0, unitCost: 0.6, elasticity: -0.7, baseUnitsPerGame: 12000 },
  { id: "popcorn", name: "Popcorn bucket", p0: 10.0, unitCost: 0.9, elasticity: -1.6, baseUnitsPerGame: 4000 },
  { id: "beer", name: "Domestic beer 16 oz", p0: 14.0, unitCost: 2.8, elasticity: -0.5, baseUnitsPerGame: 15000 },
];

/* ---------------- Menu-board builder ---------------- */

export type Category = "Mains" | "Snacks" | "Drinks" | "Sweets";
export const categoryOrder: Category[] = ["Mains", "Snacks", "Drinks", "Sweets"];

export type BoardSku = {
  id: string;
  name: string;
  category: Category;
  price: number;
  /** 1 = best seller at this stand */
  salesRank: number;
  /** contribution margin, 0 to 1 */
  margin: number;
  prepSeconds: number;
  desc: string;
  local?: boolean;
};

export type VenueType = "stadium" | "arena" | "amphitheater";

export const venueLabels: Record<VenueType, string> = {
  stadium: "Stadium",
  arena: "Arena",
  amphitheater: "Amphitheater",
};

export const venueStands: Record<VenueType, string> = {
  stadium: "STAND 112",
  arena: "STAND 08",
  amphitheater: "LAWN BAR",
};

export const venueSkus: Record<VenueType, BoardSku[]> = {
  stadium: [
    { id: "s1", name: "Brisket sandwich", category: "Mains", price: 16, salesRank: 2, margin: 0.66, prepSeconds: 70, desc: "Smoked, sliced to order", local: true },
    { id: "s2", name: "Classic hot dog", category: "Mains", price: 7.5, salesRank: 1, margin: 0.72, prepSeconds: 25, desc: "All-beef, toasted bun" },
    { id: "s3", name: "Chicken tenders", category: "Mains", price: 13, salesRank: 4, margin: 0.58, prepSeconds: 90, desc: "With fries and sauce" },
    { id: "s4", name: "Loaded nachos", category: "Snacks", price: 11, salesRank: 3, margin: 0.68, prepSeconds: 45, desc: "Queso, jalapenos, pico" },
    { id: "s5", name: "Soft pretzel", category: "Snacks", price: 8, salesRank: 6, margin: 0.7, prepSeconds: 20, desc: "Warm, with mustard" },
    { id: "s6", name: "Popcorn", category: "Snacks", price: 5.5, salesRank: 8, margin: 0.82, prepSeconds: 10, desc: "Fresh popped" },
    { id: "s7", name: "Domestic draft", category: "Drinks", price: 14, salesRank: 5, margin: 0.64, prepSeconds: 30, desc: "16 oz pour" },
    { id: "s8", name: "Local craft can", category: "Drinks", price: 15, salesRank: 9, margin: 0.55, prepSeconds: 15, desc: "Rotating Texas brewery", local: true },
    { id: "s9", name: "Fountain soda", category: "Drinks", price: 7, salesRank: 7, margin: 0.85, prepSeconds: 12, desc: "Free refill cup" },
    { id: "s10", name: "Bottled water", category: "Drinks", price: 5, salesRank: 10, margin: 0.8, prepSeconds: 5, desc: "20 oz" },
    { id: "s11", name: "Funnel cake", category: "Sweets", price: 10, salesRank: 11, margin: 0.62, prepSeconds: 80, desc: "Powdered sugar" },
    { id: "s12", name: "Ice cream cup", category: "Sweets", price: 5.5, salesRank: 12, margin: 0.66, prepSeconds: 15, desc: "Vanilla or chocolate" },
  ],
  arena: [
    { id: "a1", name: "Cheeseburger", category: "Mains", price: 14, salesRank: 2, margin: 0.6, prepSeconds: 80, desc: "Double patty, pickles" },
    { id: "a2", name: "Street tacos", category: "Mains", price: 12, salesRank: 3, margin: 0.66, prepSeconds: 50, desc: "Three, with salsa verde", local: true },
    { id: "a3", name: "Pizza slice", category: "Mains", price: 9, salesRank: 1, margin: 0.74, prepSeconds: 20, desc: "Pepperoni or cheese" },
    { id: "a4", name: "Wings basket", category: "Snacks", price: 15, salesRank: 5, margin: 0.52, prepSeconds: 95, desc: "Six, buffalo or dry rub" },
    { id: "a5", name: "Fries", category: "Snacks", price: 6.5, salesRank: 4, margin: 0.8, prepSeconds: 30, desc: "Sea salt" },
    { id: "a6", name: "Pretzel bites", category: "Snacks", price: 8.5, salesRank: 8, margin: 0.7, prepSeconds: 20, desc: "With queso" },
    { id: "a7", name: "Draft lager", category: "Drinks", price: 13, salesRank: 6, margin: 0.64, prepSeconds: 30, desc: "20 oz pour" },
    { id: "a8", name: "Hard seltzer", category: "Drinks", price: 12.5, salesRank: 9, margin: 0.6, prepSeconds: 10, desc: "Assorted flavors" },
    { id: "a9", name: "Fountain soda", category: "Drinks", price: 6.5, salesRank: 7, margin: 0.85, prepSeconds: 12, desc: "Large cup" },
    { id: "a10", name: "Lemonade", category: "Drinks", price: 7, salesRank: 10, margin: 0.78, prepSeconds: 15, desc: "Fresh squeezed", local: true },
    { id: "a11", name: "Churros", category: "Sweets", price: 7.5, salesRank: 11, margin: 0.7, prepSeconds: 25, desc: "Cinnamon sugar" },
    { id: "a12", name: "Cookie", category: "Sweets", price: 4.5, salesRank: 12, margin: 0.75, prepSeconds: 5, desc: "Chocolate chunk" },
  ],
  amphitheater: [
    { id: "m1", name: "Grilled chicken wrap", category: "Mains", price: 13, salesRank: 4, margin: 0.6, prepSeconds: 60, desc: "Greens, chipotle mayo" },
    { id: "m2", name: "Bratwurst", category: "Mains", price: 10, salesRank: 2, margin: 0.68, prepSeconds: 30, desc: "Grilled onions", local: true },
    { id: "m3", name: "Veggie bowl", category: "Mains", price: 12, salesRank: 7, margin: 0.64, prepSeconds: 40, desc: "Rice, roasted vegetables" },
    { id: "m4", name: "Cheese plate", category: "Snacks", price: 16, salesRank: 9, margin: 0.58, prepSeconds: 35, desc: "For two" },
    { id: "m5", name: "Kettle chips", category: "Snacks", price: 5, salesRank: 6, margin: 0.8, prepSeconds: 5, desc: "Sea salt and vinegar" },
    { id: "m6", name: "Hummus cup", category: "Snacks", price: 7, salesRank: 10, margin: 0.72, prepSeconds: 10, desc: "With pita chips" },
    { id: "m7", name: "Glass of wine", category: "Drinks", price: 15, salesRank: 3, margin: 0.7, prepSeconds: 20, desc: "Red, white or rose" },
    { id: "m8", name: "Frozen margarita", category: "Drinks", price: 16, salesRank: 1, margin: 0.74, prepSeconds: 25, desc: "Lime or mango" },
    { id: "m9", name: "Craft can", category: "Drinks", price: 13, salesRank: 5, margin: 0.6, prepSeconds: 10, desc: "Rotating local brewery", local: true },
    { id: "m10", name: "Sparkling water", category: "Drinks", price: 5.5, salesRank: 8, margin: 0.82, prepSeconds: 5, desc: "Lemon or plain" },
    { id: "m11", name: "Brownie", category: "Sweets", price: 6, salesRank: 11, margin: 0.72, prepSeconds: 5, desc: "Fudge, walnut" },
    { id: "m12", name: "Gelato", category: "Sweets", price: 7, salesRank: 12, margin: 0.66, prepSeconds: 15, desc: "Two scoops" },
  ],
};

/** Examples of the strategy types. The real list of 10 is not published here. */
export type StrategyId =
  | "hero"
  | "anchor"
  | "decoy"
  | "limit"
  | "bundle"
  | "highlight"
  | "flow"
  | "format"
  | "labels"
  | "badges";

export const strategies: { id: StrategyId; label: string; effect: string }[] = [
  { id: "hero", label: "Hero placement", effect: "Heroes move top-left at double size" },
  { id: "anchor", label: "Price anchoring", effect: "The premium item leads its category" },
  { id: "decoy", label: "Decoy sizing", effect: "Drinks show a size ladder" },
  { id: "limit", label: "Limited choice per panel", effect: "At most 5 items per screen" },
  { id: "bundle", label: "Bundles / combos", effect: "Adds a combo tile" },
  { id: "highlight", label: "Visual highlight boxes", effect: "Outlines the heroes" },
  { id: "flow", label: "Ordering by line flow", effect: "Quick-prep items first" },
  { id: "format", label: "Prices without \"$\"", effect: "Strips \"$\" and \".00\"" },
  { id: "labels", label: "Descriptive labels", effect: "Adds a short description" },
  { id: "badges", label: "Local or limited badges", effect: "Tags local items" },
];

/* ---------------- Reconcile mini-demo ---------------- */

export type OrderRow = { id: string; revenue: number };
export type ItemRow = { order: string; sku: string; amount: number; issue?: "refund" | "duplicate" };

export const orders: OrderRow[] = [
  { id: "1001", revenue: 18.5 },
  { id: "1002", revenue: 7.5 },
  { id: "1003", revenue: 31.0 },
  { id: "1004", revenue: 22.0 },
  { id: "1005", revenue: 12.0 },
  { id: "1006", revenue: 25.5 },
  { id: "1007", revenue: 16.0 },
  { id: "1008", revenue: 9.0 },
];

/** 19 item lines. Two are wrong: a refunded line still counted, and a duplicated line. */
export const itemRows: ItemRow[] = [
  { order: "1001", sku: "Hot dog", amount: 9.0 },
  { order: "1001", sku: "Soda", amount: 9.5 },
  { order: "1002", sku: "Hot dog", amount: 7.5 },
  { order: "1003", sku: "Nachos", amount: 11.0 },
  { order: "1003", sku: "Draft", amount: 14.0 },
  { order: "1003", sku: "Water", amount: 6.0 },
  { order: "1004", sku: "Draft", amount: 14.0 },
  { order: "1004", sku: "Pretzel", amount: 8.0 },
  { order: "1004", sku: "Soda", amount: 7.0, issue: "refund" },
  { order: "1005", sku: "Soda", amount: 7.0 },
  { order: "1005", sku: "Popcorn", amount: 5.0 },
  { order: "1006", sku: "Tenders", amount: 10.0 },
  { order: "1006", sku: "Pretzel", amount: 8.0 },
  { order: "1006", sku: "Hot dog", amount: 7.5 },
  { order: "1007", sku: "Nachos", amount: 9.0 },
  { order: "1007", sku: "Soda", amount: 7.0 },
  { order: "1007", sku: "Soda", amount: 7.0, issue: "duplicate" },
  { order: "1008", sku: "Popcorn", amount: 5.0 },
  { order: "1008", sku: "Water", amount: 4.0 },
];
