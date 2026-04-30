// frontend/src/tests/cart.test.jsx
// Run: cd frontend && npm test
// Requires: vitest, @testing-library/react, @testing-library/user-event, jsdom
// ─────────────────────────────────────────────────────────────────────────────
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { CartProvider, useCart } from '../context/CartContext.jsx';

// ─── Mock localStorage ────────────────────────────────────────────────────────
const localStorageMock = (() => {
  let store = {};
  return {
    getItem:   (k)    => store[k] ?? null,
    setItem:   (k, v) => { store[k] = String(v); },
    removeItem:(k)    => { delete store[k]; },
    clear:     ()     => { store = {}; },
  };
})();

Object.defineProperty(window, 'localStorage', { value: localStorageMock });

// ─── Helper to render the hook inside CartProvider ───────────────────────────
function renderCart() {
  return renderHook(() => useCart(), { wrapper: CartProvider });
}

const sampleProduct = { id: 'prod-1', name: 'Kashmir Tee', price: 2500, size: 'M', color: 'Navy' };
const sampleProduct2 = { id: 'prod-1', name: 'Kashmir Tee', price: 2500, size: 'L', color: 'Navy' };

beforeEach(() => localStorageMock.clear());

// ─── Add Item Tests ───────────────────────────────────────────────────────────
describe('addItem', () => {
  it('CART-01: adds new item with qty 1', () => {
    const { result } = renderCart();
    act(() => result.current.addItem(sampleProduct));
    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].qty).toBe(1);
  });

  it('CART-02: increments qty for same id+size+color', () => {
    const { result } = renderCart();
    act(() => result.current.addItem(sampleProduct));
    act(() => result.current.addItem(sampleProduct));
    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].qty).toBe(2);
  });

  it('CART-03: creates separate item for same product different size', () => {
    const { result } = renderCart();
    act(() => result.current.addItem(sampleProduct));  // M
    act(() => result.current.addItem(sampleProduct2)); // L
    expect(result.current.items).toHaveLength(2);
  });

  it('CART-04: opens cart drawer after add', () => {
    const { result } = renderCart();
    expect(result.current.isOpen).toBe(false);
    act(() => result.current.addItem(sampleProduct));
    expect(result.current.isOpen).toBe(true);
  });
});

// ─── Remove Item Tests ────────────────────────────────────────────────────────
describe('removeItem', () => {
  it('CART-05: removes item by key', () => {
    const { result } = renderCart();
    act(() => result.current.addItem(sampleProduct));
    const key = result.current.items[0].key;
    act(() => result.current.removeItem(key));
    expect(result.current.items).toHaveLength(0);
  });

  it('CART-06: non-existent key is a no-op', () => {
    const { result } = renderCart();
    act(() => result.current.addItem(sampleProduct));
    act(() => result.current.removeItem('nonexistent-key'));
    expect(result.current.items).toHaveLength(1);
  });
});

// ─── Update Quantity Tests ────────────────────────────────────────────────────
describe('updateQty', () => {
  let result;
  let key;

  beforeEach(() => {
    ({ result } = renderCart());
    act(() => result.current.addItem(sampleProduct));
    key = result.current.items[0].key;
  });

  it('CART-07: updates quantity to valid integer', () => {
    act(() => result.current.updateQty(key, 5));
    expect(result.current.items[0].qty).toBe(5);
  });

  it('CART-08: qty = 0 removes item', () => {
    act(() => result.current.updateQty(key, 0));
    expect(result.current.items).toHaveLength(0);
  });

  it('CART-09: negative qty removes item', () => {
    act(() => result.current.updateQty(key, -1));
    expect(result.current.items).toHaveLength(0);
  });

  it('CART-10 (BUG FIXED): fractional qty 0.5 is rejected — qty unchanged', () => {
    const before = result.current.items[0].qty;
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    act(() => result.current.updateQty(key, 0.5));
    expect(result.current.items[0].qty).toBe(before); // unchanged
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('non-integer qty')
    );
    warnSpy.mockRestore();
  });

  it('CART-11: fractional qty 1.9 is rejected', () => {
    const before = result.current.items[0].qty;
    act(() => result.current.updateQty(key, 1.9));
    expect(result.current.items[0].qty).toBe(before);
  });

  it('CART-12: NaN qty is rejected', () => {
    const before = result.current.items[0].qty;
    act(() => result.current.updateQty(key, NaN));
    expect(result.current.items[0].qty).toBe(before);
  });
});

