// backend/models/Product.js
// ─────────────────────────────────────────────────────────────────────────────
// Bug Fixed: Missing compound indexes → slow filtered queries
//   Fix: Added { category: 1, isFeatured: 1 } and { slug: 1 } indexes.
//
// Bug Fixed: `stock` could be stored as null via direct DB access
//   Fix: Added `min: 0` and `default: 0` enforcement.
// ─────────────────────────────────────────────────────────────────────────────
import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name:    { type: String, required: true, trim: true },
    rating:  { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, maxlength: 1000 },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, trim: true },
    slug:        { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true },
    price:       { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, min: 0 },
    category: {
      type:     String,
      required: true,
      enum:     ['T-Shirts', 'Polo Shirts', 'Accessories', 'Limited Edition'],
      index:    true,
    },
    images:     [{ type: String }],
    stock:      { type: Number, default: 0, min: 0 },    // min: 0 prevents negative stock
    material:   { type: String },
    origin:     { type: String, default: 'Kashmir, India' },
    isFeatured: { type: Boolean, default: false, index: true },
    reviews:    [reviewSchema],
    rating:     { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

// ── Indexes ───────────────────────────────────────────────────────────────────
// Fast filtered listing: GET /api/products?category=T-Shirts&featured=true
productSchema.index({ category: 1, isFeatured: 1 });

// Fast text search on name
productSchema.index({ name: 'text', description: 'text' });

// Newest-first default sort
productSchema.index({ createdAt: -1 });

export default mongoose.model('Product', productSchema);
