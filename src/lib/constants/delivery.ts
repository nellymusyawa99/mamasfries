/* ──────────────────────────────────────────────────────────────
   Delivery zones – apartment complexes & their phases.
   Extensible: add new apartments as the business grows.
   ────────────────────────────────────────────────────────────── */

import type { ApartmentName } from "@/lib/types";

export interface ApartmentConfig {
  id: ApartmentName;
  label: string;
  phases: string[];
}

export const APARTMENTS: ApartmentConfig[] = [
  {
    id: "tsavo",
    label: "Tsavo Apartments",
    phases: [
      "Phase 1",
      "Phase 2",
      "Phase 3",
      "Phase 4",
    ],
  },
  // Add more apartments here in the future:
  // { id: "savanna", label: "Savanna Apartments", phases: ["Phase 1", "Phase 2"] },
];

/** Quick lookup for an apartment by ID */
export function getApartment(id: ApartmentName): ApartmentConfig | undefined {
  return APARTMENTS.find((a) => a.id === id);
}

/** All apartment IDs for validation */
export const APARTMENT_IDS = APARTMENTS.map((a) => a.id);
