import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, Check, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { TSHIRTS, POLOS, formatPKR } from '../data/products.js';
import { useCart } from '../context/CartContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { useScrollReveal } from '../hooks/useScrollReveal.js';
import { sanityClient, PRODUCT_BY_ID_QUERY, ALL_PRODUCTS_QUERY } from '../lib/sanityClient.js';
import {
  pixelViewContent,
  pixelAddToCart,
  pixelSizeSelect,
  pixelColorSelect,
} from '../lib/pixel.js';

const STATIC_PRODUCTS = [...TSHIRTS, ...POLOS];
const USE_SANITY = import.meta.env.VITE_USE_SANITY === 'true';

// ── Pre-seeded reviews ────────────────────────────────────────────────────────
const SEED_REVIEWS = {
  t1: [
    { id: 'r1', name: 'Omar S.',    city: 'Lahore',    rating: 5, date: '12 Mar 2025', title: 'Exactly what Pakistani men needed',   body: 'The fabric is unbelievably soft. I have washed it six times and it has not shrunk or pilled at all. A properly premium product made in Pakistan.' },
    { id: 'r2', name: 'Farrukh B.', city: 'Islamabad', rating: 5, date: '28 Feb 2025', title: 'Worth every rupee',                   body: 'Ordered M and it fits perfectly. The Pima cotton has a weight to it that feels luxurious. Will be buying in every colour.' },
    { id: 'r3', name: 'Aisha K.',   city: 'Karachi',   rating: 4, date: '5 Jan 2025',  title: 'Great gift for my brother',           body: 'He absolutely loves it. The packaging was beautiful too. Only giving 4 stars because I wish there were more colours.' },
  ],
  t2: [
    { id: 'r4', name: 'Bilal M.',   city: 'Lahore',      rating: 5, date: '20 Mar 2025', title: 'The lustre is real',            body: 'I was skeptical about "mercerised" cotton but after wearing this tee once I understand. It catches the light in the most elegant way.' },
    { id: 'r5', name: 'Sara H.',    city: 'DHA Karachi', rating: 5, date: '1 Mar 2025',  title: 'Bought for my husband',         body: 'He has barely taken it off. The navy colour is rich and deep — not the faded navy you get from most brands.' },
  ],
  p1: [
    { id: 'r6', name: 'Tariq N.',   city: 'Islamabad', rating: 5, date: '18 Mar 2025', title: 'Best polo in Pakistan, period.', body: 'I have tried every major brand and this polo stands alone. The piqué weave holds its structure all day even in Karachi humidity.' },
    { id: 'r7', name: 'Usman A.',   city: 'Lahore',    rating: 5, date: '3 Mar 2025',  title: 'Office and dinner ready',       body: 'Wore it to a client meeting and a dinner the same evening. Perfect for both. The fit is slim without being tight.' },
  ],
};

// ── Sub-components defined OUTSIDE main component to prevent re-render focus issues ──

function StarSelector({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(n => (
        <button
          type="button" key={n}
          className="star-btn p-0.5"
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(n)}
        >
          <Star size={22} className={(hovered || value) >= n ? 'text-gold fill-gold' : 'text-gray-300 fill-gray-100'} />
        </button>
      ))}
    </div>
  );
}

function ReviewCard({ review }) {
  return (
    <div className="bg-white border border-gray-100 p-6">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="font-sans text-sm font-medium text-pashm">{review.name}</p>
          <p className="font-sans text-xs text-pashm-muted">{review.city} · {review.date}</p>
        </div>
        <div className="flex gap-0.5">
          {[1,2,3,4,5].map(n => (
            <Star key={n} size={13} className={review.rating >= n ? 'text-gold fill-gold' : 'text-gray-200 fill-gray-100'} />
          ))}
        </div>
      </div>
      <p className="font-serif text-base text-pashm mb-2 font-medium">{review.title}</p>
      <p className="font-sans text-sm text-pashm-muted leading-relaxed">{review.body}</p>
    </div>
  );
}

const EMPTY_FORM = { name: '', city: '', rating: 0, title: '', body: '' };

