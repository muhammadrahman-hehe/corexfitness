import { X, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatPKR } from '../data/products.js';
import { useNavigate } from 'react-router-dom';

export default function CartDrawer() {
  const { items, isOpen, setIsOpen, removeItem, updateQty, totalItems, totalPrice } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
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
          <div className="flex items-center gap-3">
            <ShoppingBag size={18} strokeWidth={1.5} className="text-pashm" />
            <span className="font-serif text-lg text-pashm">Your Bag</span>
            {totalItems > 0 && (
              <span className="text-xs font-sans text-pashm-muted">({totalItems} items)</span>
            )}
          </div>
          <button onClick={() => setIsOpen(false)} className="p-1.5 hover:bg-gray-50 rounded transition-colors">
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        {/* Items */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            <ShoppingBag size={40} strokeWidth={1} className="text-gray-200 mb-4" />
            <p className="font-serif text-xl text-pashm mb-2">Your bag is empty</p>
            <p className="text-sm font-sans text-pashm-muted mb-6">Discover pieces crafted to last.</p>
            <button onClick={() => setIsOpen(false)} className="btn-dark text-xs">
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto cart-items-scroll px-6 py-4 space-y-6">
              {items.map((item) => (
                <div key={item.key} className="flex gap-4">
                  {/* Image */}
                  <div className="w-20 h-24 bg-gray-50 flex-shrink-0 overflow-hidden">
                    <img src={(Array.isArray(item.images) && item.images[0]) ? item.images[0] : (item.image || 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200&q=60')} alt={item.name} className="w-full h-full object-cover" />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-serif text-sm text-pashm leading-snug pr-2">{item.name}</h4>
                      <button onClick={() => removeItem(item.key)} className="text-gray-300 hover:text-gray-500 transition-colors shrink-0 mt-0.5">
                        <X size={14} />
                      </button>
                    </div>

                    <p className="text-xs font-sans text-pashm-muted mb-1">{item.color} · {item.size}</p>
                    <p className="text-xs font-sans text-pashm-muted mb-3">{item.fabric}</p>

                    <div className="flex items-center justify-between">
                      {/* Qty control */}
                      <div className="flex items-center border border-gray-200">
                        <button
                          onClick={() => updateQty(item.key, item.qty - 1)}
                          className="w-7 h-7 flex items-center justify-center hover:bg-gray-50 transition-colors"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="w-7 text-center text-xs font-sans">{item.qty}</span>
                        <button
                          onClick={() => updateQty(item.key, item.qty + 1)}
                          className="w-7 h-7 flex items-center justify-center hover:bg-gray-50 transition-colors"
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
              ))}
            </div>

            {/* Footer */}
            <div className="border-t border-gray-100 px-6 py-5 space-y-4 bg-white">
              {/* Free shipping notice */}
              {totalPrice < 8000 && (
                <div className="bg-cream p-3 text-center">
                  <p className="text-xs font-sans text-pashm-muted">
                    Add <span className="text-pashm font-medium">{formatPKR(8000 - totalPrice)}</span> more for free delivery
                  </p>
                  <div className="mt-2 h-0.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-pashm transition-all duration-500"
                      style={{ width: `${Math.min((totalPrice / 8000) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center">
                <span className="font-sans text-sm text-pashm-muted">Subtotal</span>
                <span className="font-serif text-lg text-pashm">{formatPKR(totalPrice)}</span>
              </div>
              <p className="text-xs text-pashm-muted font-sans">Taxes and shipping calculated at checkout</p>

              <button onClick={handleCheckout} className="w-full bg-pashm text-cream py-4 text-xs tracking-luxury uppercase font-sans font-medium hover:bg-pashm-light transition-colors flex items-center justify-center gap-2">
                Proceed to Checkout <ArrowRight size={14} />
              </button>

              <button onClick={() => setIsOpen(false)} className="w-full text-center text-xs font-sans text-pashm-muted hover:text-pashm tracking-widest uppercase transition-colors">
                Continue Shopping
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
