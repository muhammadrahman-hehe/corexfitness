// backend/tests/products.test.js
// ─────────────────────────────────────────────────────────────────────────────
import request  from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app      from '../server.js';
import Product  from '../models/Product.js';

let mongoServer;

const sampleProducts = [
  {
    name: 'Kashmir Heritage Tee',
    slug: 'kashmir-heritage-tee',
    description: 'Premium Kashmiri cotton t-shirt',
    price: 2500,
    category: 'T-Shirts',
    images: ['https://example.com/img1.jpg'],
    stock: 10,
    isFeatured: true,
  },
  {
    name: 'Polo Luxury',
    slug: 'polo-luxury',
    description: 'Fine wool polo shirt',
    price: 9000,
    category: 'Polo Shirts',
    images: ['https://example.com/img2.jpg'],
    stock: 5,
    isFeatured: false,
  },
  {
    name: 'Limited Scarf',
    slug: 'limited-scarf',
    description: 'Hand-woven Kashmiri pashmina scarf',
    price: 15000,
    category: 'Limited Edition',
    images: ['https://example.com/img3.jpg'],
    stock: 2,
    isFeatured: true,
  },
];

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await Product.insertMany(sampleProducts);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

// ─── Product Listing ──────────────────────────────────────────────────────────
describe('GET /api/products', () => {
  test('PROD-01: returns paginated list', async () => {
    const res = await request(app).get('/api/products');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('products');
    expect(Array.isArray(res.body.products)).toBe(true);
    expect(res.body.products.length).toBeGreaterThan(0);
    expect(res.body).toHaveProperty('total');
    expect(res.body).toHaveProperty('pages');
  });

  test('PROD-02: filters by category', async () => {
    const res = await request(app).get('/api/products?category=T-Shirts');
    expect(res.status).toBe(200);
    res.body.products.forEach((p) => expect(p.category).toBe('T-Shirts'));
  });

  test('PROD-03: filters featured products', async () => {
    const res = await request(app).get('/api/products?featured=true');
    expect(res.status).toBe(200);
    res.body.products.forEach((p) => expect(p.isFeatured).toBe(true));
  });

  test('PROD-04: case-insensitive search', async () => {
    const res = await request(app).get('/api/products?search=kashmir');
    expect(res.status).toBe(200);
    expect(res.body.products.length).toBeGreaterThan(0);
    res.body.products.forEach((p) =>
      expect(p.name.toLowerCase()).toContain('kashmir')
    );
  });

  test('PROD-05: ReDoS-safe — malicious regex input returns 200 without hanging', async () => {
    const start = Date.now();
    const res = await request(app).get('/api/products?search=(((a%2B)%2B)%2B)');
    const elapsed = Date.now() - start;
    expect(res.status).toBe(200);
    expect(elapsed).toBeLessThan(2000); // Must complete in < 2 seconds
    expect(res.body.products).toHaveLength(0); // No matches for the escaped pattern
  });

  test('PROD-06: page beyond results → empty array', async () => {
    const res = await request(app).get('/api/products?page=9999');
    expect(res.status).toBe(200);
    expect(res.body.products).toHaveLength(0);
  });

  test('PROD-07: pagination math is correct', async () => {
    const res = await request(app).get('/api/products?limit=2');
    expect(res.status).toBe(200);
    expect(res.body.products.length).toBeLessThanOrEqual(2);
    expect(res.body.pages).toBe(Math.ceil(res.body.total / 2));
  });

  test('PROD-08: negative page → treated as page 1', async () => {
    const res = await request(app).get('/api/products?page=-5');
    expect(res.status).toBe(200);
    expect(res.body.page).toBe(1);
  });

  test('PROD-09: limit capped at 50', async () => {
    const res = await request(app).get('/api/products?limit=1000');
    expect(res.status).toBe(200);
    expect(res.body.products.length).toBeLessThanOrEqual(50);
  });
});

// ─── Product Detail ───────────────────────────────────────────────────────────
describe('GET /api/products/:id', () => {
  let productId;
  let productSlug = 'kashmir-heritage-tee';

  beforeAll(async () => {
    const p = await Product.findOne({ slug: productSlug });
    productId = p._id.toString();
  });

  test('PROD-10: fetch by ObjectId', async () => {
    const res = await request(app).get(`/api/products/${productId}`);
    expect(res.status).toBe(200);
    expect(res.body._id).toBe(productId);
  });

  test('PROD-11: fetch by slug', async () => {
    const res = await request(app).get(`/api/products/${productSlug}`);
    expect(res.status).toBe(200);
    expect(res.body.slug).toBe(productSlug);
  });

  test('PROD-12: non-existent slug → 404', async () => {
    const res = await request(app).get('/api/products/this-does-not-exist');
    expect(res.status).toBe(404);
  });

  test('PROD-13: invalid ObjectId format → 404 or 500 (not crash)', async () => {
    const res = await request(app).get('/api/products/not-an-objectid-but-looks-like-one-xyz');
    expect([404, 500]).toContain(res.status);
  });
});

// ─── Schema Validation ────────────────────────────────────────────────────────
describe('Product schema validation', () => {
  test('DB-01: price cannot be negative', async () => {
    await expect(
      Product.create({ ...sampleProducts[0], slug: 'neg-price', price: -100 })
    ).rejects.toThrow();
  });

  test('DB-02: stock defaults to 0 when not provided', async () => {
    const p = await Product.create({
      name: 'No Stock', slug: 'no-stock-test', description: 'test',
      price: 100, category: 'T-Shirts',
    });
    expect(p.stock).toBe(0);
    await Product.findByIdAndDelete(p._id);
  });

  test('DB-03: duplicate slug is rejected', async () => {
    await expect(
      Product.create({ ...sampleProducts[0] }) // same slug as existing
    ).rejects.toThrow();
  });
});
