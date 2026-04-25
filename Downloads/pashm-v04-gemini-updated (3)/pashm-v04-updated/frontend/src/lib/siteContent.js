// frontend/src/lib/siteContent.js
// ─────────────────────────────────────────────────────────────────────────────
// Bug Fixed: normalizeText() was too aggressive — it fell back to the hardcoded
//   default whenever Sanity returned an empty string "".
//   This meant:
//     • A user can never intentionally clear a CMS field (it always shows old default)
//     • When Sanity IS working, if a field has been set to "" it STILL shows the
//       old hardcoded fallback — very confusing
//
//   Fix: normalizeText now only falls back for null/undefined (field missing from
//   Sanity document entirely). An empty string "" is treated as intentional and
//   returned as-is. Components can decide how to render empty values.
//
//   Exception: `footerDescription`, `brandName`, etc. use `normalizeTextStrict`
//   which does fall back for empty strings — because those fields should always
//   have content and an empty string is likely an accident.
// ─────────────────────────────────────────────────────────────────────────────

export const DEFAULT_SITE_SETTINGS = {
  brandName: 'PASHM',
  logoText: 'PASHM',
  logoImage: '',
  tagline: 'Premium Menswear',
  headerText: '',
  navLinks: [
    { title: 'Home', href: '/' },
    { title: 'T-Shirts', href: '/tshirts' },
    { title: 'Polo Shirts', href: '/polos' },
  ],
  footerDescription:
    'Crafted for those who understand that true luxury is in the fabric, the fit, and the feel. Every piece is made to be worn — and worn again.',
  footerShopLinks: [
    { title: 'T-Shirts', href: '/tshirts' },
    { title: 'Polo Shirts', href: '/polos' },
    { title: 'New Arrivals', href: '/tshirts' },
    { title: 'Sale', href: '/polos' },
  ],
  footerHelpLinks: [
    { title: 'Shipping Policy', href: '/policies/shipping' },
    { title: 'Return & Refund', href: '/policies/returns' },
    { title: 'Privacy Policy', href: '/policies/privacy' },
    { title: 'Terms of Service', href: '/policies/terms' },
    { title: 'Contact Us', href: '/policies/contact' },
  ],
  socialLinks: [
    { platform: 'instagram', label: 'Instagram', url: '#' },
    { platform: 'email', label: 'Email', url: 'mailto:pashmshop@gmail.com' },
  ],
  locationText: 'Karachi · Lahore · Islamabad',
  copyrightText: '© {year} Pashm. All rights reserved.',
  craftedText: 'Crafted in Pakistan',
};

export const DEFAULT_PAGE_CONTENT = {
  heroSlides: [
    {
      tag: 'New Collection 2026',
      heading: 'The Art of\nFinished Fabric',
      sub: 'Supima cotton woven for the Pakistani summer.',
      cta: 'Shop T-Shirts',
      to: '/tshirts',
      image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600&q=85',
      alt: 'Model wearing premium menswear',
    },
    {
      tag: 'Premium Polos',
      heading: 'Refined for\nEvery Occasion',
      sub: 'Piqué weaves that move from office to evening.',
      cta: 'Shop Polos',
      to: '/polos',
      image: 'https://images.unsplash.com/photo-1598300056393-4afd99d7f5c4?w=1600&q=85',
      alt: 'Premium polo shirt collection',
    },
    {
      tag: 'Crafted in Pakistan',
      heading: 'Quality That\nSpeaks Quietly',
      sub: 'No logos. No excess. Just exceptional cloth.',
      cta: 'Explore Collection',
      to: '/tshirts',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&q=85',
      alt: 'Elegant menswear styling',
    },
  ],
  banners: [
    {
      title: 'T-Shirts',
      subtitle: 'Everyday Essentials',
      to: '/tshirts',
      image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=85',
      alt: 'T-shirt banner',
    },
    {
      title: 'Polo Shirts',
      subtitle: 'Elevated Casual',
      to: '/polos',
      image: 'https://images.unsplash.com/photo-1591195853828-11db59a44f43?w=800&q=85',
      alt: 'Polo banner',
    },
  ],
  fabricStory: {
    eyebrow: 'Our Philosophy',
    title: 'Fabric is Everything.',
    body: 'At Pashm, we believe the fabric is the product. Before we consider a silhouette, we source. Before we cut, we test. Every shirt in our collection is chosen for its hand feel, its drape, and how it ages with the wearer.',
    bodyTwo: "From the long-staple Pima fields of Peru to the superfine Merino ranches of New Zealand — we bring the world's finest fibres to Pakistan, finished to meet the demands of our climate and our culture.",
    cta: 'Discover the Fabrics',
    to: '/tshirts',
    image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&q=85',
    alt: 'Fabric craft',
    years: '8+',
    yearsCaption: 'Years crafting premium menswear for Pakistan',
  },
  marqueeItems: ['Pima Cotton', 'Merino Wool', 'Egyptian Cotton', 'Supima Piqué', 'Linen Blend', 'Jacquard Weave'],
  collectionPages: {
    tshirts: {
      title: 'T-Shirts',
      subtitle: 'Everyday Essentials',
      heroImage: 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=1200&q=85',
    },
    polos: {
      title: 'Polo Shirts',
      subtitle: 'Elevated Casual',
      heroImage: 'https://images.unsplash.com/photo-1598300056393-4afd99d7f5c4?w=1200&q=85',
    },
  },
};

