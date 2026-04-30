import assert from 'node:assert/strict';
import { resolvePageContent, resolveSiteSettings, DEFAULT_PAGE_CONTENT, DEFAULT_SITE_SETTINGS } from '../src/lib/siteContent.js';

const site = resolveSiteSettings({
  brandName: 'Custom Brand',
  navLinks: [{ title: 'Shop', href: '/shop' }],
  socialLinks: [],
});
assert.equal(site.brandName, 'Custom Brand');
assert.equal(site.logoText, DEFAULT_SITE_SETTINGS.logoText);
assert.equal(site.navLinks[0].title, 'Shop');
assert.equal(site.footerDescription, DEFAULT_SITE_SETTINGS.footerDescription);

const page = resolvePageContent({
  heroSlides: [{ heading: 'Hello', sub: 'World', cta: 'Go', to: '/go', image: '', tag: 'Tag' }],
  banners: [],
  marqueeItems: [],
});
assert.equal(page.heroSlides[0].heading, 'Hello');
assert.equal(page.heroSlides[0].image.includes('https://images.unsplash.com'), true);
assert.equal(page.banners.length, DEFAULT_PAGE_CONTENT.banners.length);
assert.equal(page.marqueeItems.length, DEFAULT_PAGE_CONTENT.marqueeItems.length);

console.log('Smoke tests passed.');
