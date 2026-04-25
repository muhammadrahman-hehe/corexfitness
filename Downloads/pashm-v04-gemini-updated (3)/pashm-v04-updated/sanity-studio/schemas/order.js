export default {
  name: 'order',
  title: 'Order',
  type: 'document',
  readOnly: true,
  fields: [
    { name: 'orderId',      title: 'Order ID',       type: 'string' },
    { name: 'customerName', title: 'Customer Name',  type: 'string' },
    { name: 'email',        title: 'Email',          type: 'string' },
    { name: 'phone',        title: 'Phone',          type: 'string' },
    { name: 'city',         title: 'City',           type: 'string' },
    { name: 'address',      title: 'Address',        type: 'string' },
    { name: 'postalCode',   title: 'Postal Code',    type: 'string' },
    { name: 'notes',        title: 'Delivery Notes', type: 'text' },
    {
      name: 'items', title: 'Items Ordered', type: 'array',
      of: [{
        type: 'object',
        fields: [
          { name: 'productId', title: 'Product ID',   type: 'string' },
          { name: 'name',      title: 'Product Name', type: 'string' },
          { name: 'size',      title: 'Size',         type: 'string' },
          { name: 'color',     title: 'Color',        type: 'string' },
          { name: 'qty',       title: 'Quantity',     type: 'number' },
          { name: 'price',     title: 'Price (PKR)',  type: 'number' },
        ],
      }],
    },
    { name: 'totalAmount', title: 'Total Amount (PKR)', type: 'number' },
    { name: 'shipping',    title: 'Shipping (PKR)',     type: 'number' },
    {
      name: 'status', title: 'Order Status', type: 'string',
      options: {
        list: [
          { title: '🕐 Pending',   value: 'pending'   },
          { title: '📦 Confirmed', value: 'confirmed' },
          { title: '🚚 Shipped',   value: 'shipped'   },
          { title: '✅ Delivered', value: 'delivered' },
          { title: '❌ Cancelled', value: 'cancelled' },
        ],
      },
      initialValue: 'pending',
    },
    { name: 'orderedAt', title: 'Ordered At', type: 'datetime' },
  ],
  preview: {
    select: { title: 'orderId', subtitle: 'customerName', description: 'status' },
    prepare({ title, subtitle, description }) {
      const statusEmoji = { pending: '🕐', confirmed: '📦', shipped: '🚚', delivered: '✅', cancelled: '❌' };
      return { title, subtitle: `${subtitle} — ${statusEmoji[description] || ''} ${description}` };
    },
  },
};
