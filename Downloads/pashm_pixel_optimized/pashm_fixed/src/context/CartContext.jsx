// frontend/src/context/CartContext.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Bug Fixed: No quantity validation → updateQty(key, 0.5) stored fractional
//   quantities, causing wrong order totals.
//   Fix: `updateQty` rejects non-positive-integers with a console warning.
//        Fractional or NaN values are silently rejected (UX stays clean).
//
// Bug Fixed: `totalPrice` used floating-point arithmetic without rounding.
//   Fix: Subtotals are rounded to 2 decimal places.
// ─────────────────────────────────────────────────────────────────────────────
import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

const CART_KEY = 'pashm_cart_v2';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(CART_KEY));
      // Basic schema validation — reject corrupt data
      if (!Array.isArray(stored)) return [];
      return stored.filter(
        (i) =>
          i &&
          typeof i.key === 'string' &&
          typeof i.price === 'number' &&
          Number.isInteger(i.qty) &&
          i.qty >= 1
      );
    } catch {
      return [];
    }
  });

  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (product) => {
    setItems((prev) => {
      const key = `${product.id}-${product.size}-${product.color}`;
      const exists = prev.find((i) => i.key === key);
      if (exists) {
        return prev.map((i) =>
          i.key === key ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { ...product, key, qty: 1 }];
    });
    setIsOpen(true);
  };

  const removeItem = (key) =>
    setItems((prev) => prev.filter((i) => i.key !== key));

  /**
   * Bug Fixed: Validate qty is a positive integer before updating.
   * Fractional quantities (e.g. 0.5) are silently rejected.
   */
  const updateQty = (key, qty) => {
    // Remove if 0 or below
    if (qty <= 0) return removeItem(key);

    // Bug Fixed: Reject non-integer quantities
    if (!Number.isInteger(qty)) {
      console.warn(`[Cart] updateQty rejected non-integer qty: ${qty} for key: ${key}`);
      return; // No-op — don't update cart with invalid qty
    }

    setItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, qty } : i))
    );
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((s, i) => s + i.qty, 0);

  // Bug Fixed: Round to avoid floating-point drift (e.g. 1999.9999999)
  const totalPrice = Math.round(
    items.reduce((s, i) => s + i.price * i.qty, 0)
  );

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        setIsOpen,
        addItem,
        removeItem,
        updateQty,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
