// ── lib/pixel.js ─────────────────────────────────────────────────────────────
// Central Meta Pixel helper — import this anywhere instead of calling
// window.fbq directly. Guards against fbq not yet loaded.
//
// PIXEL ID: 1662745681820879
// ─────────────────────────────────────────────────────────────────────────────

function fbq(...args) {
  if (typeof window.fbq === 'function') {
    window.fbq(...args);
  }
}

// ── Standard Events ───────────────────────────────────────────────────────────

/** Fired on every route change (already in App.jsx Layout, also exported here) */
export function pixelPageView() {
  fbq('track', 'PageView');
}

/** User views a product detail page */
export function pixelViewContent({ name, id, category, price }) {
  fbq('track', 'ViewContent', {
    content_name:     name,
    content_ids:      [String(id)],
    content_type:     'product',
    content_category: category || '',
    value:            price,
    currency:         'PKR',
  });
}

/** User adds any item to cart */
export function pixelAddToCart({ name, id, category, price }) {
  fbq('track', 'AddToCart', {
    content_name:     name,
    content_ids:      [String(id)],
    content_type:     'product',
    content_category: category || '',
    value:            price,
    currency:         'PKR',
  });
}

/** User clicks "Checkout" button in cart drawer */
export function pixelInitiateCheckout({ totalPrice, totalItems, items }) {
  fbq('track', 'InitiateCheckout', {
    value:        totalPrice,
    currency:     'PKR',
    num_items:    totalItems,
    content_ids:  items.map(i => String(i.id || i._id || '')),
    content_type: 'product',
    contents:     items.map(i => ({
      id:         String(i.id || i._id || ''),
      quantity:   i.qty,
      item_price: i.price,
    })),
  });
}

/** User completes order — most valuable event for Meta ROAS */
export function pixelPurchase({ total, items }) {
  fbq('track', 'Purchase', {
    value:        total,
    currency:     'PKR',
    content_type: 'product',
    contents:     items.map(i => ({
      id:       String(i.id || i._id || ''),
      quantity: i.qty,
    })),
    num_items: items.reduce((s, i) => s + i.qty, 0),
  });
}

// ── Custom Events (appear in Meta Events Manager → Custom Conversions) ────────

/** User clicks WhatsApp button */
export function pixelWhatsAppClick() {
  fbq('track', 'Contact');
  fbq('trackCustom', 'WhatsAppClick', { channel: 'whatsapp' });
}

/** User uses the search bar */
export function pixelSearch(query) {
  fbq('track', 'Search', { search_string: query });
}

/** User clicks a nav link (T-Shirts / Polo Shirts) */
export function pixelNavClick(category) {
  fbq('trackCustom', 'CategoryView', { category });
}

/** User clicks hero CTA button */
export function pixelHeroCTA(destination) {
  fbq('trackCustom', 'HeroCTAClick', { destination });
}

/** User opens cart drawer */
export function pixelCartOpen() {
  fbq('trackCustom', 'CartOpen');
}

/** User selects a size on product detail */
export function pixelSizeSelect({ productName, size }) {
  fbq('trackCustom', 'SizeSelect', { product: productName, size });
}

/** User selects a color on product detail */
export function pixelColorSelect({ productName, color }) {
  fbq('trackCustom', 'ColorSelect', { product: productName, color });
}
