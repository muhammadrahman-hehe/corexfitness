export default {
  name: 'pageContent',
  title: 'Page Content',
  type: 'document',
  fields: [
    {
      name: 'heroSlides',
      title: 'Hero Slides',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'tag', title: 'Badge / Tag', type: 'string', validation: (Rule) => Rule.required() },
            { name: 'heading', title: 'Heading', type: 'string', validation: (Rule) => Rule.required() },
            { name: 'sub', title: 'Subtitle', type: 'string', validation: (Rule) => Rule.required() },
            { name: 'cta', title: 'CTA Label', type: 'string', validation: (Rule) => Rule.required() },
            { name: 'to', title: 'CTA Link', type: 'string', validation: (Rule) => Rule.required() },
            { name: 'alt', title: 'Image Alt Text', type: 'string' },
            { name: 'image', title: 'Hero Image', type: 'image', options: { hotspot: true }, validation: (Rule) => Rule.required() },
          ],
          preview: {
            select: { title: 'heading', subtitle: 'tag', media: 'image' },
          },
        },
      ],
      initialValue: [
        {
          tag: 'New Collection 2026',
          heading: 'The Art of\nFinished Fabric',
          sub: 'Supima cotton woven for the Pakistani summer.',
          cta: 'Shop T-Shirts',
          to: '/tshirts',
          alt: 'Model wearing premium menswear',
        },
        {
          tag: 'Premium Polos',
          heading: 'Refined for\nEvery Occasion',
          sub: 'Piqué weaves that move from office to evening.',
          cta: 'Shop Polos',
          to: '/polos',
          alt: 'Premium polo shirt collection',
        },
        {
          tag: 'Crafted in Pakistan',
          heading: 'Quality That\nSpeaks Quietly',
          sub: 'No logos. No excess. Just exceptional cloth.',
          cta: 'Explore Collection',
          to: '/tshirts',
          alt: 'Elegant menswear styling',
        },
      ],
    },
    {
      name: 'banners',
      title: 'Category Banners',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'title', title: 'Title', type: 'string', validation: (Rule) => Rule.required() },
            { name: 'subtitle', title: 'Subtitle', type: 'string', validation: (Rule) => Rule.required() },
            { name: 'to', title: 'Link', type: 'string', validation: (Rule) => Rule.required() },
            { name: 'alt', title: 'Image Alt Text', type: 'string' },
            { name: 'image', title: 'Banner Image', type: 'image', options: { hotspot: true }, validation: (Rule) => Rule.required() },
          ],
          preview: {
            select: { title: 'title', subtitle: 'subtitle', media: 'image' },
          },
        },
      ],
      initialValue: [
        {
          title: 'T-Shirts',
          subtitle: 'Everyday Essentials',
          to: '/tshirts',
          alt: 'T-shirt banner',
        },
        {
          title: 'Polo Shirts',
          subtitle: 'Elevated Casual',
          to: '/polos',
          alt: 'Polo banner',
        },
      ],
    },
    {
      name: 'fabricStory',
      title: 'Fabric Story',
      type: 'object',
      fields: [
        { name: 'eyebrow', title: 'Eyebrow', type: 'string', initialValue: 'Our Philosophy' },
        { name: 'title', title: 'Title', type: 'string', initialValue: 'Fabric is Everything.' },
        { name: 'body', title: 'Body Text 1', type: 'text', rows: 4 },
        { name: 'bodyTwo', title: 'Body Text 2', type: 'text', rows: 4 },
        { name: 'cta', title: 'CTA Label', type: 'string', initialValue: 'Discover the Fabrics' },
        { name: 'to', title: 'CTA Link', type: 'string', initialValue: '/tshirts' },
        { name: 'alt', title: 'Image Alt Text', type: 'string', initialValue: 'Fabric craft' },
        { name: 'years', title: 'Years Stat', type: 'string', initialValue: '8+' },
        { name: 'yearsCaption', title: 'Years Caption', type: 'string', initialValue: 'Years crafting premium menswear for Pakistan' },
        { name: 'image', title: 'Fabric Story Image', type: 'image', options: { hotspot: true } },
      ],
    },
    {
      name: 'marqueeItems',
      title: 'Marquee Items',
      type: 'array',
      of: [{ type: 'string' }],
      initialValue: ['Pima Cotton', 'Merino Wool', 'Egyptian Cotton', 'Supima Piqué', 'Linen Blend', 'Jacquard Weave'],
    },
    {
      name: 'collectionPages',
      title: 'Collection Page Heroes',
      type: 'object',
      fields: [
        {
          name: 'tshirts',
          title: 'T-Shirts Page',
          type: 'object',
          fields: [
            { name: 'title', title: 'Title', type: 'string', initialValue: 'T-Shirts' },
            { name: 'subtitle', title: 'Subtitle', type: 'string', initialValue: 'Everyday Essentials' },
            { name: 'heroImage', title: 'Hero Image', type: 'image', options: { hotspot: true } },
          ],
        },
        {
          name: 'polos',
          title: 'Polo Shirts Page',
          type: 'object',
          fields: [
            { name: 'title', title: 'Title', type: 'string', initialValue: 'Polo Shirts' },
            { name: 'subtitle', title: 'Subtitle', type: 'string', initialValue: 'Elevated Casual' },
            { name: 'heroImage', title: 'Hero Image', type: 'image', options: { hotspot: true } },
          ],
        },
      ],
    },
  ],
  preview: {
    prepare() {
      return { title: 'Page Content', subtitle: 'Singleton content for hero banners and page sections' };
    },
  },
};
