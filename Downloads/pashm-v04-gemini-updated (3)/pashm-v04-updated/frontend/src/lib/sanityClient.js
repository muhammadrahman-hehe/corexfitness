// frontend/src/lib/sanityClient.js
// ─────────────────────────────────────────────────────────────────────────────
// Bug Fixed #1: `useCdn: true` — CDN caches responses; edits in Sanity Studio
//   could take minutes to appear on the site.
//   Fix: `useCdn: false` so every fetch goes directly to the Sanity API and
//   always returns the latest published content immediately after saving.
//
// Bug Fixed #2: Invalid token sent on every read request.
//   VITE_SANITY_TOKEN="PASTE_YOUR_SANITY_TOKEN_HERE" (placeholder) was being
//   sent as an Authorization header. Sanity rejects unrecognised tokens even
//   for public content, causing silent fallback to hardcoded JS defaults.
//   Fix: READ client has NO token. Only WRITE client uses a token (and only
//   when the token is a real non-placeholder value).
// ─────────────────────────────────────────────────────────────────────────────
import { createClient } from '@sanity/client';

const PROJECT_ID = import.meta.env.VITE_SANITY_PROJECT_ID || '';
const DATASET    = import.meta.env.VITE_SANITY_DATASET    || 'production';
const RAW_TOKEN  = import.meta.env.VITE_SANITY_TOKEN      || '';

// Only treat the token as valid if it's a real token, not the placeholder
const VALID_TOKEN =
  RAW_TOKEN &&
  RAW_TOKEN !== 'PASTE_YOUR_SANITY_TOKEN_HERE' &&
  RAW_TOKEN.length > 20
    ? RAW_TOKEN
    : undefined;

// ── READ client — no token, no CDN cache ─────────────────────────────────────
// This is the only client used for fetching site settings, products, page content.
// useCdn: false guarantees changes in Sanity Studio appear immediately.
export const sanityClient = createClient({
  projectId:   PROJECT_ID,
  dataset:     DATASET,
  apiVersion:  '2024-01-01',
  useCdn:      false,        // KEY FIX: never serve stale CDN content
  perspective: 'published',  // only show published docs (not draft previews)
});

// ── WRITE client — only used if a real token is configured ───────────────────
// In production, Sanity order writes go through the backend proxy instead.
export const sanityWriteClient = VALID_TOKEN
  ? createClient({
      projectId:  PROJECT_ID,
      dataset:    DATASET,
      apiVersion: '2024-01-01',
      useCdn:     false,
      token:      VALID_TOKEN,
    })
  : null;

// ─── Global content queries ───────────────────────────────────────────────────
export const SITE_SETTINGS_QUERY = `
  *[_type == "siteSettings"][0]{
    _id,
    brandName,
    logoText,
    "logoImage": logoImage{asset->{url, metadata{dimensions}}},
    tagline,
    headerText,
    navLinks[]{title, href},
    footerDescription,
    footerShopLinks[]{title, href},
    footerHelpLinks[]{title, href},
    socialLinks[]{platform, label, url},
    locationText,
    copyrightText,
    craftedText,
  }
`;

export const PAGE_CONTENT_QUERY = `
  *[_type == "pageContent"][0]{
    _id,
    heroSlides[]{
      tag, badge, heading, title, sub, subtitle,
      cta, ctaLabel, to, ctaLink, alt, altText,
      "image": image{asset->{url, metadata{dimensions}}}
    },
    banners[]{
      title, subtitle, to, link, alt, altText,
      "image": image{asset->{url, metadata{dimensions}}}
    },
    fabricStory{
      eyebrow, title, body, bodyTwo, cta, to, alt, years, yearsCaption,
      "image": image{asset->{url, metadata{dimensions}}}
    },
    marqueeItems,
    collectionPages{
      tshirts{
        title, subtitle,
        "heroImage": heroImage{asset->{url, metadata{dimensions}}}
      },
      polos{
        title, subtitle,
        "heroImage": heroImage{asset->{url, metadata{dimensions}}}
      }
    }
  }
`;

export const ALL_PRODUCTS_QUERY = `
  *[_type == "product"] | order(_createdAt desc) {
    _id, "id": slug.current, name, category, price, originalPrice,
    fabric, description, colors, sizes, badge, inStock, stock,
    "images": images[].asset->url,
  }
`;

export const TSHIRTS_QUERY = `
  *[_type == "product" && category == "tshirts"] | order(_createdAt desc) {
    _id, "id": slug.current, name, category, price, originalPrice,
    fabric, description, colors, sizes, badge, inStock, stock,
    "images": images[].asset->url,
  }
`;

export const POLOS_QUERY = `
  *[_type == "product" && category == "polos"] | order(_createdAt desc) {
    _id, "id": slug.current, name, category, price, originalPrice,
    fabric, description, colors, sizes, badge, inStock, stock,
    "images": images[].asset->url,
  }
`;

export const PRODUCT_BY_ID_QUERY = (id) => `
  *[_type == "product" && slug.current == "${id}"][0] {
    _id, "id": slug.current, name, category, price, originalPrice,
    fabric, description, colors, sizes, badge, inStock, stock,
    "images": images[].asset->url,
  }
`;
