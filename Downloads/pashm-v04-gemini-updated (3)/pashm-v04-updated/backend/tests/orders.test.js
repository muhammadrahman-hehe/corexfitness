// backend/tests/orders.test.js
// ─────────────────────────────────────────────────────────────────────────────
import request  from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app      from '../server.js';
import Product  from '../models/Product.js';
import Order    from '../models/Order.js';
import User     from '../models/User.js';

let mongoServer;
let testProduct;
let userToken;
let userId;

const validShipping = {
  fullName:   'Test User',
  email:      'test@pashm.com',
  phone:      '03001234567',
  address:    'House 1, Street 2',
  city:       'Karachi',
  postalCode: '75500',
  country:    'Pakistan',
};

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  process.env.JWT_SECRET = 'test-secret-key-minimum-32-chars!!';

  // Seed a product
  testProduct = await Product.create({
    name: 'Test Tee', slug: 'test-tee', description: 'A test tee',
    price: 2500, category: 'T-Shirts', stock: 10,
  });

  // Register + login a user
  const regRes = await request(app).post('/api/auth/register').send({
    name: 'Test User', email: 'order-test@pashm.com', password: 'password123',
  });
  userToken = regRes.body.token;
  userId = regRes.body._id;
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await Order.deleteMany({});
  // Reset stock after each test
  await Product.findByIdAndUpdate(testProduct._id, { stock: 10 });
});

// ─── Helper ───────────────────────────────────────────────────────────────────
function makeOrder(overrides = {}) {
  return {
    items: [{ product: testProduct._id.toString(), quantity: 1 }],
    shippingAddress: validShipping,
    paymentMethod: 'COD',
    clientOrderId: `test-uuid-${Math.random()}`,
    ...overrides,
  };
}

// ─── Order Creation ───────────────────────────────────────────────────────────
describe('POST /api/orders', () => {
  test('ORD-01: creates valid COD order → 201', async () => {
    const res = await request(app).post('/api/orders').send(makeOrder());
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('orderId');
    expect(res.body.status).toBe('pending');
  });

  test('ORD-02: empty items → 400', async () => {
    const res = await request(app).post('/api/orders').send(makeOrder({ items: [] }));
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/no order items/i);
  });

  test('ORD-03: missing shippingAddress → 400', async () => {
    const res = await request(app).post('/api/orders').send({
      items: [{ product: testProduct._id.toString(), quantity: 1 }],
    });
    expect(res.status).toBe(400);
  });

  test('ORD-04: product not found → 404', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).post('/api/orders').send(
      makeOrder({ items: [{ product: fakeId, quantity: 1 }] })
    );
    expect(res.status).toBe(404);
  });

  test('ORD-05: out-of-stock → 400', async () => {
    await Product.findByIdAndUpdate(testProduct._id, { stock: 0 });
    const res = await request(app).post('/api/orders').send(makeOrder());
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/out of stock/i);
  });

  test('ORD-06: quantity exceeds stock → 400', async () => {
    const res = await request(app).post('/api/orders').send(
      makeOrder({ items: [{ product: testProduct._id.toString(), quantity: 100 }] })
    );
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/out of stock/i);
  });

  test('ORD-07: price is taken from DB not client', async () => {
    const res = await request(app).post('/api/orders').send(makeOrder());
    expect(res.status).toBe(201);
    const order = await Order.findById(res.body.orderId);
    // Even though no price was sent in items, the order uses DB price
    expect(order.items[0].price).toBe(testProduct.price);
  });

  test('ORD-08: stock is decremented after order', async () => {
    await request(app).post('/api/orders').send(
      makeOrder({ items: [{ product: testProduct._id.toString(), quantity: 3 }] })
    );
    const refreshed = await Product.findById(testProduct._id);
    expect(refreshed.stock).toBe(7); // 10 - 3
  });

  test('ORD-09: fractional quantity → 400', async () => {
    const res = await request(app).post('/api/orders').send(
      makeOrder({ items: [{ product: testProduct._id.toString(), quantity: 0.5 }] })
    );
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/whole number/i);
  });

  test('ORD-10: quantity = 0 → 400', async () => {
    const res = await request(app).post('/api/orders').send(
      makeOrder({ items: [{ product: testProduct._id.toString(), quantity: 0 }] })
    );
    expect(res.status).toBe(400);
  });

  test('ORD-11: free shipping when subtotal >= 8000', async () => {
    // Product is 2500 × 4 = 10000 → free shipping
    const res = await request(app).post('/api/orders').send(
      makeOrder({ items: [{ product: testProduct._id.toString(), quantity: 4 }] })
    );
    expect(res.status).toBe(201);
    const order = await Order.findById(res.body.orderId);
    expect(order.shippingPrice).toBe(0);
  });

  test('ORD-12: shipping = 350 when subtotal < 8000', async () => {
    // Product is 2500 × 1 = 2500 → paid shipping
    const res = await request(app).post('/api/orders').send(makeOrder());
    expect(res.status).toBe(201);
    const order = await Order.findById(res.body.orderId);
    expect(order.shippingPrice).toBe(350);
    expect(order.totalPrice).toBe(2500 + 350);
  });
});

