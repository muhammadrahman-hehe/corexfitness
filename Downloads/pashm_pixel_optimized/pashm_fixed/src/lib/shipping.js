// frontend/src/lib/shipping.js
// ─────────────────────────────────────────────────────────────────────────────
// Bug Fixed: Shipping threshold was PKR 8,000 in frontend but PKR 5,000
//   in backend — causing the customer to see a different total than what
//   the order was actually created with.
//   Fix: Single source of truth. Import from this file in both places.
//
// NOTE for backend: The backend/routes/orders.js uses the same values
//   (FREE_SHIPPING_THRESHOLD = 8000, SHIPPING_COST = 350) as exported here.
//   Keep these in sync manually or extract to a shared package if using a monorepo.
// ─────────────────────────────────────────────────────────────────────────────

/** PKR amount above which shipping is free */
export const FREE_SHIPPING_THRESHOLD = 8000;

/** PKR flat shipping cost when below the threshold */
export const SHIPPING_COST = 350;

/**
 * Calculate shipping cost based on subtotal.
 * @param {number} subtotal - Cart subtotal in PKR
 * @returns {number} - Shipping cost in PKR (0 if free)
 */
export function calculateShipping(subtotal) {
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
}

/**
 * Calculate order total.
 * @param {number} subtotal
 * @returns {{ shippingPrice: number, total: number }}
 */
export function calculateTotal(subtotal) {
  const shippingPrice = calculateShipping(subtotal);
  return { shippingPrice, total: subtotal + shippingPrice };
}