// ─── Clear Cart Tests ─────────────────────────────────────────────────────────
describe('clearCart', () => {
  it('CART-13: clears all items', () => {
    const { result } = renderCart();
    act(() => result.current.addItem(sampleProduct));
    act(() => result.current.addItem(sampleProduct2));
    act(() => result.current.clearCart());
    expect(result.current.items).toHaveLength(0);
  });

  it('CART-14: totalItems is 0 after clear', () => {
    const { result } = renderCart();
    act(() => result.current.addItem(sampleProduct));
    act(() => result.current.clearCart());
    expect(result.current.totalItems).toBe(0);
  });
});

// ─── Computed Values ──────────────────────────────────────────────────────────
describe('totalPrice & totalItems', () => {
  it('CART-15: totalPrice sums correctly', () => {
    const { result } = renderCart();
    act(() => result.current.addItem(sampleProduct));  // 2500 × 1
    act(() => result.current.addItem(sampleProduct));  // 2500 × 2
    expect(result.current.totalPrice).toBe(5000);
  });

  it('CART-16: totalItems sums qty across all items', () => {
    const { result } = renderCart();
    act(() => result.current.addItem(sampleProduct));
    act(() => result.current.addItem(sampleProduct));  // qty = 2
    act(() => result.current.addItem(sampleProduct2)); // qty = 1
    expect(result.current.totalItems).toBe(3);
  });

  it('CART-17: totalPrice is a whole number (no floating-point drift)', () => {
    const { result } = renderCart();
    // Add product with price that could cause float issues
    const floatProduct = { ...sampleProduct, price: 1999.99 };
    act(() => result.current.addItem(floatProduct));
    act(() => result.current.addItem(floatProduct));
    // Math.round in CartContext should prevent drift
    expect(Number.isInteger(result.current.totalPrice)).toBe(true);
  });
});

// ─── localStorage Persistence ─────────────────────────────────────────────────
describe('localStorage persistence', () => {
  it('CART-18: persists to localStorage on change', () => {
    const { result } = renderCart();
    act(() => result.current.addItem(sampleProduct));
    const stored = JSON.parse(localStorage.getItem('pashm_cart_v2'));
    expect(stored).toHaveLength(1);
    expect(stored[0].name).toBe('Kashmir Tee');
  });

  it('CART-19: corrupt localStorage gracefully returns empty cart', () => {
    localStorage.setItem('pashm_cart_v2', 'THIS IS NOT JSON{{{');
    const { result } = renderCart();
    expect(result.current.items).toHaveLength(0);
  });

  it('CART-20: non-array localStorage gracefully returns empty cart', () => {
    localStorage.setItem('pashm_cart_v2', JSON.stringify({ foo: 'bar' }));
    const { result } = renderCart();
    expect(result.current.items).toHaveLength(0);
  });

  it('CART-21: items with fractional qty in storage are filtered out', () => {
    localStorage.setItem('pashm_cart_v2', JSON.stringify([
      { key: 'a', price: 100, qty: 0.5, name: 'Bad Item' }, // invalid
      { key: 'b', price: 100, qty: 1,   name: 'Good Item' }, // valid
    ]));
    const { result } = renderCart();
    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].name).toBe('Good Item');
  });
});

// ─── Shipping Logic Tests ─────────────────────────────────────────────────────
describe('Shipping calculation (lib/shipping.js)', async () => {
  const { calculateShipping, calculateTotal, FREE_SHIPPING_THRESHOLD } =
    await import('../lib/shipping.js');

  it('SHIP-01: free shipping above threshold', () => {
    expect(calculateShipping(8000)).toBe(0);
    expect(calculateShipping(10000)).toBe(0);
    expect(calculateShipping(15000)).toBe(0);
  });

  it('SHIP-02: paid shipping below threshold', () => {
    expect(calculateShipping(7999)).toBe(350);
    expect(calculateShipping(0)).toBe(350);
  });

  it('SHIP-03: exactly at threshold is free', () => {
    expect(calculateShipping(FREE_SHIPPING_THRESHOLD)).toBe(0);
  });

  it('SHIP-04: calculateTotal returns correct total', () => {
    const { total, shippingPrice } = calculateTotal(5000);
    expect(shippingPrice).toBe(350);
    expect(total).toBe(5350);
  });

  it('SHIP-05: calculateTotal with free shipping', () => {
    const { total, shippingPrice } = calculateTotal(10000);
    expect(shippingPrice).toBe(0);
    expect(total).toBe(10000);
  });
});
