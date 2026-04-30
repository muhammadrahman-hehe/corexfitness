import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Star, Sparkles } from 'lucide-react';
import { TSHIRTS, POLOS } from '../data/products.js';
import ProductCard from '../components/ProductCard.jsx';
import { useScrollReveal } from '../hooks/useScrollReveal.js';
import { sanityClient } from '../lib/sanityClient.js';
import { useSiteContent } from '../context/SiteContentContext.jsx';

const USE_SANITY = import.meta.env.VITE_USE_SANITY === 'true';

export default function HomePage() {
  const [slide, setSlide] = useState(0);
  const [fade, setFade]   = useState(true);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [sanityTshirtCount, setSanityTshirtCount] = useState(TSHIRTS.length);
  const [sanityPoloCount,   setSanityPoloCount]   = useState(POLOS.length);
  const { pageContent } = useSiteContent();
  useScrollReveal();

  useEffect(() => {
    const getFeatured = async () => {
      if (!USE_SANITY) {
        setFeaturedProducts([...TSHIRTS, ...POLOS]);
        return;
      }
      try {
        const data = await sanityClient.fetch(`
          *[_type == "product"] | order(_createdAt desc) [0...12] {
            "_id": _id, "id": coalesce(slug.current, _id),
            "name": name, "price": price, "originalPrice": originalPrice,
            "images": images[].asset->url, "category": category,
            "fabric": fabric, "badge": badge,
            "colors": coalesce(colors, []), "sizes": coalesce(sizes, []),
            "inStock": coalesce(inStock, true)
          }
        `);
        const tCount = await sanityClient.fetch(`count(*[_type == "product" && category == "tshirts"])`);
        const pCount = await sanityClient.fetch(`count(*[_type == "product" && category == "polos"])`);
        setSanityTshirtCount(tCount || TSHIRTS.length);
        setSanityPoloCount(pCount || POLOS.length);
        if (data && data.length > 0) setFeaturedProducts(data);
        else setFeaturedProducts([...TSHIRTS, ...POLOS]);
      } catch {
        setFeaturedProducts([...TSHIRTS, ...POLOS]);
      }
    };
    getFeatured();
  }, []);

  useEffect(() => {
    const t = setInterval(() => changeSlide((slide + 1) % pageContent.heroSlides.length), 6000);
    return () => clearInterval(t);
  }, [slide, pageContent.heroSlides.length]);

  const changeSlide = (idx) => {
    setFade(false);
    setTimeout(() => { setSlide(idx); setFade(true); }, 300);
  };

  const s = pageContent.heroSlides[slide];

  // Build doubled array for infinite carousel (need at least 8 items to fill)
  const carouselItems = featuredProducts.length > 0
    ? [...featuredProducts, ...featuredProducts]  // doubled for infinite loop
    : [];

  return (
    <div>
      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <section className="relative h-screen min-h-[640px] flex items-end pb-24 md:pb-36 overflow-hidden">
        <div className="absolute inset-0">
        <img
  key={slide}
  src={s.image?.includes('sanity.io') ? `${s.image}?w=1200&auto=format&q=75` : s.image}  alt={s.alt || ''}
  className="w-full h-full object-cover parallax-img"
  style={{ transition: 'opacity 0.6s', opacity: fade ? 1 : 0 }}
  loading="eager"
  fetchpriority="high"
/>
          {/* Rich green-tinted gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-pashm/90 via-pashm/30 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-pashm/30 to-transparent" />
        </div>

        {/* Decorative gold orb */}
        <div className="absolute top-1/4 right-1/4 w-64 h-64 rounded-full opacity-10 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #C9A840 0%, transparent 70%)' }} />

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 w-full">
          <div style={{ transition: 'opacity 0.5s, transform 0.5s', opacity: fade ? 1 : 0, transform: fade ? 'translateY(0)' : 'translateY(16px)' }}>
            {/* Gold tag */}
            <div className="inline-flex items-center gap-2 bg-gold/20 border border-gold/40 backdrop-blur-sm px-4 py-1.5 rounded-full mb-6">
              <Sparkles size={12} className="text-gold" />
              <p className="text-xs tracking-widest uppercase font-sans text-gold font-medium">{s.tag}</p>
            </div>

            <h1 className="font-serif text-6xl sm:text-7xl md:text-8xl text-white font-light leading-[1.0] mb-6 whitespace-pre-line drop-shadow-lg">
              {s.heading}
            </h1>
            <p className="font-sans text-lg text-white/80 font-light mb-10 max-w-md">{s.sub}</p>
            <Link to={s.to} className="inline-flex items-center gap-3 bg-gold text-pashm px-10 py-4 text-sm tracking-widest uppercase font-sans font-semibold hover:bg-gold-light transition-all duration-300 shadow-gold">
              {s.cta} <ArrowRight size={16} />
            </Link>
          </div>

          <div className="flex gap-2 mt-12">
            {pageContent.heroSlides.map((_, i) => (
              <button
                key={i}
                onClick={() => changeSlide(i)}
                className={`h-0.5 transition-all duration-500 ${i === slide ? 'bg-gold w-10' : 'bg-white/30 w-5'}`}
              />
            ))}
          </div>
        </div>

        <button onClick={() => changeSlide((slide - 1 + pageContent.heroSlides.length) % pageContent.heroSlides.length)}
          className="absolute left-5 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-gold/30 hover:border-gold/50 flex items-center justify-center transition-all duration-300">
          <ChevronLeft size={22} className="text-white" />
        </button>
        <button onClick={() => changeSlide((slide + 1) % pageContent.heroSlides.length)}
          className="absolute right-5 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-gold/30 hover:border-gold/50 flex items-center justify-center transition-all duration-300">
          <ChevronRight size={22} className="text-white" />
        </button>
      </section>

      {/* ── VALUE STRIP ───────────────────────────────────────────────────── */}
      <section className="bg-pashm border-y-2 border-gold/30 reveal">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4">
          {[
            ['✦', 'Premium Fabrics', 'Long-staple cotton & merino'],
            ['✦', 'Free Delivery', 'On orders above Rs. 8,000'],
            ['✦', 'Easy Returns', '14-day hassle-free policy'],
            ['✦', 'Made in Pakistan', 'Supporting local craft'],
          ].map(([icon, title, sub], i) => (
            <div key={title} className={`px-6 py-7 text-center ${i > 0 ? 'border-l border-gold/20' : ''} hover:bg-pashm-light transition-colors duration-300`}>
              <p className="text-gold text-lg mb-1">{icon}</p>
              <p className="font-serif text-base text-cream mb-1">{title}</p>
              <p className="font-sans text-xs text-cream/50">{sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CATEGORIES ────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 sm:px-10 py-24 md:py-32">
        <div className="text-center mb-16 reveal">
          <p className="label-tag mb-3">The Collection</p>
          <div className="gold-line w-24 mx-auto mb-6" />
          <h2 className="section-heading">Two Categories,<br />One Standard</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {pageContent.banners.map(({ to, title, subtitle, image, alt }, i) => (
            <Link key={to} to={to} className={`group relative overflow-hidden aspect-[4/3] md:aspect-[3/2] reveal reveal-delay-${i + 1}`}>
<img src={image?.includes('sanity.io') ? `${image}?w=800&auto=format&q=75` : image} alt={alt || title} className="img-zoom w-full h-full object-cover" />              <div className="absolute inset-0 bg-gradient-to-t from-pashm/80 via-pashm/20 to-transparent group-hover:from-pashm/90 transition-all duration-500" />
              {/* Gold accent corner */}
              <div className="absolute top-4 right-4 w-12 h-12 border-t-2 border-r-2 border-gold/60 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute bottom-10 left-10">
                <p className="font-sans text-sm text-gold/80 tracking-widest uppercase mb-2">{subtitle} · {to === '/tshirts' ? sanityTshirtCount : sanityPoloCount} pieces</p>
                <h3 className="font-serif text-4xl text-white font-light mb-4">{title}</h3>
                <span className="inline-flex items-center gap-2 text-gold text-sm tracking-widest uppercase font-sans border-b border-gold/40 pb-0.5 group-hover:border-gold transition-colors">
                  Explore <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── FEATURED CAROUSEL ─────────────────────────────────────────────── */}
      <section className="py-24 md:py-32 overflow-hidden" style={{ background: 'linear-gradient(135deg, #1A3D2B 0%, #0F2519 50%, #1A3D2B 100%)' }}>
        <div className="max-w-7xl mx-auto px-6 sm:px-10">
          <div className="flex items-end justify-between mb-14 reveal">
            <div>
              <p className="text-xs tracking-widest uppercase text-gold font-sans font-semibold mb-3 flex items-center gap-2">
                <Sparkles size={12} /> Curated Picks
              </p>
              <div className="gold-line w-20 mb-5" />
              <h2 className="font-serif text-5xl md:text-6xl lg:text-7xl font-light text-cream leading-tight">Featured Pieces</h2>
            </div>
            <Link to="/tshirts" className="hidden md:flex items-center gap-2 text-sm tracking-widest uppercase font-sans text-gold hover:text-gold-light transition-colors">
              View All <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Continuous Auto-Scroll Carousel */}
        <div className="relative">
          {/* Fade edges */}
          <div className="absolute left-0 top-0 bottom-0 w-24 z-10 pointer-events-none"
            style={{ background: 'linear-gradient(90deg, #0F2519 0%, transparent 100%)' }} />
          <div className="absolute right-0 top-0 bottom-0 w-24 z-10 pointer-events-none"
            style={{ background: 'linear-gradient(270deg, #0F2519 0%, transparent 100%)' }} />

          {carouselItems.length > 0 ? (
            <div className="carousel-track" style={{ width: 'max-content' }}>
              {carouselItems.map((p, i) => (
                <div key={`${p._id || p.id}-${i}`}
                  className="w-64 shrink-0 mx-3 transition-transform duration-300 hover:scale-105 hover:z-20 relative">
                  <div className="bg-white/5 border border-white/10 hover:border-gold/40 hover:bg-white/10 transition-all duration-300 rounded-lg overflow-hidden">
                    <ProductCard product={p} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex gap-6 px-6 overflow-hidden">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="w-64 shrink-0 animate-pulse">
                  <div className="aspect-[3/4] bg-white/10 rounded-lg mb-4" />
                  <div className="h-4 bg-white/10 rounded mb-2 w-3/4" />
                  <div className="h-3 bg-white/5 rounded w-1/2" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="text-center mt-12 md:hidden px-6">
          <Link to="/tshirts" className="btn-gold">View All Pieces</Link>
        </div>
      </section>

      {/* ── FABRIC STORY ──────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 sm:px-10 py-24 md:py-32">
        <div className="grid md:grid-cols-2 gap-16 md:gap-24 items-center">
          <div className="relative reveal-left">
            <img
src={pageContent.fabricStory.image?.includes('sanity.io') ? `${pageContent.fabricStory.image}?w=800&auto=format&q=75` : pageContent.fabricStory.image}              alt={pageContent.fabricStory.alt}
              className="w-full aspect-[4/5] object-cover shadow-deep"
            />
            {/* Gold frame corner accents */}
            <div className="absolute -top-3 -left-3 w-12 h-12 border-t-2 border-l-2 border-gold" />
            <div className="absolute -bottom-3 -right-3 w-12 h-12 border-b-2 border-r-2 border-gold" />
            <div className="absolute -bottom-6 -right-6 hidden md:block bg-pashm text-cream px-7 py-6 max-w-[220px] shadow-luxury">
              <p className="font-serif text-4xl text-gold mb-2">{pageContent.fabricStory.years}</p>
              <p className="font-sans text-sm text-cream/70">{pageContent.fabricStory.yearsCaption}</p>
            </div>
          </div>
          <div className="reveal-right">
            <p className="label-tag mb-4">{pageContent.fabricStory.eyebrow}</p>
            <div className="gold-line w-16 mb-6" />
            <h2 className="section-heading mb-8">{pageContent.fabricStory.title}</h2>
            <p className="font-sans text-base text-pashm-muted leading-relaxed mb-5">
              {pageContent.fabricStory.body}
            </p>
            <p className="font-sans text-base text-pashm-muted leading-relaxed mb-10">
              {pageContent.fabricStory.bodyTwo}
            </p>
            <Link to={pageContent.fabricStory.to} className="btn-dark">{pageContent.fabricStory.cta}</Link>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ──────────────────────────────────────────────────── */}
      <section className="py-24 md:py-32" style={{ background: 'linear-gradient(180deg, #F7F1E6 0%, #EEE4CE 100%)' }}>
        <div className="max-w-7xl mx-auto px-6 sm:px-10">
          <div className="text-center mb-16 reveal">
            <p className="label-tag mb-3">What Our Customers Say</p>
            <div className="gold-line w-24 mx-auto mb-6" />
            <h2 className="font-serif text-5xl md:text-6xl text-pashm font-light">Worn &amp; Loved</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: 'Hamza R.', city: 'Lahore', rating: 5, product: 'Pima Cotton Essential Tee', text: 'Honestly the best tee I have ever bought in Pakistan. The fabric is incredibly soft and it held its shape after more than a dozen washes. Worth every rupee.' },
              { name: 'Zainab A.', city: 'Karachi', rating: 5, product: 'Classic Piqué Polo', text: 'Bought it for my husband as a gift. He wore it to an office dinner and got three compliments. The stitching is perfect — feels like European quality.' },
              { name: 'Saad M.', city: 'Islamabad', rating: 5, product: 'Merino Wool Polo', text: 'The merino polo is a game-changer. I wore it at a conference in November — warm enough in AC, cool enough when stepping outside. Exceptional piece.' },
            ].map((r, i) => (
              <div key={r.name} className={`bg-white border border-forest-pale p-8 reveal reveal-delay-${i + 1} group hover:border-gold/40 hover:shadow-luxury transition-all duration-300 relative overflow-hidden`}>
                {/* Green accent top border */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-pashm via-pashm-light to-pashm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="flex gap-1 mb-4">
                  {[...Array(r.rating)].map((_, j) => (
                    <Star key={j} size={14} fill="#C9A840" className="text-gold shrink-0" />
                  ))}
                </div>
                <p className="font-sans text-base text-pashm-muted leading-relaxed mb-6 italic">"{r.text}"</p>
                <div className="border-t border-forest-pale pt-4">
                  <p className="font-sans text-sm font-semibold text-pashm">{r.name}</p>
                  <p className="font-sans text-xs text-pashm-muted">{r.city} · {r.product}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── MARQUEE ───────────────────────────────────────────────────────── */}
      <div className="bg-pashm py-4 overflow-hidden border-y border-gold/20">
        <div className="flex animate-marquee whitespace-nowrap">
          {[...Array(8)].map((_, i) => (
            <span key={i} className="font-serif text-cream/30 text-base mx-8 tracking-widest italic">
              {pageContent.marqueeItems.join(' · ')}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
