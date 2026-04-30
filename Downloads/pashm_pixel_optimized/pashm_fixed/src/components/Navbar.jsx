import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X, Search } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { withImageParams } from '../lib/siteContent.js';
import { pixelNavClick, pixelSearch, pixelCartOpen } from '../lib/pixel.js';

export default function Navbar() {
  const [scrolled,    setScrolled]    = useState(false);
  const [menuOpen,    setMenuOpen]    = useState(false);
  const [searchOpen,  setSearchOpen]  = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);
  const navigate = useNavigate();

  const { totalItems, setIsOpen } = useCart();
  const { siteSettings } = useSiteContent();
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location]);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    } else {
      setSearchQuery('');
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setSearchOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    // ── Meta Pixel: Search ──────────────────────────────────────────────────
    pixelSearch(q);
    setSearchOpen(false);
    navigate(`/tshirts?q=${encodeURIComponent(q)}`);
  };

  const handleCartOpen = () => {
    // ── Meta Pixel: CartOpen (custom) ───────────────────────────────────────
    pixelCartOpen();
    setIsOpen(true);
  };

  const navBg = isHome && !scrolled
    ? 'bg-black/55 backdrop-blur-sm border-b border-white/10'
    : 'bg-cream/98 backdrop-blur-md border-b border-pashm/10 shadow-luxury';

  const textColor      = isHome && !scrolled ? 'text-white' : 'text-pashm';
  const mutedTextColor = isHome && !scrolled ? 'text-white/80' : 'text-pashm-muted';

  const links = (siteSettings.navLinks && siteSettings.navLinks.length > 0)
    ? siteSettings.navLinks
    : [
        { title: 'Home',        href: '/' },
        { title: 'T-Shirts',    href: '/tshirts' },
        { title: 'Polo Shirts', href: '/polos' },
      ];

  const brandLabel = siteSettings.logoText || siteSettings.brandName || 'PASHM';
  const brandImage = siteSettings.logoImage
    ? withImageParams(siteSettings.logoImage, 'w=220&q=85&auto=format')
    : '';

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-30 transition-all duration-400 ${navBg}`}>
        <nav
          className="max-w-7xl mx-auto px-6 sm:px-10 flex items-center justify-between"
          style={{ height: '72px' }}
        >
          {/* Logo */}
          <Link
            to="/"
            className={`flex items-center font-display text-2xl md:text-3xl tracking-[0.18em] font-light transition-colors duration-300 ${textColor}`}
          >
            {brandImage ? (
              <img src={brandImage} alt={brandLabel} className="h-9 md:h-10 w-auto object-contain" />
            ) : (
              brandLabel
            )}
          </Link>

          {/* Desktop nav */}
          <ul className="hidden md:flex items-center gap-10">
            {links.map(({ href, title }) => (
              <li key={href}>
                <NavLink
                  to={href}
                  end={href === '/'}
                  onClick={() => pixelNavClick(title)}
                  className={({ isActive }) =>
                    `nav-link text-sm tracking-widest uppercase font-sans font-medium transition-colors duration-200 ${
                      isActive
                        ? `${textColor}`
                        : `${mutedTextColor} hover:${textColor}`
                    }`
                  }
                >
                  {title}
                </NavLink>
              </li>
            ))}
          </ul>

          {/* Right icons */}
          <div className="flex items-center gap-5">
            <button
              onClick={() => setSearchOpen(true)}
              className={`hidden md:flex items-center transition-colors ${mutedTextColor} hover:${textColor}`}
              aria-label="Search products"
            >
              <Search size={20} strokeWidth={1.5} />
            </button>

            {/* Cart — fires CartOpen pixel event */}
            <button
              onClick={handleCartOpen}
              className={`relative flex items-center gap-1.5 transition-colors ${mutedTextColor}`}
              aria-label="Open cart"
            >
              <ShoppingBag size={22} strokeWidth={1.5} />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 w-5 h-5 bg-pashm text-white text-[10px] font-sans font-medium rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className={`md:hidden transition-colors ${textColor}`}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X size={24} strokeWidth={1.5} /> : <Menu size={24} strokeWidth={1.5} />}
            </button>
          </div>
        </nav>

        {/* Mobile menu */}
        <div
          className={`md:hidden bg-white border-t border-gray-100 overflow-hidden transition-all duration-300 ${
            menuOpen ? 'max-h-60' : 'max-h-0'
          }`}
        >
          <div className="px-6 py-6 space-y-5">
            {links.map(({ href, title }) => (
              <NavLink
                key={href}
                to={href}
                end={href === '/'}
                onClick={() => pixelNavClick(title)}
                className={({ isActive }) =>
                  `block text-sm tracking-widest uppercase font-sans transition-colors ${
                    isActive ? 'text-pashm font-medium' : 'text-pashm-muted'
                  }`
                }
              >
                {title}
              </NavLink>
            ))}
          </div>
        </div>
      </header>

      {/* ── Search overlay ─────────────────────────────────────────────────── */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-6"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
          onClick={(e) => { if (e.target === e.currentTarget) setSearchOpen(false); }}
        >
          <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden">
            <form onSubmit={handleSearch} className="flex items-center px-5 py-4 gap-3">
              <Search size={20} strokeWidth={1.5} className="text-pashm-muted flex-shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products…"
                className="flex-1 text-pashm font-sans text-base outline-none placeholder:text-pashm-muted/50 bg-transparent"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-pashm-muted hover:text-pashm transition-colors"
                aria-label="Close search"
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            </form>
            <div className="border-t border-gray-100 px-5 py-3 flex gap-4">
              <button
                type="button"
                onClick={() => {
                  pixelNavClick('T-Shirts');
                  navigate('/tshirts' + (searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : ''));
                  setSearchOpen(false);
                }}
                className="text-xs tracking-widest uppercase font-sans text-pashm-muted hover:text-pashm transition-colors"
              >
                T-Shirts
              </button>
              <button
                type="button"
                onClick={() => {
                  pixelNavClick('Polo Shirts');
                  navigate('/polos' + (searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : ''));
                  setSearchOpen(false);
                }}
                className="text-xs tracking-widest uppercase font-sans text-pashm-muted hover:text-pashm transition-colors"
              >
                Polo Shirts
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
