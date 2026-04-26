export const TUNISIAN_GOVERNORATES = [
  "Ariana",
  "Béja",
  "Ben Arous",
  "Bizerte",
  "Gabès",
  "Gafsa",
  "Jendouba",
  "Kairouan",
  "Kasserine",
  "Kébili",
  "Kef",
  "Mahdia",
  "Manouba",
  "Médenine",
  "Monastir",
  "Nabeul",
  "Sfax",
  "Sidi Bouzid",
  "Siliana",
  "Sousse",
  "Tataouine",
  "Tozeur",
  "Tunis",
  "Zaghouan",
] as const;

export const FREE_SHIPPING_THRESHOLD_TND = 150;
export const VAT_RATE = 0.07;

const COASTAL_GOVERNORATES = new Set([
  "Ariana",
  "Ben Arous",
  "Bizerte",
  "Manouba",
  "Mahdia",
  "Monastir",
  "Nabeul",
  "Sfax",
  "Sousse",
  "Tunis",
]);

const SOUTH_GOVERNORATES = new Set([
  "Gabès",
  "Gafsa",
  "Médenine",
  "Tataouine",
  "Tozeur",
  "Kébili",
]);

export function shippingFeeForGovernorate(
  governorate: string | null | undefined,
  subtotalTnd: number,
): number {
  if (subtotalTnd >= FREE_SHIPPING_THRESHOLD_TND) return 0;
  if (!governorate) return 8;
  if (COASTAL_GOVERNORATES.has(governorate)) return 7;
  if (SOUTH_GOVERNORATES.has(governorate)) return 12;
  return 9;
}
