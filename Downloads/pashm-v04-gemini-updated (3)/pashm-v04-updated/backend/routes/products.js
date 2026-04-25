// backend/routes/products.js
// ─────────────────────────────────────────────────────────────────────────────
// Bug Fixed: ReDoS via unsanitized regex in search
//   Fix: `escapeRegex()` helper escapes special regex characters before
//        passing user input to MongoDB $regex operator.
//
// Bug Fixed: No page/limit validation → `page=-1` or `limit=0` causes issues
//   Fix: Clamp page ≥ 1, limit between 1 and 50.
// ─────────────────────────────────────────────────────────────────────────────
import { Router } from 'express';
import Product from '../models/Product.js';

const router = Router();

/**
 * Escape special regex characters to prevent ReDoS attacks.
 * Example: "(((a+)+)+)" → "\(\(\(a\+\)\+\)\+\)"
 */
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/products — with optional ?category=&search=&featured=true&page=&limit=
router.get('/', async (req, res) => {
  try {
    let { category, search, featured, page = 1, limit = 12 } = req.query;

    // Bug Fixed: Clamp & validate pagination params
    page  = Math.max(1, parseInt(page, 10)  || 1);
    limit = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));

    const query = {};

    if (category && typeof category === 'string') {
      query.category = category;
    }
    if (featured === 'true') {
      query.isFeatured = true;
    }
    if (search && typeof search === 'string') {
      // Bug Fixed: Escape regex to prevent ReDoS
      query.name = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    const skip = (page - 1) * limit;
    const [products, total] = await Promise.all([
      Product.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Product.countDocuments(query),
    ]);

    res.json({
      products,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/products/:id — also accepts slug
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Distinguish ObjectId from slug — only valid 24-char hex is treated as ObjectId
    const product = /^[0-9a-fA-F]{24}$/.test(id)
      ? await Product.findById(id)
      : await Product.findOne({ slug: id });

    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
