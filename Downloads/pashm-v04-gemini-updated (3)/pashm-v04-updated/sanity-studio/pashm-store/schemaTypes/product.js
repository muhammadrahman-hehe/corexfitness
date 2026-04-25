export default {
  name: 'product',
  title: 'Product',
  type: 'document',
  fields: [
    {
      name: 'name', title: 'Product Name', type: 'string',
      validation: R => R.required(),
    },
    {
      name: 'slug', title: 'Slug (URL ID)', type: 'slug',
      options: { source: 'name', maxLength: 96 },
      validation: R => R.required(),
    },
    {
      name: 'category', title: 'Category', type: 'string',
      options: { list: [{ title: 'T-Shirts', value: 'tshirts' }, { title: 'Polo Shirts', value: 'polos' }] },
      validation: R => R.required(),
    },
    { name: 'price',         title: 'Price (PKR)',          type: 'number', validation: R => R.required().positive() },
    { name: 'originalPrice', title: 'Original Price (PKR)', type: 'number' },
    { name: 'fabric',        title: 'Fabric Description',   type: 'string' },
    { name: 'description',   title: 'Description',          type: 'text', rows: 4 },
    { name: 'badge',         title: 'Badge',                type: 'string',
      options: { list: ['Bestseller', 'New', 'Premium', 'Sale'] } },
    { name: 'inStock',       title: 'In Stock',             type: 'boolean', initialValue: true },
    { name: 'stock',         title: 'Stock Quantity',       type: 'number',  initialValue: 0 },
    { name: 'colors',        title: 'Available Colors',     type: 'array',   of: [{ type: 'string' }] },
    { name: 'sizes',         title: 'Available Sizes',      type: 'array',   of: [{ type: 'string' }] },
    { name: 'images',        title: 'Product Images',       type: 'array',   of: [{ type: 'image', options: { hotspot: true } }] },
  ],
  preview: {
    select: { title: 'name', subtitle: 'category', media: 'images.0' },
  },
};