// ─── Idempotency ─────────────────────────────────────────────────────────────
describe('Idempotency (duplicate order prevention)', () => {
  test('ORD-13: same clientOrderId returns existing order, not duplicate', async () => {
    const orderData = makeOrder({ clientOrderId: 'fixed-uuid-for-test' });
    const res1 = await request(app).post('/api/orders').send(orderData);
    const res2 = await request(app).post('/api/orders').send(orderData);

    expect(res1.status).toBe(201);
    expect([200, 201]).toContain(res2.status);
    expect(res2.body.duplicate).toBe(true);

    // Only 1 order in DB
    const count = await Order.countDocuments({ clientOrderId: 'fixed-uuid-for-test' });
    expect(count).toBe(1);
  });
});

// ─── Status Transitions ───────────────────────────────────────────────────────
describe('Order status transitions', () => {
  let orderId;

  beforeEach(async () => {
    const res = await request(app).post('/api/orders').send(makeOrder());
    orderId = res.body.orderId;
  });

  test('ORD-14: pending → confirmed is allowed', async () => {
    const res = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ status: 'confirmed' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('confirmed');
  });

  test('ORD-15: pending → delivered is NOT allowed (skip a step)', async () => {
    const res = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ status: 'delivered' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/cannot transition/i);
  });

  test('ORD-16: delivered → pending is NOT allowed (backwards)', async () => {
    // Fast-forward to delivered
    await Order.findByIdAndUpdate(orderId, { status: 'delivered' });
    const res = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ status: 'pending' });
    expect(res.status).toBe(400);
  });

  test('ORD-17: status history is recorded', async () => {
    await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ status: 'confirmed' });
    const order = await Order.findById(orderId);
    expect(order.statusHistory.length).toBe(2); // 'pending' on creation + 'confirmed'
    expect(order.statusHistory[1].status).toBe('confirmed');
  });
});

// ─── Access Control ───────────────────────────────────────────────────────────
describe('Order access control', () => {
  test('ORD-18: GET /api/orders/my requires auth → 401', async () => {
    const res = await request(app).get('/api/orders/my');
    expect(res.status).toBe(401);
  });

  test('ORD-19: GET /api/orders/:id — wrong user → 403', async () => {
    // Create order as user 1
    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send(makeOrder());
    const orderId = orderRes.body.orderId;

    // Register user 2 and try to access user 1's order
    const user2 = await request(app).post('/api/auth/register').send({
      name: 'User 2', email: 'user2@pashm.com', password: 'password123',
    });
    const token2 = user2.body.token;

    const res = await request(app)
      .get(`/api/orders/${orderId}`)
      .set('Authorization', `Bearer ${token2}`);
    expect(res.status).toBe(403);

    // Cleanup
    await User.deleteOne({ email: 'user2@pashm.com' });
  });
});