function ReviewForm({ onSubmit }) {
  const [form, setForm]         = useState(EMPTY_FORM);
  const [errors, setErrors]     = useState({});
  const [submitting, setSubmitting] = useState(false);

  const set = useCallback((field, val) => {
    setForm(prev => ({ ...prev, [field]: val }));
    setErrors(prev => { const n = { ...prev }; delete n[field]; return n; });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim())           errs.name   = 'Please enter your name';
    if (!form.rating)                errs.rating = 'Please select a rating';
    if (!form.title.trim())          errs.title  = 'Please add a review title';
    if (form.body.trim().length < 20) errs.body  = 'Please write at least 20 characters';
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 600));
    onSubmit({
      id:     'u' + Date.now(),
      name:   form.name.trim(),
      city:   form.city.trim() || 'Pakistan',
      rating: form.rating,
      title:  form.title.trim(),
      body:   form.body.trim(),
      date:   new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
    });
    setForm(EMPTY_FORM);
    setSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="bg-[#F7F4EF] border border-gray-200 p-7 md:p-8">
      <h3 className="font-serif text-2xl text-pashm mb-6">Write a Review</h3>
      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-xs tracking-widest uppercase font-sans text-pashm-muted mb-1.5">Your Name *</label>
          <input type="text" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Ahmed Khan"
            className={`input-field ${errors.name ? 'border-red-400' : ''}`} />
          {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
        </div>
        <div>
          <label className="block text-xs tracking-widest uppercase font-sans text-pashm-muted mb-1.5">City (optional)</label>
          <input type="text" value={form.city} onChange={e => set('city', e.target.value)} placeholder="Lahore" className="input-field" />
        </div>
      </div>
      <div className="mb-4">
        <label className="block text-xs tracking-widest uppercase font-sans text-pashm-muted mb-2">Rating *</label>
        <StarSelector value={form.rating} onChange={v => set('rating', v)} />
        {errors.rating && <p className="text-xs text-red-500 mt-1">{errors.rating}</p>}
      </div>
      <div className="mb-4">
        <label className="block text-xs tracking-widest uppercase font-sans text-pashm-muted mb-1.5">Review Title *</label>
        <input type="text" value={form.title} onChange={e => set('title', e.target.value)}
          placeholder="e.g. Best shirt I have ever bought"
          className={`input-field ${errors.title ? 'border-red-400' : ''}`} />
        {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
      </div>
      <div className="mb-6">
        <label className="block text-xs tracking-widest uppercase font-sans text-pashm-muted mb-1.5">Your Review *</label>
        <textarea value={form.body} onChange={e => set('body', e.target.value)}
          placeholder="Tell others about the fabric quality, fit, and your overall experience..."
          rows={4} className={`input-field resize-none ${errors.body ? 'border-red-400' : ''}`} />
        {errors.body && <p className="text-xs text-red-500 mt-1">{errors.body}</p>}
        <p className="text-xs text-pashm-muted mt-1">{form.body.length} / 20 characters minimum</p>
      </div>
      <button type="submit" disabled={submitting} className="btn-dark disabled:opacity-60 flex items-center gap-2">
        {submitting
          ? <><span className="w-4 h-4 border-2 border-cream/30 border-t-cream rounded-full animate-spin inline-block" /> Submitting…</>
          : <><Check size={15} /> Submit Review</>}
      </button>
    </form>
  );
}

