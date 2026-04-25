import { useState, useMemo } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import ProductCard from '../components/ProductCard.jsx';
import ParallaxTiltGrid from '../components/ParallaxTiltGrid.jsx';
import { formatPKR } from '../data/products.js';
import { useScrollReveal } from '../hooks/useScrollReveal.js';

const SORT_OPTIONS = [
  { value: 'featured',   label: 'Featured' },
  { value: 'price-asc',  label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name',       label: 'Name A–Z' },
];

export default function ProductListingPage({ products = [], loading = false, title, subtitle, heroImage }) {
  useScrollReveal();
  const [sort, setSort]             = useState('featured');
  const [filterOpen, setFilterOpen] = useState(false);
  const [maxPrice, setMaxPrice]     = useState(10000);
  const [activeColors, setActiveColors] = useState([]);

  const allColors = useMemo(() => {
    const s = new Set();
    products.forEach(p => (p.colors || []).forEach(c => s.add(c)));
    return [...s].sort();
  }, [products]);

  const toggleColor = (c) => {
    setActiveColors(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]);
  };

  const filtered = useMemo(() => {
    let list = [...products];
    list = list.filter(p => p.price <= maxPrice);
    if (activeColors.length) list = list.filter(p => (p.colors || []).some(c => activeColors.includes(c)));
    if (sort === 'price-asc')  list.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (sort === 'name')       list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, sort, maxPrice, activeColors]);

  /* ── Loading skeleton ──────────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="pt-20 md:pt-24 min-h-screen bg-[#FAFAF8]">
        <div className="bg-[#F2EEE8] border-b border-gray-200 py-14 md:py-20 text-center">
          {heroImage ? (
            <div className="max-w-4xl mx-auto px-6 sm:px-10 mb-8">
              <img src={heroImage} alt={title} className="w-full h-56 md:h-72 object-cover rounded-none shadow-luxury" />
            </div>
          ) : null}
          <p className="label-tag mb-4">{subtitle}</p>
          <h1 className="section-heading">{title}</h1>
        </div>
        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-10">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[3/4] bg-gray-200 mb-4 rounded" />
                <div className="h-4 bg-gray-200 rounded mb-2 w-3/4" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 md:pt-24 min-h-screen bg-[#FAFAF8]">
      {/* Page hero */}
      <div className="bg-[#F2EEE8] border-b border-gray-200 py-14 md:py-20 text-center reveal">
        {heroImage ? (
          <div className="max-w-4xl mx-auto px-6 sm:px-10 mb-8">
            <img src={heroImage} alt={title} className="w-full h-56 md:h-72 object-cover rounded-none shadow-luxury" />
          </div>
        ) : null}
        <p className="label-tag mb-4">{subtitle}</p>
        <h1 className="section-heading">{title}</h1>
        <p className="font-sans text-base text-pashm-muted mt-4">{filtered.length} pieces</p>
      </div>

      <div className="max-w-7xl mx-auto px-6 sm:px-10 py-10">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-8 pb-5 border-b border-gray-200 reveal">
          <button
            onClick={() => setFilterOpen(!filterOpen)}
            className="flex items-center gap-2 text-sm font-sans text-pashm-muted hover:text-pashm transition-colors"
          >
            <SlidersHorizontal size={16} />
            Filter {(activeColors.length > 0 || maxPrice < 10000) && (
              <span className="w-5 h-5 bg-pashm text-cream text-[10px] rounded-full flex items-center justify-center">
                {activeColors.length + (maxPrice < 10000 ? 1 : 0)}
              </span>
            )}
          </button>

          <div className="flex items-center gap-3">
            <span className="text-sm font-sans text-pashm-muted hidden sm:inline">Sort:</span>
            <select
              value={sort}
              onChange={e => setSort(e.target.value)}
              className="text-sm font-sans text-pashm border border-gray-200 px-3 py-2 bg-white focus:outline-none focus:border-pashm"
            >
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        {/* Filter panel */}
        {filterOpen && (
          <div className="bg-white border border-gray-200 p-6 mb-8 grid md:grid-cols-2 gap-8 reveal">
            <div>
              <p className="label-tag mb-4">Max Price: {formatPKR(maxPrice)}</p>
              <input type="range" min={1000} max={10000} step={500} value={maxPrice}
                onChange={e => setMaxPrice(Number(e.target.value))}
                className="w-full accent-pashm" />
              <div className="flex justify-between text-xs font-sans text-pashm-muted mt-1">
                <span>Rs. 1,000</span><span>Rs. 10,000</span>
              </div>
            </div>
            {allColors.length > 0 && (
              <div>
                <p className="label-tag mb-4">Colour</p>
                <div className="flex flex-wrap gap-2">
                  {allColors.map(c => (
                    <button key={c} onClick={() => toggleColor(c)}
                      className={`px-3 py-1.5 text-xs font-sans border transition-all ${
                        activeColors.includes(c) ? 'bg-pashm text-cream border-pashm' : 'border-gray-200 text-pashm hover:border-pashm'
                      }`}>{c}</button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="font-serif text-2xl text-pashm mb-3">No products match your filters</p>
            <button onClick={() => { setMaxPrice(10000); setActiveColors([]); }} className="btn-outline">Clear Filters</button>
          </div>
        ) : (
          <>
            {/* Mobile: standard 2-col grid */}
            <div className="grid grid-cols-2 gap-6 md:hidden">
              {filtered.map((p, i) => (
                <div key={p._id || p.id} className={`reveal reveal-delay-${Math.min((i % 2) + 1, 4)}`}>
                  <ProductCard product={p} />
                </div>
              ))}
            </div>

            {/* Tablet / Desktop: Parallax Tilt 3-column grid */}
            <div className="hidden md:block">
              <ParallaxTiltGrid
                items={filtered}
                renderItem={(p) => <ProductCard product={p} />}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
