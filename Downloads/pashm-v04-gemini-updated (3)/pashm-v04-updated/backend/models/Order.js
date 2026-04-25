// backend/models/Order.js
// ─────────────────────────────────────────────────────────────────────────────
// Bug Fixed #1: No idempotency key → duplicate orders on double-submit
//   Fix: Added `clientOrderId` (unique sparse index) — frontend sends a UUID,
//        duplicate POST returns the existing order instead of creating a new one.
//
// Bug Fixed #2: No compound indexes → slow queries for GET /api/orders/my
//   Fix: Added `{ user: 1, createdAt: -1 }` compound index.
//
// Bug Fixed #3: Status transitions not enforced at DB level
//   Fix: Added `statusHistory` array to track all transitions for audit.
// ─────────────────────────────────────────────────────────────────────────────
import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name:     { type: String, required: true },
  image:    { type: String, default: '' },
  price:    { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 1 },
});

// Valid status transitions — enforced in the route layer
export const VALID_TRANSITIONS = {
  pending:   ['confirmed', 'cancelled'],
  confirmed: ['shipped',   'cancelled'],
  shipped:   ['delivered'],
  delivered: [],
  cancelled: [],
};

const orderSchema = new mongoose.Schema(
  {
    // ── Idempotency key sent by the client (UUID v4) ──────────────────────────
    clientOrderId: {
      type:   String,
      unique: true,
      sparse: true, // null values don't conflict
    },

    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // optional (guest)

    items: {
      type:     [orderItemSchema],
      validate: { validator: (v) => v.length > 0, message: 'Order must have at least one item' },
    },

    shippingAddress: {
      fullName:   { type: String, required: true, trim: true },
      email:      { type: String, required: true, trim: true, lowercase: true },
      phone:      { type: String, required: true, trim: true },
      address:    { type: String, required: true, trim: true },
      city:       { type: String, required: true, trim: true },
      postalCode: { type: String, default: '',   trim: true },
      country:    { type: String, required: true, trim: true, default: 'Pakistan' },
    },

    subtotal:      { type: Number, required: true, min: 0 },
    shippingPrice: { type: Number, default:  0,   min: 0 },
    totalPrice:    { type: Number, required: true, min: 0 },

    status: {
      type:    String,
      enum:    ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },

    // Audit trail for status changes
    statusHistory: [
      {
        status:    { type: String },
        changedAt: { type: Date, default: Date.now },
        changedBy: { type: String, default: 'system' },
      },
    ],

    paymentMethod: { type: String, default: 'COD', enum: ['COD'] },
    isPaid:        { type: Boolean, default: false },
    notes:         { type: String, maxlength: 500, default: '' },
  },
  { timestamps: true }
);

// ── Indexes ───────────────────────────────────────────────────────────────────
// Fast lookup for GET /api/orders/my (user's order history, newest first)
orderSchema.index({ user: 1, createdAt: -1 });

// Fast lookup by status for admin dashboards
orderSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Order', orderSchema);
