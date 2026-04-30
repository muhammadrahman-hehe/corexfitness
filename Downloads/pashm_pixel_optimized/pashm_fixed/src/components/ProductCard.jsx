// ProductCard.jsx — with Meta Pixel ViewContent + AddToCart tracking
import { useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { formatPKR } from '../data/products.js';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [imgIdx, setImgIdx]               = useState(0);
  const [selectedSize, setSelectedSize]   = useState('');
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] || 'Default');
  const [showQuick, setShowQuick]         = useState(false);
  const [added, setAdded]                 = useState(false);

  const productId     = product.id || product._id;
  const productImages = Array.isArray(product.images) && product.images.length > 0
    ? product.images
    : product.image
      ? [product.image]
      : ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80'];

  const productColors = product.colors || [];
  const productSizes  = product.sizes  || [];

  // ── Meta Pixel: ViewContent — fires when user hovers (sees) the card ───────
  const handleMouseEnter = () => {
    setImgIdx(productImages[1] ? 1 : 0);
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'ViewContent', {
        content_name:     product.name,
        content_ids:      [String(productId)],
        content_type:     'product',
        content_category: product.category || '',
        value:            product.price,
        currency:         'PKR',
      });
    }
  };

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!selectedSize && productSizes.length > 0) {
      setShowQuick(true);
      return;
    }
    addItem({ ...product, id: productId, size: selectedSize || 'Standard', color: selectedColor });

    // ── Meta Pixel: AddToCart ─────────────────────────────────────────────
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'AddToCart', {
        content_name:     product.name,
        content_ids:      [String(productId)],
        content_type:     'product',
        content_category: product.category || '',
        value:            product.price,
        currency:         'PKR',
      });
    }

    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
    setShowQuick(false);
  };

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  return (
    <div
      className="product-card group"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setImgIdx(0)}
    >
      <div className="relative overflow-hidden bg-[#F2EEE8] aspect-[3/4] mb-4">
        <Link to={`/product/${productId}`}>
          <img
            src={productImages[imgIdx]}
            alt={product.name}
            className="img-zoom w-full h-full object-cover object-top"
            loading="lazy"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.badge && (
            <span className={`text-[10px] tracking-widest uppercase font-sans font-medium px-2.5 py-1 ${
              product.badge === 'Sale'    ? 'bg-red-600 text-white' :
              product.badge === 'New'    ? 'bg-pashm text-cream' :
              product.badge === 'Premium'? 'bg-gold text-pashm' :
              'bg-white text-pashm'
            }`}>
              {product.badge}
            </span>
          )}
          {discount && (
            <span className="text-[10px] tracking-widest uppercase font-sans font-medium px-2.5 py-1 bg-red-50 text-red-600">
              -{discount}%
            </span>
          )}
        </div>

        {/* Quick add size selector overlay */}
        {product.inStock !== false && (
          <div className={`absolute bottom-0 left-0 right-0 bg-white transition-all duration-300 ${showQuick ? 'translate-y-0' : 'translate-y-full'}`}>
            <div className="p-3">
              <p className="text-[10px] tracking-widest uppercase font-sans text-pashm-muted mb-2">Select Size</p>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {productSizes.map(s => (
                  <button
                    key={s}
                    onClick={(e) => { e.preventDefault(); setSelectedSize(s); }}
                    className={`text-xs font-sans px-2.5 py-1 border transition-all ${
                      selectedSize === s ? 'bg-pashm text-cream border-pashm' : 'border-gray-200 text-pashm hover:border-pashm'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <button
                onClick={handleAdd}
                className="w-full bg-pashm text-cream py-2.5 text-xs tracking-widest uppercase font-sans font-medium hover:bg-pashm-light transition-colors"
              >
                {added ? '✓ Added' : 'Add to Bag'}
              </button>
            </div>
          </div>
        )}

        {/* Hover add-to-bag button */}
        {product.inStock !== false && !showQuick && (
          <button
            onClick={handleAdd}
            className="absolute bottom-3 left-3 right-3 bg-white/90 backdrop-blur-sm text-pashm py-2.5 text-xs tracking-widest uppercase font-sans font-medium opacity-0 group-hover:opacity-100 hover:bg-white transition-all flex items-center justify-center gap-2"
          >
            <ShoppingBag size={13} strokeWidth={1.5} />
            {added ? 'Added!' : 'Add to Bag'}
          </button>
        )}

        {/* Out of stock overlay */}
        {product.inStock === false && (
          <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
            <span className="text-xs tracking-widest uppercase font-sans text-pashm-muted">Out of Stock</span>
          </div>
        )}
      </div>

      <div>
        <Link to={`/product/${productId}`}>
          <h3 className="font-serif text-base text-pashm hover:text-pashm-light transition-colors mb-0.5 leading-snug">
            {product.name}
          </h3>
        </Link>
        <p className="text-xs font-sans text-pashm-muted mb-2">{product.fabric || 'Premium Cotton'}</p>
        <div className="flex items-baseline gap-2">
          <span className="font-sans text-sm font-medium text-pashm">{formatPKR(product.price)}</span>
          {product.originalPrice && (
            <span className="font-sans text-xs text-pashm-muted line-through">{formatPKR(product.originalPrice)}</span>
          )}
        </div>

        {/* Color dots */}
        {productColors.length > 0 && (
          <div className="flex gap-1.5 mt-2">
            {productColors.slice(0, 5).map(c => (
              <button
                key={c}
                title={c}
                onClick={() => setSelectedColor(c)}
                className={`w-3 h-3 rounded-full border transition-all ${selectedColor === c ? 'scale-125 border-pashm' : 'border-gray-300'}`}
                style={{ background: colorToHex(c) }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function colorToHex(name) {
  const map = {
    'White': '#FFFFFF', 'Ecru': '#F5F0E8', 'Ivory': '#FFFFF0', 'Cream': '#FFF8E7', 'Off-White': '#FAF9F6',
    'Slate': '#708090', 'Slate Blue': '#6A8EBF', 'Navy': '#001F5B', 'Royal Blue': '#2832C2', 'Light Blue': '#ADD8E6',
    'Charcoal': '#36454F', 'Washed Black': '#2C2C2C', 'Black': '#1A1A1A',
    'Washed Grey': '#9B9B9B', 'Vintage White': '#F4EBD9', 'Sand': '#C2B280', 'Taupe': '#B2A99A',
    'Forest': '#228B22', 'Bottle Green': '#006A4E', 'Forest Green': '#228B22', 'Sage': '#9CAF88',
    'Camel': '#C19A6B', 'Burgundy': '#800020', 'Dusty Rose': '#DCAE96',
    'Navy/White': '#001F5B', 'Charcoal/Cream': '#36454F',
  };
  return map[name] || '#D5CFC7';
}
