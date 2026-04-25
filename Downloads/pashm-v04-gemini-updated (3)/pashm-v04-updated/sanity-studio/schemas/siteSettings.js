export default {
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  fields: [
    {
      name: 'brandName',
      title: 'Brand Name',
      type: 'string',
      initialValue: 'PASHM',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'logoText',
      title: 'Logo Text',
      type: 'string',
      initialValue: 'PASHM',
      description: 'Used in the header/footer if no logo image is uploaded.',
    },
    {
      name: 'logoImage',
      title: 'Logo Image',
      type: 'image',
      options: { hotspot: true },
      description: 'Optional logo image asset. If empty, the text logo is used.',
    },
    {
      name: 'tagline',
      title: 'Tagline',
      type: 'string',
      initialValue: 'Premium Menswear',
    },
    {
      name: 'headerText',
      title: 'Header Text',
      type: 'string',
      description: 'Optional announcement or helper text for the header.',
    },
    {
      name: 'navLinks',
      title: 'Navigation Links',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'title', title: 'Label', type: 'string', validation: (Rule) => Rule.required() },
            { name: 'href', title: 'Path', type: 'string', validation: (Rule) => Rule.required() },
          ],
        },
      ],
      initialValue: [
        { title: 'Home', href: '/' },
        { title: 'T-Shirts', href: '/tshirts' },
        { title: 'Polo Shirts', href: '/polos' },
      ],
    },
    {
      name: 'footerDescription',
      title: 'Footer Description',
      type: 'text',
      rows: 4,
      initialValue:
        'Crafted for those who understand that true luxury is in the fabric, the fit, and the feel. Every piece is made to be worn — and worn again.',
    },
    {
      name: 'footerShopLinks',
      title: 'Footer Shop Links',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'title', title: 'Label', type: 'string', validation: (Rule) => Rule.required() },
            { name: 'href', title: 'Path', type: 'string', validation: (Rule) => Rule.required() },
          ],
        },
      ],
      initialValue: [
        { title: 'T-Shirts', href: '/tshirts' },
        { title: 'Polo Shirts', href: '/polos' },
        { title: 'New Arrivals', href: '/tshirts' },
        { title: 'Sale', href: '/polos' },
      ],
    },
    {
      name: 'footerHelpLinks',
      title: 'Footer Help Links',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'title', title: 'Label', type: 'string', validation: (Rule) => Rule.required() },
            { name: 'href', title: 'Path', type: 'string', validation: (Rule) => Rule.required() },
          ],
        },
      ],
      initialValue: [
        { title: 'Shipping Policy', href: '/policies/shipping' },
        { title: 'Return & Refund', href: '/policies/returns' },
        { title: 'Privacy Policy', href: '/policies/privacy' },
        { title: 'Terms of Service', href: '/policies/terms' },
        { title: 'Contact Us', href: '/policies/contact' },
      ],
    },
    {
      name: 'socialLinks',
      title: 'Social Links',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'platform', title: 'Platform', type: 'string', initialValue: 'instagram' },
            { name: 'label', title: 'Label', type: 'string', validation: (Rule) => Rule.required() },
            { name: 'url', title: 'URL', type: 'url', validation: (Rule) => Rule.required() },
          ],
        },
      ],
      initialValue: [
        { platform: 'instagram', label: 'Instagram', url: '#' },
        { platform: 'email', label: 'Email', url: 'mailto:pashmshop@gmail.com' },
      ],
    },
    {
      name: 'locationText',
      title: 'Location Text',
      type: 'string',
      initialValue: 'Karachi · Lahore · Islamabad',
    },
    {
      name: 'copyrightText',
      title: 'Copyright Text',
      type: 'string',
      initialValue: '© {year} Pashm. All rights reserved.',
    },
    {
      name: 'craftedText',
      title: 'Crafted Text',
      type: 'string',
      initialValue: 'Crafted in Pakistan',
    },
  ],
  preview: {
    prepare() {
      return { title: 'Site Settings', subtitle: 'Singleton global settings' };
    },
  },
};
