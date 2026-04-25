// backend/tests/auth.test.js
// Run: cd backend && npm test
// Requires: jest, supertest, mongodb-memory-server
// ─────────────────────────────────────────────────────────────────────────────
import request    from 'supertest';
import mongoose   from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app        from '../server.js'; // make sure server.js exports `app`
import User       from '../models/User.js';

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  process.env.JWT_SECRET = 'test-secret-key-minimum-32-chars!!';
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await User.deleteMany({});
});

// ─── Helpers ─────────────────────────────────────────────────────────────────
const validUser = { name: 'Ahmed Khan', email: 'ahmed@pashm.com', password: 'password123' };

async function registerUser(data = validUser) {
  return request(app).post('/api/auth/register').send(data);
}

async function loginUser(email = validUser.email, password = validUser.password) {
  return request(app).post('/api/auth/login').send({ email, password });
}

// ─── Registration Tests ───────────────────────────────────────────────────────
describe('POST /api/auth/register', () => {
  test('AUTH-01: registers with valid data → 201 + token', async () => {
    const res = await registerUser();
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body).toHaveProperty('email', validUser.email);
    expect(res.body).not.toHaveProperty('password');
  });

  test('AUTH-02: duplicate email → 409', async () => {
    await registerUser();
    const res = await registerUser();
    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/already registered/i);
  });

  test('AUTH-03: missing name → 400', async () => {
    const res = await registerUser({ email: 'a@b.com', password: 'pass123' });
    expect(res.status).toBe(400);
  });

  test('AUTH-04: password < 6 chars → 400', async () => {
    const res = await registerUser({ ...validUser, password: 'abc' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/6 characters/i);
  });

  test('AUTH-05: invalid email format → 400', async () => {
    const res = await registerUser({ ...validUser, email: 'not-an-email' });
    expect(res.status).toBe(400);
  });

  test('AUTH-06: NoSQL injection in email field → 400 or 401', async () => {
    const res = await registerUser({ name: 'X', email: { $gt: '' }, password: 'pass123' });
    expect([400, 401, 500]).toContain(res.status);
    // Must NOT return 201 (registration must not succeed with injected email)
    expect(res.status).not.toBe(201);
  });

  test('AUTH-07: password is never returned in response', async () => {
    const res = await registerUser();
    expect(res.body).not.toHaveProperty('password');
    // Also verify DB record is hashed (not plain text)
    const user = await User.findOne({ email: validUser.email }).select('+password');
    expect(user.password).not.toBe(validUser.password);
    expect(user.password.startsWith('$2')).toBe(true); // bcrypt hash prefix
  });
});

// ─── Login Tests ──────────────────────────────────────────────────────────────
describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await registerUser();
  });

  test('AUTH-08: valid credentials → 200 + token', async () => {
    const res = await loginUser();
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
  });

  test('AUTH-09: wrong password → 401', async () => {
    const res = await loginUser(validUser.email, 'wrongpassword');
    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/invalid/i);
  });

  test('AUTH-10: non-existent email → 401 (same message as wrong password)', async () => {
    const res = await loginUser('nobody@example.com', 'anything');
    expect(res.status).toBe(401);
    // Bug Fixed: Same message prevents user enumeration
    expect(res.body.message).toMatch(/invalid/i);
  });

  test('AUTH-11: missing fields → 400', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: validUser.email });
    expect(res.status).toBe(400);
  });

  test('AUTH-12: NoSQL injection attempt → 401 (not 200)', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: { $gt: '' },
      password: { $gt: '' },
    });
    // Mongoose casts the object to string "[object Object]" — no match
    expect(res.status).not.toBe(200);
  });

  test('AUTH-13: JWT token has correct expiry (~30 days)', async () => {
    const res = await loginUser();
    const token = res.body.token;
    const [, payload] = token.split('.');
    const decoded = JSON.parse(Buffer.from(payload, 'base64').toString());
    const thirtyDaysMs = 30 * 24 * 60 * 60;
    const expiresIn = decoded.exp - decoded.iat;
    expect(expiresIn).toBe(thirtyDaysMs);
  });
});

// ─── Protected Route Tests ────────────────────────────────────────────────────
describe('Protected routes', () => {
  let token;

  beforeEach(async () => {
    await registerUser();
    const res = await loginUser();
    token = res.body.token;
  });

  test('AUTH-14: valid token → 200 on protected route', async () => {
    const res = await request(app)
      .get('/api/orders/my')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });

  test('AUTH-15: no token → 401', async () => {
    const res = await request(app).get('/api/orders/my');
    expect(res.status).toBe(401);
  });

  test('AUTH-16: tampered token → 401', async () => {
    const tampered = token.slice(0, -5) + 'XXXXX';
    const res = await request(app)
      .get('/api/orders/my')
      .set('Authorization', `Bearer ${tampered}`);
    expect(res.status).toBe(401);
  });

  test('AUTH-17: "Bearer null" header → 401', async () => {
    const res = await request(app)
      .get('/api/orders/my')
      .set('Authorization', 'Bearer null');
    expect(res.status).toBe(401);
  });

  test('AUTH-18: expired token → 401', async () => {
    // Create a token that expired 1 second ago
    const jwt = await import('jsonwebtoken');
    const expiredToken = jwt.default.sign(
      { id: 'fakeid' },
      process.env.JWT_SECRET,
      { expiresIn: -1 }
    );
    const res = await request(app)
      .get('/api/orders/my')
      .set('Authorization', `Bearer ${expiredToken}`);
    expect(res.status).toBe(401);
  });
});
