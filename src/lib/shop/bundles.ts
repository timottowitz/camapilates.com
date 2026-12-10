// Volume pricing for reformers: the discount depends on how many units are in the order.
// 1–3 units pay list price, 4–7 get 10% off, 8 or more get 15% off.

export interface VolumeTier {
  min: number;
  discountPercentage: number;
  label: string;
}

// Highest first, so the first tier whose minimum is met applies.
export const VOLUME_TIERS: VolumeTier[] = [
  { min: 8, discountPercentage: 15, label: 'Pack Estudio' },
  { min: 4, discountPercentage: 10, label: 'Pack Starter' },
  { min: 1, discountPercentage: 0, label: 'Individual' },
];

// Shortcuts shown above the − / + control; any quantity up to the maximum can be ordered.
export const QUICK_QUANTITIES = [1, 2, 4, 6, 8];
export const MAX_REFORMER_QUANTITY = 30;

export function tierFor(quantity: number): VolumeTier {
  return VOLUME_TIERS.find((tier) => quantity >= tier.min) ?? VOLUME_TIERS[VOLUME_TIERS.length - 1];
}

// The next tier up and how many more units reach it, or null at the top tier.
export function nextTier(quantity: number): { tier: VolumeTier; unitsAway: number } | null {
  const tier = [...VOLUME_TIERS].reverse().find((t) => t.min > quantity);
  return tier ? { tier, unitsAway: tier.min - quantity } : null;
}

export interface BundlePriceCalculation {
  quantity: number;
  discountPercentage: number;
  originalUnitPrice: number;
  discountedUnitPrice: number;
  originalTotalPrice: number;
  discountedTotalPrice: number;
  totalSavings: number;
}

/**
 * Reformers and machines (towers and gym reformers included) get volume pricing; accessories
 * and apparel do not.
 */
export function isReformerBed(p: { category?: string; name?: string; slug?: string }): boolean {
  if (!p) return false;
  const category = (p.category || '').trim().toLowerCase();
  return category !== 'accesorios' && category !== 'ropa';
}

export function calculateBundlePrice(basePrice: number | string, quantity: number): BundlePriceCalculation {
  const priceNum = typeof basePrice === 'number' ? basePrice : parseFloat(String(basePrice).replace(/[^0-9.]/g, '')) || 0;
  const { discountPercentage } = tierFor(quantity);

  const discountedUnitPrice = Math.round(priceNum * (1 - discountPercentage / 100));
  const originalTotalPrice = priceNum * quantity;
  const discountedTotalPrice = discountedUnitPrice * quantity;

  return {
    quantity,
    discountPercentage,
    originalUnitPrice: priceNum,
    discountedUnitPrice,
    originalTotalPrice,
    discountedTotalPrice,
    totalSavings: originalTotalPrice - discountedTotalPrice,
  };
}
