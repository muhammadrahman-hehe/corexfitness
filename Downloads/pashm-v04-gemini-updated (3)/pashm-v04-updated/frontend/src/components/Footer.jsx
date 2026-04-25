import { Link } from 'react-router-dom';
import { Instagram, Mail, MapPin, Sparkles } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { withImageParams } from '../lib/siteContent.js';

export default function Footer() {
  const { siteSettings } = useSiteContent();
  const brandLabel = siteSettings.logoText || siteSettings.brandName || 'PASHM';
  const brandImage = siteSettings.logoImage ? withImageParams(siteSettings.logoImage, 'w=240&q=85&auto=format') : '';
  const shopLinks = (siteSettings.footerShopLinks && siteSettings.footerShopLinks.length > 0)
    ? siteSettings.footerShopLinks
    : [['T-Shirts', '/tshirts'], ['Polo Shirts', '/polos'], ['New Arrivals', '/tshirts'], ['Sale', '/polos']].map(([title, href]) => ({ title, href }));
  const helpLinks = (siteSettings.footerHelpLinks && siteSettings.footerHelpLinks.length > 0)
    ? siteSettings.footerHelpLinks
    : [
        ['Shipping Policy',  '/policies/shipping'],
        ['Return & Refund',  '/policies/returns'],
        ['Privacy Policy',   '/policies/privacy'],
        ['Terms of Service', '/policies/terms'],
        ['Contact Us',       '/policies/contact'],
      ].map(([title, href]) => ({ title, href }));
  const socialLinks = siteSettings.socialLinks && siteSettings.socialLinks.length > 0
    ? siteSettings.socialLinks
    : [
        { platform: 'instagram', label: 'Instagram', url: '#' },
        { platform: 'email', label: 'Email', url: 'mailto:pashmshop@gmail.com' },
      ];

  return (
    <footer className="mt-24" style={{ background: 'linear-gradient(180deg, #1A3D2B 0%, #0F2519 100%)' }}>
      {/* Gold top border */}
      <div className="h-0.5 bg-gradient-to-r from-transparent via-gold to-transparent" />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">

          {/* Brand */}
          <div className="md:col-span-2">
            {brandImage ? (
              <img src={brandImage} alt={brandLabel} className="h-10 w-auto object-contain mb-2" />
            ) : (
              <p className="font-display text-3xl text-cream tracking-[0.2em] font-light mb-1">{brandLabel}</p>
            )}
            <div className="flex items-center gap-2 mb-4">
              <Sparkles size={10} className="text-gold" />
              <p className="text-xs tracking-widest text-gold/70 uppercase font-sans">{siteSettings.tagline}</p>
            </div>
            <p className="font-sans text-sm leading-relaxed text-cream/50 max-w-xs">
              {siteSettings.footerDescription}
            </p>
            <div className="flex gap-4 mt-6">
              {socialLinks.map((social) => (
                <a key={`${social.platform}-${social.url}`} href={social.url} className="w-9 h-9 border border-gold/30 flex items-center justify-center text-gold/50 hover:text-gold hover:border-gold transition-colors duration-300" aria-label={social.label}>
                  {social.platform === 'instagram' ? (
                    <Instagram size={16} strokeWidth={1.5} />
                  ) : (
                    <Mail size={16} strokeWidth={1.5} />
                  )}
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <p className="text-xs tracking-widest uppercase text-gold/60 font-sans mb-5 font-medium">Shop</p>
            <ul className="space-y-3">
              {shopLinks.map(({ title, href }) => (
                <li key={title}>
                  <Link to={href} className="font-sans text-sm text-cream/50 hover:text-gold transition-colors duration-200 flex items-center gap-2 group">
                    <span className="w-0 group-hover:w-3 h-px bg-gold transition-all duration-300" />
                    {title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <p className="text-xs tracking-widest uppercase text-gold/60 font-sans mb-5 font-medium">Help</p>
            <ul className="space-y-3">
              {helpLinks.map(({ title, href }) => (
                <li key={title}>
                  <Link to={href} className="font-sans text-sm text-cream/50 hover:text-gold transition-colors duration-200 flex items-center gap-2 group">
                    <span className="w-0 group-hover:w-3 h-px bg-gold transition-all duration-300" />
                    {title}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-start gap-2 text-cream/40">
              <MapPin size={13} className="shrink-0 mt-0.5 text-gold/40" strokeWidth={1.5} />
              <p className="font-sans text-xs leading-relaxed">{siteSettings.locationText}</p>
            </div>
          </div>
        </div>

        <div className="border-t border-gold/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-sans text-xs text-cream/25">{siteSettings.copyrightText.replace('{year}', new Date().getFullYear())}</p>
          <p className="font-sans text-xs text-gold/40 tracking-widest uppercase">{siteSettings.craftedText}</p>
        </div>
      </div>
    </footer>
  );
}
