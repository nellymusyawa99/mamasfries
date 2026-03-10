/* ──────────────────────────────────────────────────────────────
   Static menu data – used as seed & client-side fallback.
   In production, products live in Supabase and this acts as
   the initial seed + type reference.
   ────────────────────────────────────────────────────────────── */

import type { Product } from "@/lib/types";

// Deterministic IDs so we can reference them in seeds & coupons
export const PRODUCT_IDS = {
  PLAIN_FRIES: "f1000000-0000-0000-0000-000000000001",
  SEASONED_FRIES: "f1000000-0000-0000-0000-000000000002",
  SAUSAGE: "f1000000-0000-0000-0000-000000000003",
  COMBO_1_SAUSAGE: "f1000000-0000-0000-0000-000000000004",
  COMBO_2_SAUSAGE: "f1000000-0000-0000-0000-000000000005",
  MARINATED_CHICKEN: "f1000000-0000-0000-0000-000000000006",
  COMBO_SAUSAGE_JUICE: "f1000000-0000-0000-0000-000000000009",
  EMBE_JUICE: "f1000000-0000-0000-0000-000000000007",
  UKWAJU_JUICE: "f1000000-0000-0000-0000-000000000008",
} as const;

export const MENU_ITEMS: Product[] = [
  {
    id: PRODUCT_IDS.PLAIN_FRIES,
    name: "Plain Fries",
    description: "Golden crispy fries, perfectly salted and served hot.",
    price: 140,
    category: "fries",
    variant: "plain",
    imageUrl: "/fries.png",
    isAvailable: true,
    isComingSoon: false,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: PRODUCT_IDS.SEASONED_FRIES,
    name: "Seasoned Fries",
    description:
      "Our signature fries tossed in Mama's secret spice blend.",
    price: 140,
    category: "fries",
    variant: "seasoned",
    imageUrl: "/fries.png",
    isAvailable: true,
    isComingSoon: false,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: PRODUCT_IDS.SAUSAGE,
    name: "Sausage",
    description: "Juicy grilled sausage with a smoky char.",
    price: 50,
    category: "sausage",
    imageUrl: "/sausage.png",
    isAvailable: true,
    isComingSoon: false,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: PRODUCT_IDS.COMBO_1_SAUSAGE,
    name: "Fries + 1 Sausage",
    description: "A full plate of golden fries with one grilled sausage.",
    price: 190,
    category: "combo",
    imageUrl: "/sausages.jpg",
    isAvailable: true,
    isComingSoon: false,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: PRODUCT_IDS.COMBO_2_SAUSAGE,
    name: "Fries + 2 Sausages",
    description:
      "Loaded combo — golden fries plus two juicy sausages.",
    price: 240,
    category: "combo",
    imageUrl: "/sausages.jpg",
    isAvailable: true,
    isComingSoon: false,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: PRODUCT_IDS.COMBO_SAUSAGE_JUICE,
    name: "Fries + Sausage + Juice",
    description: "The ultimate combo — crispy fries, juicy sausage, and a fresh juice.",
    price: 260,
    category: "combo",
    imageUrl: "/fries.png",
    isAvailable: true,
    isComingSoon: false,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: PRODUCT_IDS.EMBE_JUICE,
    name: "Embe Juice",
    description: "Fresh mango juice — sweet, cold, and refreshing.",
    price: 70,
    category: "drink",
    imageUrl: "/embe.png",
    isAvailable: true,
    isComingSoon: false,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: PRODUCT_IDS.UKWAJU_JUICE,
    name: "Ukwaju Juice",
    description: "Tangy tamarind juice — the perfect thirst quencher.",
    price: 70,
    category: "drink",
    imageUrl: "/ukwaju.png",
    isAvailable: true,
    isComingSoon: false,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: PRODUCT_IDS.MARINATED_CHICKEN,
    name: "Marinated Chicken",
    description:
      "Tender chicken marinated in aromatic spices — coming soon!",
    price: 0,
    category: "chicken",
    imageUrl: "/chicken.jpg",
    isAvailable: false,
    isComingSoon: true,
    createdAt: "",
    updatedAt: "",
  },
];

/** Active menu items only (available & not coming soon) */
export const ACTIVE_MENU = MENU_ITEMS.filter(
  (item) => item.isAvailable && !item.isComingSoon,
);

/** Food items only (no drinks) */
export const FOOD_MENU = ACTIVE_MENU.filter(
  (item) => item.category !== "drink",
);

/** Drinks only */
export const DRINKS_MENU = ACTIVE_MENU.filter(
  (item) => item.category === "drink",
);

/** Coming soon items */
export const COMING_SOON_ITEMS = MENU_ITEMS.filter(
  (item) => item.isComingSoon,
);

/** Quick lookup map */
export const PRODUCT_MAP = new Map(MENU_ITEMS.map((p) => [p.id, p]));
