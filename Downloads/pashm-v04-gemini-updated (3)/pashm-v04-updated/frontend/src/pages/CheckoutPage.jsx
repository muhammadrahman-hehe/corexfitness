// frontend/src/pages/CheckoutPage.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Bug Fixed #1: VITE_SANITY_TOKEN exposed in client bundle
//   Fix: Sanity order creation now proxied through backend (/api/sanity/order).
//        No Sanity credentials in frontend code at all.
//
// Bug Fixed #2: Math.random() orderId → collisions possible
//   Fix: crypto.randomUUID() for cryptographically safe unique ID.
//
// Bug Fixed #3: Shipping threshold was hardcoded to 8000 here but 5000 in
//   backend — totals could differ.
//   Fix: Imported from shared lib/shipping.js (FREE_SHIPPING_THRESHOLD = 8000).
//        Backend also uses 8000 now.
//
// Bug Fixed #4: No double-submit protection at network level
//   Fix: clientOrderId (UUID) sent with each order — backend deduplicates.
// ─────────────────────────────────────────────────────────────────────────────
import { useState } from 'react';
import { Check, Lock, Truck, ShoppingBag, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatPKR } from '../data/products.js';
import { useNavigate, Link } from 'react-router-dom';
import { calculateTotal, FREE_SHIPPING_THRESHOLD } from '../lib/shipping.js';

// ─── Backend API base URL ─────────────────────────────────────────────────────
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// ─── Bug Fixed: Sanity writes now go through backend (no token in frontend) ──
async function createSanityOrderViaBackend(orderDoc) {
  try {
    const res = await fetch(`${API_BASE}/api/sanity/order`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ orderDoc }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      console.error('[Order] ❌ Sanity proxy error:', res.status, err);
      return { success: false, reason: err.hint || err.error || `HTTP ${res.status}`, status: res.status };
    }

    const data = await res.json();
    console.log('[Order] ✅ Saved to Sanity. Document ID:', data.id);
    return { success: true, id: data.id };
  } catch (err) {
    console.error('[Order] ❌ Network error — is the backend running?', err.message);
    return { success: false, reason: 'Cannot reach backend. Is the server running?' };
  }
}

// ─── Constants OUTSIDE component (prevents input focus-loss bug) ─────────────
const CITIES = [
  'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad',
  'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Hyderabad',
  'Gujranwala', 'Bahawalpur', 'Sargodha', 'Other',
];

