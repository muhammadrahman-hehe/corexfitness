import { createClient } from '@sanity/client';

const projectId = process.env.SANITY_PROJECT_ID || 'f7essvn6';
const dataset = process.env.SANITY_DATASET || 'production';
const token = process.env.SANITY_AUTH_TOKEN;

if (!token) {
  console.error('Missing SANITY_AUTH_TOKEN. Create a token with write permissions before running this script.');
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  token,
  apiVersion: '2024-01-01',
  useCdn: false,
});

const DEFAULT_SITE_SETTINGS = {
  _id: 'siteSettings',
  _type: 'siteSettings',
  brandName: 'PASHM',
  logoText: 'PASHM',
  tagline: 'Premium Menswear',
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

const DEFAULT_PAGE_CONTENT = {
  _id: 'pageContent',
  _type: 'pageContent',
  heroSlides: [
    {
      tag: 'New Collection 2026',
      heading: 'The Art of\nFinished Fabric',
      sub: 'Supima cotton woven for the Pakistani summer.',
      cta: 'Shop T-Shirts',
      to: '/tshirts',
      alt: 'Model wearing premium menswear',
      image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600&q=85',
    },
    {
      tag: 'Premium Polos',
      heading: 'Refined for\nEvery Occasion',
      sub: 'Piqué weaves that move from office to evening.',
      cta: 'Shop Polos',
      to: '/polos',
      alt: 'Premium polo shirt collection',
      image: 'https://images.unsplash.com/photo-1598300056393-4afd99d7f5c4?w=1600&q=85',
    },
    {
      tag: 'Crafted in Pakistan',
      heading: 'Quality That\nSpeaks Quietly',
      sub: 'No logos. No excess. Just exceptional cloth.',
      cta: 'Explore Collection',
      to: '/tshirts',
      alt: 'Elegant menswear styling',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&q=85',
    },
  ],
  banners: [
    {
      title: 'T-Shirts',
      subtitle: 'Everyday Essentials',
      to: '/tshirts',
      alt: 'T-shirt banner',
      image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=85',
    },
    {
      title: 'Polo Shirts',
      subtitle: 'Elevated Casual',
      to: '/polos',
      alt: 'Polo banner',
      image: 'https://images.unsplash.com/photo-1591195853828-11db59a44f43?w=800&q=85',
    },
  ],
  fabricStory: {
    eyebrow: 'Our Philosophy',
    title: 'Fabric is Everything.',
    body: 'At Pashm, we believe the fabric is the product. Before we consider a silhouette, we source. Before we cut, we test. Every shirt in our collection is chosen for its hand feel, its drape, and how it ages with the wearer.',
    bodyTwo: "From the long-staple Pima fields of Peru to the superfine Merino ranches of New Zealand — we bring the world's finest fibres to Pakistan, finished to meet the demands of our climate and our culture.",
    cta: 'Discover the Fabrics',
    to: '/tshirts',
    alt: 'Fabric craft',
    years: '8+',
    yearsCaption: 'Years crafting premium menswear for Pakistan',
    image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&q=85',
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

async function uploadImage(url, filename) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to download ${url}: ${response.status} ${response.statusText}`);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  return client.assets.upload('image', buffer, { filename });
}

function imageAssetRef(asset) {
  return { _type: 'image', asset: { _type: 'reference', _ref: asset._id } };
}

async function main() {
  console.log('Seeding site settings and page content...');

  const siteSettings = { ...DEFAULT_SITE_SETTINGS };
  const pageContent = { ...DEFAULT_PAGE_CONTENT, heroSlides: [], banners: [], fabricStory: { ...DEFAULT_PAGE_CONTENT.fabricStory }, collectionPages: { ...DEFAULT_PAGE_CONTENT.collectionPages } };

  const heroAssets = [];
  for (let i = 0; i < DEFAULT_PAGE_CONTENT.heroSlides.length; i += 1) {
    const slide = DEFAULT_PAGE_CONTENT.heroSlides[i];
    const asset = await uploadImage(slide.image, `hero-${i + 1}.jpg`);
    heroAssets.push({ ...slide, image: imageAssetRef(asset) });
  }
  pageContent.heroSlides = heroAssets;

  const bannerAssets = [];
  for (let i = 0; i < DEFAULT_PAGE_CONTENT.banners.length; i += 1) {
    const banner = DEFAULT_PAGE_CONTENT.banners[i];
    const asset = await uploadImage(banner.image, `banner-${i + 1}.jpg`);
    bannerAssets.push({ ...banner, image: imageAssetRef(asset) });
  }
  pageContent.banners = bannerAssets;

  const fabricAsset = await uploadImage(DEFAULT_PAGE_CONTENT.fabricStory.image, 'fabric-story.jpg');
  pageContent.fabricStory.image = imageAssetRef(fabricAsset);

  const tshirtAsset = await uploadImage(DEFAULT_PAGE_CONTENT.collectionPages.tshirts.heroImage, 'tshirts-hero.jpg');
  const poloAsset = await uploadImage(DEFAULT_PAGE_CONTENT.collectionPages.polos.heroImage, 'polos-hero.jpg');
  pageContent.collectionPages = {
    tshirts: { ...DEFAULT_PAGE_CONTENT.collectionPages.tshirts, heroImage: imageAssetRef(tshirtAsset) },
    polos: { ...DEFAULT_PAGE_CONTENT.collectionPages.polos, heroImage: imageAssetRef(poloAsset) },
  };

  await client.createOrReplace(siteSettings);
  await client.createOrReplace(pageContent);

  console.log('Done. Open the Studio and the singleton docs will be populated.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