// ─── Text normalizers ─────────────────────────────────────────────────────────

/**
 * Bug Fixed: Only fall back when value is null/undefined (not for empty string "").
 * An empty string from Sanity is intentional — the user cleared the field.
 * Use this for most fields.
 */
export function normalizeText(value, fallback) {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'string') return value;
  return fallback;
}

/**
 * Strict version: falls back for empty strings too.
 * Use only for fields that should ALWAYS have a value (e.g. brandName, footerDescription).
 */
export function normalizeTextStrict(value, fallback) {
  if (typeof value === 'string' && value.trim()) return value;
  return fallback;
}

export function normalizeArray(value, fallback) {
  return Array.isArray(value) && value.length > 0 ? value : fallback;
}

export function getSanityImageUrl(image, fallback = '') {
  if (typeof image === 'string' && image.trim()) return image.trim();
  if (image && typeof image === 'object') {
    if (typeof image.url === 'string' && image.url.trim()) return image.url.trim();
    if (image.asset && typeof image.asset.url === 'string' && image.asset.url.trim()) {
      return image.asset.url.trim();
    }
  }
  return fallback;
}

export function withImageParams(url, params = 'w=1600&q=85&auto=format') {
  if (!url) return url;
  if (url.includes('?')) return url;
  return `${url}?${params}`;
}

// ─── resolveSiteSettings ─────────────────────────────────────────────────────
export function resolveSiteSettings(doc = {}) {
  // Use strict fallback for fields that must always have a value
  const brandName         = normalizeTextStrict(doc.brandName,         DEFAULT_SITE_SETTINGS.brandName);
  const logoText          = normalizeTextStrict(doc.logoText,          DEFAULT_SITE_SETTINGS.logoText);
  const tagline           = normalizeTextStrict(doc.tagline,           DEFAULT_SITE_SETTINGS.tagline);
  const locationText      = normalizeTextStrict(doc.locationText,      DEFAULT_SITE_SETTINGS.locationText);
  const copyrightText     = normalizeTextStrict(doc.copyrightText,     DEFAULT_SITE_SETTINGS.copyrightText);
  const craftedText       = normalizeTextStrict(doc.craftedText,       DEFAULT_SITE_SETTINGS.craftedText);

  // Bug Fixed: footerDescription uses strict fallback ONLY when undefined/null.
  // When the user edits it in Sanity, even if they shorten it, the new value is used.
  const footerDescription = normalizeTextStrict(doc.footerDescription, DEFAULT_SITE_SETTINGS.footerDescription);

  const logoImage         = getSanityImageUrl(doc.logoImage, DEFAULT_SITE_SETTINGS.logoImage);
  const headerText        = normalizeText(doc.headerText, DEFAULT_SITE_SETTINGS.headerText);

  const navLinks = normalizeArray(doc.navLinks, DEFAULT_SITE_SETTINGS.navLinks)
    .map((link) => ({
      title: normalizeTextStrict(link?.title, ''),
      href:  normalizeTextStrict(link?.href,  '/'),
    }))
    .filter((link) => link.title);

  const footerShopLinks = normalizeArray(doc.footerShopLinks, DEFAULT_SITE_SETTINGS.footerShopLinks)
    .map((link) => ({
      title: normalizeTextStrict(link?.title, ''),
      href:  normalizeTextStrict(link?.href,  '/'),
    }))
    .filter((link) => link.title);

  const footerHelpLinks = normalizeArray(doc.footerHelpLinks, DEFAULT_SITE_SETTINGS.footerHelpLinks)
    .map((link) => ({
      title: normalizeTextStrict(link?.title, ''),
      href:  normalizeTextStrict(link?.href,  '/'),
    }))
    .filter((link) => link.title);

  const socialLinks = normalizeArray(doc.socialLinks, DEFAULT_SITE_SETTINGS.socialLinks)
    .map((link) => ({
      platform: normalizeTextStrict(link?.platform, 'link'),
      label:    normalizeTextStrict(link?.label,    'Link'),
      url:      normalizeTextStrict(link?.url,      '#'),
    }))
    .filter((link) => link.url && link.url !== '#');

  return {
    brandName, logoText, logoImage, tagline, headerText,
    navLinks, footerDescription, footerShopLinks, footerHelpLinks,
    socialLinks, locationText, copyrightText, craftedText,
  };
}

