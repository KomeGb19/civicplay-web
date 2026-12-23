export type PackId = "starter" | "classroom" | "club";

export interface CardPack {
  id: PackId;
  name: string;
  decks: number;
  /** Price in NGN (displayed). */
  priceNaira: number;
  /** Price in kobo (Paystack accepts NGN in kobo). */
  priceKobo: number;
  label?: "Most popular" | "Best value";
  description?: string;
}

/**
 * Physical Civic Play card pack catalog.
 *
 * NOTE: Prices below are tentative placeholders for the UI phase.
 * Confirm final NGN pricing before wiring Paystack (amounts in kobo).
 */
export const CARD_PACKS: CardPack[] = [
  {
    id: "starter",
    name: "Starter Pack",
    decks: 1,
    priceNaira: 8000,
    priceKobo: 8000_00,
    description:
      "One deck of civic question cards — perfect for individuals and small groups.",
  },
  {
    id: "classroom",
    name: "Classroom Set",
    decks: 5,
    priceNaira: 32000,
    priceKobo: 3_200_000,
    label: "Most popular",
    description:
      "Five decks for classrooms, clubs and youth groups. Save ₦2,500.",
  },
  {
    id: "club",
    name: "Club Bundle",
    decks: 10,
    priceNaira: 56000,
    priceKobo: 5_600_000,
    label: "Best value",
    description:
      "Ten decks for schools, NGOs and large game nights. Save ₦7,000.",
  },
];

export function findPack(id: PackId) {
  return CARD_PACKS.find((p) => p.id === id);
}

export function formatNaira(kobo: number) {
  const naira = kobo / 100;
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(naira);
}
