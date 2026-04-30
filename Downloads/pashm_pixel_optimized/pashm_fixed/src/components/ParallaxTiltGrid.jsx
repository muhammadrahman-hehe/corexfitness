import { useEffect, useRef, useState } from 'react';

/**
 * ParallaxTiltGrid
 * ─────────────────────────────────────────────────────────────────────────────
 * A 3-column grid where:
 *   • Each column scrolls at an independent speed:
 *       left  → 1.2x  (moves up 20% faster than scroll)
 *       center→ 1.0x  (natural / no offset)
 *       right → 1.4x  (moves up 40% faster than scroll)
 *   • Each card gets a scroll-linked 3D X-axis tilt:
 *       entering from bottom → leans forward  (+rotateX)
 *       exiting to top       → leans back     (−rotateX)
 *
 * Props
 *   items       – array of data objects
 *   renderItem  – (item, globalIndex) => ReactNode
 *   className   – extra classes on the outer wrapper
 */

const SPEEDS = [1.2, 1.0, 1.4]; // left, center, right
const PARALLAX_FACTOR = 0.12;    // scale down raw scroll delta to a gentle drift
const MAX_TILT_DEG   = 10;       // maximum forward / backward tilt in degrees

export default function ParallaxTiltGrid({ items = [], renderItem, className = '' }) {
  const containerRef = useRef(null);
  const rafRef       = useRef(null);
  const isMobile     = useRef(false);
  const [ready, setReady] = useState(false);

  /* ── Split items into 3 columns (masonry-style distribution) ── */
  const columns = [[], [], []];
  items.forEach((item, i) => columns[i % 3].push({ item, globalIndex: i }));

  useEffect(() => {
    isMobile.current = window.innerWidth < 768;

    const onResize = () => { isMobile.current = window.innerWidth < 768; };
    window.addEventListener('resize', onResize);
    setReady(true);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const container = containerRef.current;
    if (!container) return;

    /* Grab live DOM references on every re-render */
    const getColEls  = () => container.querySelectorAll('[data-ptg-col]');
    const getCardEls = () => container.querySelectorAll('[data-ptg-card]');

    let ticking = false;

    const update = () => {
      if (isMobile.current) { ticking = false; return; }

      const scrollY = window.scrollY;
      const vh      = window.innerHeight;

      /* ── Column parallax offsets ── */
      getColEls().forEach((col, i) => {
        const speed  = SPEEDS[i] ?? 1.0;
        const offset = -scrollY * (speed - 1.0) * PARALLAX_FACTOR;
        col.style.transform = `translateY(${offset.toFixed(2)}px)`;
      });

      /* ── Per-card 3D tilt ── */
      getCardEls().forEach(card => {
        const rect       = card.getBoundingClientRect();
        const cardCenter = rect.top + rect.height * 0.5;

        /*
         * progress:  +1  → card centre is at very bottom of viewport  (entering)
         *             0  → card centre is at mid-viewport
         *            -1  → card centre is at very top of viewport      (exiting)
         */
        const progress = (cardCenter / vh - 0.5) * 2;
        const clamped  = Math.max(-1, Math.min(1, progress));
        const tiltX    = clamped * MAX_TILT_DEG;

        card.style.transform       = `perspective(1200px) rotateX(${tiltX.toFixed(2)}deg)`;
        card.style.transformOrigin = 'center center';
      });

      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        rafRef.current = requestAnimationFrame(update);
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update(); // run once on mount

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [ready, items.length]);

  /* ── Mobile: regular 2-col grid ── */
  if (typeof window !== 'undefined' && window.innerWidth < 768) {
    return (
      <div className={`grid grid-cols-2 gap-6 ${className}`}>
        {items.map((item, i) => (
          <div key={item._id || item.id || i}>
            {renderItem(item, i)}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`ptg-outer ${className}`}
    >
      {columns.map((col, colIdx) => (
        <div
          key={colIdx}
          data-ptg-col={colIdx}
          className="ptg-col"
          style={{ willChange: 'transform' }}
        >
          {col.map(({ item, globalIndex }) => (
            <div
              key={item._id || item.id || globalIndex}
              data-ptg-card
              className="ptg-card"
              style={{ willChange: 'transform' }}
            >
              {renderItem(item, globalIndex)}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