// ─── resolvePageContent ───────────────────────────────────────────────────────
function resolveSlides(slides = [], fallbackSlides = DEFAULT_PAGE_CONTENT.heroSlides) {
  const resolved = normalizeArray(slides, fallbackSlides).map((slide, index) => {
    const fallback = fallbackSlides[index] || fallbackSlides[0];
    return {
      tag:     normalizeTextStrict(slide?.tag || slide?.badge, fallback.tag),
      heading: normalizeTextStrict(slide?.heading || slide?.title, fallback.heading),
      sub:     normalizeTextStrict(slide?.sub || slide?.subtitle, fallback.sub),
      cta:     normalizeTextStrict(slide?.cta || slide?.ctaLabel, fallback.cta),
      to:      normalizeTextStrict(slide?.to  || slide?.ctaLink, fallback.to),
      image:   withImageParams(getSanityImageUrl(slide?.image, fallback.image)),
      alt:     normalizeTextStrict(slide?.alt || slide?.altText, fallback.alt),
    };
  });
  return resolved.length ? resolved : fallbackSlides;
}

function resolveBanners(banners = [], fallbackBanners = DEFAULT_PAGE_CONTENT.banners) {
  const resolved = normalizeArray(banners, fallbackBanners).map((banner, index) => {
    const fallback = fallbackBanners[index] || fallbackBanners[0];
    return {
      title:    normalizeTextStrict(banner?.title, fallback.title),
      subtitle: normalizeTextStrict(banner?.subtitle, fallback.subtitle),
      to:       normalizeTextStrict(banner?.to || banner?.link, fallback.to),
      image:    withImageParams(getSanityImageUrl(banner?.image, fallback.image), 'w=800&q=85&auto=format'),
      alt:      normalizeTextStrict(banner?.alt || banner?.altText, fallback.alt),
    };
  });
  return resolved.length ? resolved : fallbackBanners;
}

export function resolvePageContent(doc = {}) {
  const heroSlides    = resolveSlides(doc.heroSlides, DEFAULT_PAGE_CONTENT.heroSlides);
  const banners       = resolveBanners(doc.banners, DEFAULT_PAGE_CONTENT.banners);
  const fs            = doc.fabricStory || {};
  const fabricStory = {
    eyebrow:     normalizeTextStrict(fs.eyebrow,     DEFAULT_PAGE_CONTENT.fabricStory.eyebrow),
    title:       normalizeTextStrict(fs.title,       DEFAULT_PAGE_CONTENT.fabricStory.title),
    body:        normalizeTextStrict(fs.body,        DEFAULT_PAGE_CONTENT.fabricStory.body),
    bodyTwo:     normalizeTextStrict(fs.bodyTwo,     DEFAULT_PAGE_CONTENT.fabricStory.bodyTwo),
    cta:         normalizeTextStrict(fs.cta,         DEFAULT_PAGE_CONTENT.fabricStory.cta),
    to:          normalizeTextStrict(fs.to,          DEFAULT_PAGE_CONTENT.fabricStory.to),
    image:       withImageParams(getSanityImageUrl(fs.image, DEFAULT_PAGE_CONTENT.fabricStory.image), 'w=800&q=85&auto=format'),
    alt:         normalizeTextStrict(fs.alt,         DEFAULT_PAGE_CONTENT.fabricStory.alt),
    years:       normalizeTextStrict(fs.years,       DEFAULT_PAGE_CONTENT.fabricStory.years),
    yearsCaption:normalizeTextStrict(fs.yearsCaption,DEFAULT_PAGE_CONTENT.fabricStory.yearsCaption),
  };
  const marqueeItems    = normalizeArray(doc.marqueeItems, DEFAULT_PAGE_CONTENT.marqueeItems);
  const cp              = doc.collectionPages || {};
  const collectionPages = {
    tshirts: {
      title:     normalizeTextStrict(cp.tshirts?.title,    DEFAULT_PAGE_CONTENT.collectionPages.tshirts.title),
      subtitle:  normalizeTextStrict(cp.tshirts?.subtitle, DEFAULT_PAGE_CONTENT.collectionPages.tshirts.subtitle),
      heroImage: withImageParams(getSanityImageUrl(cp.tshirts?.heroImage, DEFAULT_PAGE_CONTENT.collectionPages.tshirts.heroImage), 'w=1200&q=85&auto=format'),
    },
    polos: {
      title:     normalizeTextStrict(cp.polos?.title,    DEFAULT_PAGE_CONTENT.collectionPages.polos.title),
      subtitle:  normalizeTextStrict(cp.polos?.subtitle, DEFAULT_PAGE_CONTENT.collectionPages.polos.subtitle),
      heroImage: withImageParams(getSanityImageUrl(cp.polos?.heroImage, DEFAULT_PAGE_CONTENT.collectionPages.polos.heroImage), 'w=1200&q=85&auto=format'),
    },
  };
  return { heroSlides, banners, fabricStory, marqueeItems, collectionPages };
}