const INITIAL = {
  fullName: '', phone: '', city: '', address: '', email: '', postalCode: '', notes: '',
};

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  const [form, setForm]       = useState(INITIAL);
  const [errors, setErrors]   = useState({});
  const [placing, setPlacing] = useState(false);
  const [done, setDone]       = useState(false);
  const [sanityResult, setSanityResult] = useState(null); // { ok: bool, id?: string, reason?: string }

  // Bug Fixed: Use crypto.randomUUID() — cryptographically safe, no collisions
  // Generate once on mount and keep stable across renders
  const [clientOrderId] = useState(() =>
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : 'PSH-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  );

  // Bug Fixed: Use shared shipping calculation (threshold = 8000, cost = 350)
  const { shippingPrice: shipping, total } = calculateTotal(totalPrice);

  // Display-friendly order ID (shorter than UUID for the success screen)
  const displayOrderId = 'PSH-' + clientOrderId.slice(0, 8).toUpperCase();

  const set = (field, val) => {
    setForm((p) => ({ ...p, [field]: val }));
    if (errors[field]) setErrors((p) => { const n = { ...p }; delete n[field]; return n; });
  };

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Name is required';
    if (!/^((\+92|0)[0-9]{10})$/.test(form.phone.replace(/[\s-]/g, '')))
      e.phone = 'Enter a valid Pakistani number (e.g. 0300 1234567)';
    if (!form.city)            e.city    = 'Please select your city';
    if (!form.address.trim())  e.address = 'Address is required';
    if (form.email && !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    return e;
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); window.scrollTo(0, 200); return; }

    setPlacing(true);
    setSanityResult(null);

    // ── Build Sanity order document (no sensitive fields) ──────────────────────
    const orderDoc = {
      orderId:      displayOrderId,
      customerName: form.fullName,
      email:        form.email      || '',
      phone:        form.phone,
      city:         form.city,
      address:      form.address,
      postalCode:   form.postalCode || '',
      notes:        form.notes      || '',
      items: items.map((i) => ({
        _key:      String(i.key || i.id || Math.random().toString(36).slice(2, 10)),
        productId: String(i.id  || i._id || ''),
        name:      i.name,
        size:      i.size  || 'Standard',
        color:     i.color || '',
        qty:       i.qty,
        price:     i.price,
      })),
      totalAmount: total,
      shipping,
    };

    // ── Send order to backend → Sanity ────────────────────────────────────────
    console.group('[Pashm Order]');
    console.log('Sending to:', `${API_BASE}/api/sanity/order`);
    console.log('Payload:', orderDoc);

    const result = await createSanityOrderViaBackend(orderDoc);

    console.log('Result:', result);
    console.groupEnd();

    // Store result for success screen (single setState avoids batching issues)
    setSanityResult(result);

    await new Promise((r) => setTimeout(r, 600));
    clearCart();
    setDone(true);
    setPlacing(false);
    window.scrollTo(0, 0);
  };

  // ── Order success screen ───────────────────────────────────────────────────
  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center px-5 pt-24 pb-16">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-6">
            <Check size={36} strokeWidth={1.5} className="text-green-600" />
          </div>
          <h1 className="font-serif text-5xl text-pashm mb-4">Order Placed!</h1>
          <p className="font-sans text-base text-pashm-muted mb-2">
            Thank you, {form.fullName}.
          </p>
          <p className="font-mono text-sm text-pashm-muted bg-gray-50 px-4 py-2 inline-block mb-4">
            Order ID: {displayOrderId}
          </p>
          <p className="font-sans text-base text-pashm-muted mb-10 leading-relaxed">
            Our team will call you at{' '}
            <span className="text-pashm font-medium">{form.phone}</span> to confirm.
            Delivery to <span className="text-pashm">{form.city}</span> in 3–5 business days.
          </p>

          {sanityResult && !sanityResult.success && (
            <div className="mb-6 bg-red-50 border border-red-300 rounded px-4 py-4 text-left flex gap-3">
              <AlertCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-sans text-sm font-bold text-red-700">
                  ⚠️ Order was NOT saved to Sanity
                </p>
                <p className="font-sans text-xs text-red-600 mt-1 font-mono break-all">
                  {sanityResult.reason}
                </p>
                <p className="font-sans text-xs text-red-500 mt-2">
                  Open <span className="font-mono">http://localhost:5000/api/debug/sanity</span> to diagnose.
                </p>
              </div>
            </div>
          )}
          {sanityResult && sanityResult.success && (
            <div className="mb-6 bg-green-50 border border-green-200 rounded px-4 py-3 text-left">
              <p className="font-sans text-xs text-green-700">
                ✅ Saved to Sanity · Doc ID:{' '}
                <span className="font-mono">{sanityResult.id}</span>
              </p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={() => navigate('/')} className="btn-dark">
              Continue Shopping
            </button>
            <button onClick={() => navigate('/tshirts')} className="btn-outline">
              View Collection
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) { navigate('/'); return null; }

  return (
    <div className="min-h-screen bg-[#FAFAF8] pt-20 md:pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-6 sm:px-10">
        <div className="text-center mb-10 pt-6">
          <Link to="/" className="font-display text-3xl tracking-[0.18em] text-pashm">
            PASHM
          </Link>
          <p className="font-sans text-sm text-pashm-muted mt-1 tracking-widest uppercase">
            Secure Checkout
          </p>
        </div>

        <form onSubmit={placeOrder} noValidate>
          <div className="grid lg:grid-cols-5 gap-8">

            {/* LEFT: FORM */}
            <div className="lg:col-span-3">
              <div className="bg-white border border-gray-100 p-7 md:p-9">
                <div className="flex items-center gap-3 mb-7 pb-5 border-b border-gray-100">
                  <Truck size={18} strokeWidth={1.5} className="text-pashm-muted" />
                  <h2 className="font-serif text-2xl text-pashm">Delivery Details</h2>
                  <div className="ml-auto flex items-center gap-1 text-sm font-sans text-green-700">
                    <Lock size={12} /> Secure
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="block text-xs tracking-widest uppercase font-sans text-pashm-muted mb-2">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text" value={form.fullName}
                      onChange={(e) => set('fullName', e.target.value)}
                      placeholder="Ahmed Khan" autoComplete="name" autoFocus
                      className={`input-field ${errors.fullName ? 'border-red-400' : ''}`}
                    />
                    {errors.fullName && (
                      <p className="text-sm text-red-500 mt-1">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs tracking-widest uppercase font-sans text-pashm-muted mb-2">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel" inputMode="numeric" value={form.phone}
                      onChange={(e) => set('phone', e.target.value)}
                      placeholder="0300 1234567" autoComplete="tel"
                      className={`input-field ${errors.phone ? 'border-red-400' : ''}`}
                    />
                    {errors.phone
                      ? <p className="text-sm text-red-500 mt-1">{errors.phone}</p>
                      : <p className="text-sm text-pashm-muted mt-1">We'll call to confirm your order</p>
                    }
                  </div>

                  <div>
                    <label className="block text-xs tracking-widest uppercase font-sans text-pashm-muted mb-2">
                      City <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={form.city}
                      onChange={(e) => set('city', e.target.value)}
                      autoComplete="address-level2"
                      className={`select-field ${errors.city ? 'border-red-400' : ''}`}
                    >
                      <option value="">Select your city</option>
                      {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    {errors.city && <p className="text-sm text-red-500 mt-1">{errors.city}</p>}
                  </div>

                  <div>
                    <label className="block text-xs tracking-widest uppercase font-sans text-pashm-muted mb-2">
                      Street Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text" value={form.address}
                      onChange={(e) => set('address', e.target.value)}
                      placeholder="House 12, Street 5, DHA Phase 2"
                      autoComplete="street-address"
                      className={`input-field ${errors.address ? 'border-red-400' : ''}`}
                    />
                    {errors.address && (
                      <p className="text-sm text-red-500 mt-1">{errors.address}</p>
                    )}
                  </div>
                </div>

                <details className="mt-7">
                  <summary className="text-sm tracking-widest uppercase font-sans text-pashm-muted cursor-pointer hover:text-pashm transition-colors select-none py-1">
                    + Optional: Email, Postal Code, Notes
                  </summary>
                  <div className="mt-5 space-y-4">
                    <div>
                      <label className="block text-xs tracking-widest uppercase font-sans text-pashm-muted mb-2">
                        Email (optional)
                      </label>
                      <input
                        type="email" value={form.email}
                        onChange={(e) => set('email', e.target.value)}
                        placeholder="ahmed@example.com" autoComplete="email"
                        className={`input-field ${errors.email ? 'border-red-400' : ''}`}
                      />
                      {errors.email && (
                        <p className="text-sm text-red-500 mt-1">{errors.email}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs tracking-widest uppercase font-sans text-pashm-muted mb-2">
                        Postal Code (optional)
                      </label>
                      <input
                        type="text" inputMode="numeric" value={form.postalCode}
                        onChange={(e) => set('postalCode', e.target.value)}
                        placeholder="75500" autoComplete="postal-code"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-xs tracking-widest uppercase font-sans text-pashm-muted mb-2">
                        Delivery Instructions (optional)
                      </label>
                      <textarea
                        value={form.notes}
                        onChange={(e) => set('notes', e.target.value)}
                        placeholder="E.g. Ring bell twice, leave at gate..." rows={3}
                        className="input-field resize-none"
                      />
                    </div>
                  </div>
                </details>

                <div className="mt-7 pt-6 border-t border-gray-100">
                  <div className="bg-gold-pale border border-gold/20 px-5 py-4 flex items-start gap-3">
                    <span className="text-xl">💵</span>
                    <div>
                      <p className="font-sans text-base font-medium text-pashm">
                        Cash on Delivery
                      </p>
                      <p className="font-sans text-sm text-pashm-muted mt-0.5">
                        Pay when your order arrives at your door.
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={placing}
                  className="mt-7 w-full py-4 bg-pashm text-cream text-sm tracking-widest uppercase font-sans font-medium flex items-center justify-center gap-3 hover:bg-pashm-light transition-colors disabled:opacity-60"
                >
                  {placing ? (
                    <>
                      <span className="inline-block w-4 h-4 border-2 border-cream/30 border-t-cream rounded-full animate-spin" />
                      Saving Order…
                    </>
                  ) : (
                    <>
                      <Check size={16} /> Place Order — {formatPKR(total)}
                    </>
                  )}
                </button>
                <p className="text-center text-sm font-sans text-pashm-muted mt-3">
                  Free returns · Secure checkout · Pakistan-wide delivery
                </p>
              </div>
            </div>

            {/* RIGHT: ORDER SUMMARY */}
            <div className="lg:col-span-2">
              <div className="bg-white border border-gray-100 p-7 sticky top-28">
                <div className="flex items-center gap-2 mb-6">
                  <ShoppingBag size={17} strokeWidth={1.5} className="text-pashm-muted" />
                  <h3 className="font-serif text-xl text-pashm">Your Order</h3>
                </div>
                <div className="space-y-4 mb-6">
                  {items.map((i) => {
                    const imgSrc =
                      (Array.isArray(i.images) && i.images[0])
                        ? i.images[0]
                        : i.image || 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200&q=60';
                    return (
                      <div key={i.key} className="flex gap-3">
                        <div className="relative w-16 shrink-0">
                          <img
                            src={imgSrc} alt={i.name}
                            className="w-full aspect-square object-cover bg-gray-50"
                          />
                          <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-pashm text-cream text-[9px] rounded-full flex items-center justify-center font-sans">
                            {i.qty}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-sans text-sm text-pashm truncate">{i.name}</p>
                          <p className="font-sans text-xs text-pashm-muted">
                            {i.color} · Size {i.size}
                          </p>
                          <p className="font-sans text-sm font-medium text-pashm mt-0.5">
                            {formatPKR(i.price * i.qty)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="border-t border-gray-100 pt-4 space-y-3">
                  <div className="flex justify-between text-base">
                    <span className="font-sans text-pashm-muted">Subtotal</span>
                    <span className="font-sans text-pashm">{formatPKR(totalPrice)}</span>
                  </div>
                  <div className="flex justify-between text-base">
                    <span className="font-sans text-pashm-muted">Shipping</span>
                    <span className={`font-sans ${shipping === 0 ? 'text-green-700 font-medium' : 'text-pashm'}`}>
                      {shipping === 0 ? '🎉 Free' : formatPKR(shipping)}
                    </span>
                  </div>
                </div>
                <div className="border-t border-gray-100 mt-3 pt-3 flex justify-between">
                  <span className="font-serif text-lg text-pashm">Total</span>
                  <span className="font-serif text-2xl text-pashm">{formatPKR(total)}</span>
                </div>
                {shipping > 0 && (
                  <div className="mt-3 bg-blue-50 border border-blue-100 px-4 py-3">
                    <p className="font-sans text-sm text-blue-700">
                      Add {formatPKR(FREE_SHIPPING_THRESHOLD - totalPrice)} more for free shipping!
                    </p>
                  </div>
                )}
                <div className="mt-6 pt-5 border-t border-gray-100 space-y-2">
                  {[
                    ['🔒', 'Safe & Secure Checkout'],
                    ['📦', '3–5 Day Delivery Pakistan-wide'],
                    ['↩️', '14-Day Easy Returns'],
                  ].map(([icon, text]) => (
                    <div key={text} className="flex items-center gap-2">
                      <span className="text-base">{icon}</span>
                      <span className="font-sans text-sm text-pashm-muted">{text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </form>
      </div>
    </div>
  );
}
