// CartDrawer.jsx — with Meta Pixel InitiateCheckout tracking
import { X, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatPKR } from '../data/products.js';
import { useNavigate } from 'react-router-dom';

export default function CartDrawer() {
  const { items, isOpen, setIsOpen, removeItem, updateQty, totalItems, totalPrice } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
    // ── Meta Pixel: InitiateCheckout ────────────────────────────────────────
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'InitiateCheckout', {
        value:        totalPrice,
        currency:     'PKR',
        num_items:    totalItems,
        content_ids:  items.map(i => String(i.id || i._id || '')),
        content_type: 'product',
        contents:     items.map(i => ({
          id:       String(i.id || i._id || ''),
          quantity: i.qty,
          item_price: i.price,
        })),
      });
    }
    setIsOpen(false);
    navigate('/checkout');
  };

  return (
    <>
      {/* Overlay */}
      <div
        className={`cart-drawer-overlay ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
      />

      {/* Drawer */}
      <div className={`cart-drawer ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ShoppingBag size={18} strokeWidth={1.5} className="text-pashm" />
            <h2 className="font-serif text-xl text-pashm">Your Bag</h2>
            {totalItems > 0 && (
              <span className="text-xs font-sans text-pashm-muted">({totalItems} {totalItems === 1 ? 'item' : 'items'})</span>
            )}
          </div>
          <button onClick={() => setIsOpen(false)} className="p-1.5 hover:bg-gray-50 rounded transition-colors">
            <X size={20} strokeWidth={1.5} className="text-pashm" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 px-6 text-center">
            <ShoppingBag size={40} strokeWidth={1} className="text-gray-200 mb-4" />
            <p className="font-serif text-xl text-pashm mb-2">Your bag is empty</p>
            <p className="font-sans text-sm text-pashm-muted mb-6">Add some shirts to get started.</p>
            <button onClick={() => setIsOpen(false)} className="btn-dark text-xs">
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
              {items.map((item) => {
                const imgSrc =
                  (Array.isArray(item.images) && item.images[0])
                    ? item.images[0]
                    : item.image || 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200&q=60';
                return (
                  <div key={item.key} className="flex gap-4">
                    <div className="w-20 shrink-0 bg-[#F2EEE8] aspect-[3/4] overflow-hidden">
                      <img src={imgSrc} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-2 mb-1">
                        <p className="font-sans text-sm font-medium text-pashm truncate">{item.name}</p>
                        <button
                          onClick={() => removeItem(item.key)}
                          className="text-gray-300 hover:text-gray-500 transition-colors shrink-0 mt-0.5"
                          aria-label="Remove item"
                        >
                          <X size={14} />
                        </button>
                      </div>
                      <p className="font-sans text-xs text-pashm-muted mb-3">
                        {item.color && <span>{item.color} · </span>}Size {item.size}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center border border-gray-200">
                          <button
                            onClick={() => updateQty(item.key, item.qty - 1)}
                            className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="w-8 text-center font-sans text-sm text-pashm">{item.qty}</span>
                          <button
                            onClick={() => updateQty(item.key, item.qty + 1)}
                            className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <span className="font-sans text-sm font-medium text-pashm">
                          {formatPKR(item.price * item.qty)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="border-t border-gray-100 px-6 py-5">
              <div className="flex justify-between mb-1">
                <span className="font-sans text-sm text-pashm-muted">Subtotal</span>
                <span className="font-sans text-sm font-medium text-pashm">{formatPKR(totalPrice)}</span>
              </div>
              <p className="text-xs text-pashm-muted font-sans mb-4">Taxes and shipping calculated at checkout</p>
              <button
                onClick={handleCheckout}
                className="w-full bg-pashm text-cream py-4 text-xs tracking-luxury uppercase font-sans font-medium hover:bg-pashm-light transition-colors flex items-center justify-center gap-2"
              >
                Checkout <ArrowRight size={14} />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="w-full text-center text-xs font-sans text-pashm-muted hover:text-pashm tracking-widest uppercase transition-colors mt-3"
              >
                Continue Shopping
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