// ── Main ProductDetailPage ────────────────────────────────────────────────────
export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  useScrollReveal();

  const [product, setProduct]             = useState(null);
  const [allProducts, setAllProducts]     = useState(STATIC_PRODUCTS);
  const [productLoading, setProductLoading] = useState(true);
  const [imgIdx, setImgIdx]               = useState(0);
  const [selectedSize, setSelectedSize]   = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [added, setAdded]                 = useState(false);
  const [sizeError, setSizeError]         = useState(false);
  const [reviews, setReviews]             = useState([]);

  useEffect(() => {
    setProductLoading(true);
    if (!USE_SANITY) {
      const found = STATIC_PRODUCTS.find(p => p.id === id);
      setProduct(found || null);
      setProductLoading(false);
      return;
    }
    Promise.all([
      sanityClient.fetch(PRODUCT_BY_ID_QUERY(id)),
      sanityClient.fetch(ALL_PRODUCTS_QUERY),
    ]).then(([prod, all]) => {
      if (prod) {
        prod.images = Array.isArray(prod.images) ? prod.images.filter(Boolean) : [];
        prod.colors = prod.colors || [];
        prod.sizes  = prod.sizes  || [];
      }
      setProduct(prod || STATIC_PRODUCTS.find(p => p.id === id) || null);
      setAllProducts(all || STATIC_PRODUCTS);
      setProductLoading(false);
    }).catch(() => {
      setProduct(STATIC_PRODUCTS.find(p => p.id === id) || null);
      setProductLoading(false);
    });
  }, [id]);

  // ── Meta Pixel: ViewContent fires when product loads ─────────────────────
  useEffect(() => {
    if (!product) return;
    setSelectedColor((product.colors || [])[0] || '');
    setImgIdx(0);
    const seed   = SEED_REVIEWS[product.id] || [];
    const stored = JSON.parse(localStorage.getItem(`reviews_${product.id}`) || '[]');
    setReviews([...seed, ...stored]);
    window.scrollTo(0, 0);

    pixelViewContent({
      name:     product.name,
      id:       product.id || product._id,
      category: product.category,
      price:    product.price,
    });
  }, [id, product]);

  const handleAddReview = useCallback((review) => {
    setReviews(prev => {
      const updated = [...prev, review];
      const seed       = SEED_REVIEWS[id] || [];
      const userReviews = updated.filter(r => !seed.find(s => s.id === r.id));
      localStorage.setItem(`reviews_${id}`, JSON.stringify(userReviews));
      return updated;
    });
  }, [id]);

  if (productLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-center">
          <div className="h-8 bg-gray-200 rounded w-48 mb-4 mx-auto" />
          <div className="h-4 bg-gray-100 rounded w-32 mx-auto" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="font-serif text-2xl text-pashm mb-4">Product not found</p>
          <button onClick={() => navigate('/')} className="btn-dark">Go Home</button>
        </div>
      </div>
    );
  }

  const productId = product.id || product._id;
  const similar   = allProducts.filter(p => p.category === product.category && (p.id || p._id) !== productId).slice(0, 4);
  const discount  = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;
  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : '4.8';

  const handleSizeSelect = (s) => {
    setSelectedSize(s);
    setSizeError(false);
    // ── Meta Pixel: SizeSelect (custom) ─────────────────────────────────────
    pixelSizeSelect({ productName: product.name, size: s });
  };

  const handleColorSelect = (c) => {
    setSelectedColor(c);
    // ── Meta Pixel: ColorSelect (custom) ────────────────────────────────────
    pixelColorSelect({ productName: product.name, color: c });
  };

  const handleAdd = () => {
    if (!selectedSize) { setSizeError(true); return; }
    addItem({ ...product, size: selectedSize, color: selectedColor });
    // ── Meta Pixel: AddToCart ────────────────────────────────────────────────
    pixelAddToCart({
      name:     product.name,
      id:       productId,
      category: product.category,
      price:    product.price,
    });
    setAdded(true);
    setSizeError(false);
    setTimeout(() => setAdded(false), 2500);
  };

  return (
    <div className="pt-20 md:pt-24 min-h-screen bg-[#FAFAF8]">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-6 sm:px-10 py-5">
        <div className="flex items-center gap-2 text-sm font-sans text-pashm-muted">
          <Link to="/" className="hover:text-pashm transition-colors">Home</Link>
          <span>/</span>
          <Link to={`/${product.category}`} className="hover:text-pashm transition-colors capitalize">{product.category}</Link>
          <span>/</span>
          <span className="text-pashm truncate max-w-[180px]">{product.name}</span>
        </div>
      </div>

      {/* Main */}
      <div className="max-w-7xl mx-auto px-6 sm:px-10 pb-16">
        <div className="grid md:grid-cols-2 gap-12 lg:gap-20">

          {/* IMAGE GALLERY */}
          <div className="relative">
            <div className="relative overflow-hidden bg-[#F2EEE8] aspect-[3/4] mb-4 cursor-zoom-in">
              <img
                src={product.images[imgIdx]}
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
              />
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {product.badge && (
                  <span className={`text-xs tracking-widest uppercase font-sans font-medium px-3 py-1.5 ${
                    product.badge === 'Sale'    ? 'bg-red-600 text-white' :
                    product.badge === 'New'     ? 'bg-pashm text-cream'   :
                    product.badge === 'Premium' ? 'bg-gold text-pashm'    :
                    'bg-white text-pashm'
                  }`}>{product.badge}</span>
                )}
                {discount && (
                  <span className="text-xs tracking-widest uppercase font-sans font-medium px-3 py-1.5 bg-red-50 text-red-600">
                    -{discount}% off
                  </span>
                )}
              </div>
              {product.images.length > 1 && (
                <>
                  <button onClick={(e) => { e.stopPropagation(); setImgIdx((imgIdx - 1 + product.images.length) % product.images.length); }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-colors">
                    <ChevronLeft size={18} className="text-pashm" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); setImgIdx((imgIdx + 1) % product.images.length); }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-colors">
                    <ChevronRight size={18} className="text-pashm" />
                  </button>
                </>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-2">
                {product.images.map((img, i) => (
                  <button key={i} onClick={() => setImgIdx(i)}
                    className={`w-20 h-24 overflow-hidden border-2 transition-all ${imgIdx === i ? 'border-pashm' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* PRODUCT INFO */}
          <div className="flex flex-col">
            <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm font-sans text-pashm-muted hover:text-pashm transition-colors mb-6 self-start">
              <ArrowLeft size={14} /> Back
            </button>

            <p className="label-tag mb-2 capitalize">{product.category}</p>
            <h1 className="font-serif text-4xl md:text-5xl text-pashm font-light leading-tight mb-4">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-5">
              <div className="flex gap-0.5">
                {[1,2,3,4,5].map(n => (
                  <Star key={n} size={14} className={n <= Math.round(Number(avgRating)) ? 'text-gold fill-gold' : 'text-gray-200 fill-gray-200'} />
                ))}
              </div>
              <span className="text-sm font-sans text-pashm-muted">{avgRating} ({reviews.length} reviews)</span>
              <button
                onClick={() => document.getElementById('reviews-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="text-sm font-sans text-pashm-muted underline hover:text-pashm transition-colors"
              >
                Read reviews
              </button>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6">
              <span className="font-serif text-3xl text-pashm">{formatPKR(product.price)}</span>
              {product.originalPrice && (
                <span className="font-sans text-base text-pashm-muted line-through">{formatPKR(product.originalPrice)}</span>
              )}
              {discount && <span className="text-sm font-sans text-red-600 font-medium">{discount}% off</span>}
            </div>

            {/* Fabric */}
            <div className="bg-cream border border-gray-100 px-5 py-4 mb-6">
              <p className="text-xs font-sans text-pashm-muted tracking-widest uppercase mb-1">Fabric</p>
              <p className="text-base font-sans text-pashm">{product.fabric}</p>
            </div>

            <p className="font-sans text-base text-pashm-muted leading-relaxed mb-7">{product.description}</p>

            {/* Color selector — fires ColorSelect pixel event */}
            <div className="mb-6">
              <p className="label-tag mb-3">Color: <span className="text-pashm normal-case tracking-normal font-sans font-normal ml-1">{selectedColor}</span></p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map(c => (
                  <button key={c} onClick={() => handleColorSelect(c)}
                    className={`px-4 py-2 text-sm font-sans border transition-all ${
                      selectedColor === c ? 'border-pashm bg-pashm text-cream' : 'border-gray-200 text-pashm hover:border-pashm'
                    }`}>{c}</button>
                ))}
              </div>
            </div>

            {/* Size selector — fires SizeSelect pixel event */}
            <div className="mb-7">
              <div className="flex justify-between items-center mb-3">
                <p className={`label-tag ${sizeError ? 'text-red-500' : ''}`}>
                  Size {sizeError && <span className="text-red-500 normal-case tracking-normal font-sans font-normal ml-1">— Please select a size</span>}
                </p>
                <button className="text-sm font-sans text-pashm-muted underline hover:text-pashm transition-colors">Size Guide</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map(s => (
                  <button key={s} onClick={() => handleSizeSelect(s)}
                    className={`w-14 h-11 text-sm font-sans border transition-all ${
                      selectedSize === s ? 'bg-pashm text-cream border-pashm' : 'border-gray-200 text-pashm hover:border-pashm'
                    } ${!product.inStock ? 'opacity-40 cursor-not-allowed line-through' : ''}`}
                    disabled={!product.inStock}>{s}</button>
                ))}
              </div>
            </div>

            {/* Add to bag — fires AddToCart pixel event */}
            {product.inStock ? (
              <button onClick={handleAdd}
                className={`w-full py-4 text-sm tracking-widest uppercase font-sans font-medium flex items-center justify-center gap-3 transition-all duration-300 ${
                  added ? 'bg-green-700 text-white' : 'bg-pashm text-cream hover:bg-pashm-light'
                }`}>
                {added ? <><Check size={16} /> Added to Bag</> : <><ShoppingBag size={16} /> Add to Bag</>}
              </button>
            ) : (
              <div className="w-full py-4 text-sm tracking-widest uppercase font-sans font-medium flex items-center justify-center bg-gray-100 text-gray-400">Sold Out</div>
            )}

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3 mt-7 pt-6 border-t border-gray-100">
              {[['🚚','Free Delivery','Orders above Rs. 8,000'],['↩️','Easy Returns','14-day policy'],['🔒','Secure','Cash on delivery']].map(([icon, title, sub]) => (
                <div key={title} className="text-center">
                  <p className="text-xl mb-1">{icon}</p>
                  <p className="font-sans text-sm text-pashm font-medium">{title}</p>
                  <p className="font-sans text-xs text-pashm-muted">{sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── REVIEWS ── */}
      <section id="reviews-section" className="bg-[#F7F4EF] py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-6 sm:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 reveal">
            <div>
              <p className="label-tag mb-3">Customer Reviews</p>
              <h2 className="font-serif text-4xl md:text-5xl text-pashm font-light">What People Are Saying</h2>
            </div>
            <div className="flex items-center gap-4 bg-white border border-gray-200 px-6 py-4">
              <div>
                <p className="font-serif text-4xl text-pashm">{avgRating}</p>
                <div className="flex gap-0.5 mt-1">
                  {[1,2,3,4,5].map(n => (
                    <Star key={n} size={12} className={n <= Math.round(Number(avgRating)) ? 'text-gold fill-gold' : 'text-gray-200 fill-gray-200'} />
                  ))}
                </div>
              </div>
              <div className="border-l border-gray-200 pl-4">
                <p className="font-sans text-sm font-medium text-pashm">{reviews.length} reviews</p>
                <p className="font-sans text-xs text-pashm-muted">Verified buyers</p>
              </div>
            </div>
          </div>
          {reviews.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
              {reviews.map((r, i) => (
                <div key={r.id} className={`reveal reveal-delay-${Math.min(i + 1, 4)}`}>
                  <ReviewCard review={r} />
                </div>
              ))}
            </div>
          ) : (
            <p className="font-sans text-base text-pashm-muted text-center py-8 mb-10">
              No reviews yet — be the first to share your experience!
            </p>
          )}
          <div className="max-w-2xl reveal">
            <ReviewForm onSubmit={handleAddReview} />
          </div>
        </div>
      </section>

      {/* ── SIMILAR PRODUCTS ── */}
      {similar.length > 0 && (
        <section className="bg-white py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-6 sm:px-10">
            <div className="mb-10 reveal">
              <p className="label-tag mb-3">You May Also Like</p>
              <h2 className="font-serif text-4xl text-pashm font-light">Similar Pieces</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
              {similar.map((p, i) => (
                <div key={p.id} className={`reveal reveal-delay-${i + 1}`}>
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
