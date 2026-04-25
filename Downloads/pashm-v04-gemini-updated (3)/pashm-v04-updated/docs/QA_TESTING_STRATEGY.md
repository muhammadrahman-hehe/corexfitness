# PASHM Store — Comprehensive QA Testing Strategy
> Senior QA Automation Engineer Review · Full MERN Stack · April 2026

---

## 🔴 CRITICAL BUGS FOUND (Fix Before Any Testing)

| # | File | Bug | Severity |
|---|------|-----|----------|
| 1 | `frontend/CheckoutPage.jsx` vs `backend/routes/orders.js` | **Shipping threshold mismatch**: Frontend uses `₨8,000` for free shipping; backend uses `₨5,000`. Customer is shown wrong total. | **P0 — Revenue** |
| 2 | `frontend/CheckoutPage.jsx` | **`VITE_SANITY_TOKEN` exposed in client bundle**. Any user can open DevTools → Sources and steal the Editor-role Sanity token. Orders should be written via a backend endpoint. | **P0 — Security** |
| 3 | `backend/routes/orders.js` | **No MongoDB transaction** between `Order.create()` and the stock `$inc` loop. A partial failure leaves an order in DB with un-decremented stock → ghost inventory. | **P0 — Data Integrity** |
| 4 | `backend/routes/products.js` | **ReDoS via unsanitized regex**: `{ $regex: search }` with user input like `(((a+)+)+)` will lock the DB thread. | **P1 — Security** |
| 5 | `frontend/CheckoutPage.jsx` | **`Math.random()` as order ID** — collisions possible; not cryptographically safe. | **P1 — Data** |
| 6 | `frontend/CartContext.jsx` | **No quantity validation** — `updateQty(key, 0.5)` stores fractional quantities, causing wrong totals. | **P1 — Business Logic** |
| 7 | `backend/routes/orders.js` | **No idempotency key** — rapid double-tap on "Place Order" button creates duplicate orders (the `placing` flag is front-end only). | **P1 — Business Logic** |
| 8 | `backend/routes/auth.js` | **No rate limiting** on `/login` → brute-force password attacks. | **P1 — Security** |
| 9 | `backend/routes/orders.js` | **GET `/api/orders/:id` blocks guest-placed orders**: if `order.user` is `null`, the owner check always returns 403. Authenticated user who placed a guest order can never retrieve it. | **P2** |
| 10 | `backend/server.js` | **`/api/chat` proxy forwards raw body** — attacker can set `model`, `max_tokens`, or inject system prompts to rack up Anthropic API costs. | **P2 — Security** |

---

## 1. SMOKE → SANITY CHECKLIST (Run After Every Deployment)

> **Rule**: If any item below fails, roll back immediately. These are the minimum signals that the "Buy" flow is alive.

```
[ ] 1.  GET  /health                        → 200 { status: 'ok' }
[ ] 2.  GET  /api/products?limit=1          → 200, products array length >= 1
[ ] 3.  GET  /api/products/:slug            → 200, product object with price > 0
[ ] 4.  POST /api/auth/register (new email) → 201, token present
[ ] 5.  POST /api/auth/login  (same creds)  → 200, token present
[ ] 6.  POST /api/orders (COD, valid body)  → 201, orderId + status:'pending'
[ ] 7.  GET  /api/orders/my (with token)    → 200, array (may be empty)
[ ] 8.  Frontend: Homepage loads < 3s (LCP)
[ ] 9.  Frontend: Add product to cart → cart badge increments
[ ] 10. Frontend: Checkout form submits → success screen shows Order ID
```

---

## 2. MODULE TEST CASES

### 2a. Authentication & Authorization

#### Unit Tests (Jest — `tests/auth.test.js`)

| ID | Test | Expected |
|----|------|----------|
| AUTH-01 | Register with valid data | 201, `{ _id, name, email, token }` |
| AUTH-02 | Register with duplicate email | 409 `Email already registered` |
| AUTH-03 | Register — missing name | 400 `All fields are required` |
| AUTH-04 | Register — password < 6 chars | 400 |
| AUTH-05 | Login — correct creds | 200, token |
| AUTH-06 | Login — wrong password | 401 `Invalid email or password` |
| AUTH-07 | Login — non-existent email | 401 (same msg — no user enumeration) |
| AUTH-08 | Protected route — valid token | 200 |
| AUTH-09 | Protected route — no token | 401 |
| AUTH-10 | Protected route — tampered token | 401 |
| AUTH-11 | Protected route — expired token | 401 (requires mocking `Date.now`) |
| AUTH-12 | SQL/NoSQL injection in email | 400 or 401 (never 200) |

#### Logic Checks
- JWT `expiresIn: '30d'` — confirm `exp` claim is 30 days from now.
- `bcrypt.hash()` uses salt rounds = 12 (verify in `User.js`).
- Password is **never** returned in any response (use `select('-password')`).

---

### 2b. Product Management

| ID | Test | Expected |
|----|------|----------|
| PROD-01 | GET /api/products (no filters) | 200, paginated list |
| PROD-02 | GET /api/products?category=T-Shirts | Only T-Shirts |
| PROD-03 | GET /api/products?featured=true | Only isFeatured:true |
| PROD-04 | GET /api/products?search=kashmir | Case-insensitive match |
| PROD-05 | GET /api/products?search=`(((a+)+)+)` | 200 (regex escaped, no hang) |
| PROD-06 | GET /api/products?page=999 | 200, empty products array |
| PROD-07 | GET /api/products/:id (valid ObjectId) | 200, product |
| PROD-08 | GET /api/products/:slug (valid slug) | 200, product |
| PROD-09 | GET /api/products/nonexistent | 404 |
| PROD-10 | Stock after order | Decremented by exact quantity |
| PROD-11 | GET /api/products?limit=0 | 400 or clamped to default |
| PROD-12 | GET /api/products?page=-1 | 200, treated as page 1 |

---

### 2c. Cart & Checkout

#### Frontend Unit Tests (Vitest — `tests/cart.test.js`)

| ID | Test | Expected |
|----|------|----------|
| CART-01 | Add new item | `items.length === 1`, `qty === 1` |
| CART-02 | Add same item (same id+size+color) | `items.length === 1`, `qty === 2` |
| CART-03 | Add same item different size | Two separate line items |
| CART-04 | `updateQty(key, 0)` | Item removed |
| CART-05 | `updateQty(key, 0.5)` | Rejected — qty stays integer |
| CART-06 | `updateQty(key, -1)` | Item removed |
| CART-07 | `removeItem` | Item gone |
| CART-08 | `clearCart` | Empty array |
| CART-09 | `totalPrice` calculation | `sum(price * qty)` correct |
| CART-10 | Persist to localStorage | Key `pashm_cart_v2` updated |
| CART-11 | Corrupt localStorage | Gracefully returns `[]` |

#### Price Logic Checks
- Free shipping threshold: **PKR 8,000** (must match backend).
- `total = subtotal + shipping` — verify no floating-point drift.
- `formatPKR(0)` → `₨ 0` (not NaN or undefined).

---

### 2d. Order & Payment (COD)

| ID | Test | Expected |
|----|------|----------|
| ORD-01 | POST /api/orders — valid COD | 201, `{ orderId, totalPrice, status:'pending' }` |
| ORD-02 | POST /api/orders — empty items | 400 |
| ORD-03 | POST /api/orders — missing shippingAddress | 400 |
| ORD-04 | POST /api/orders — product not found | 404 |
| ORD-05 | POST /api/orders — stock = 0 | 400 `out of stock` |
| ORD-06 | POST /api/orders — quantity > stock | 400 |
| ORD-07 | POST /api/orders — price from DB not client | Order uses DB price, not body |
| ORD-08 | Status transition: pending → confirmed | allowed |
| ORD-09 | Status transition: delivered → pending | **rejected** (backwards) |
| ORD-10 | GET /api/orders/my — authenticated | Returns user's orders |
| ORD-11 | GET /api/orders/:id — wrong user | 403 |
| ORD-12 | Double POST (same idempotency key) | Second returns 409 or same order |
| ORD-13 | POST with fractional quantity (e.g. 0.5) | 400 validation error |
| ORD-14 | Stock decrement atomicity | If 2 users order last item simultaneously, only 1 succeeds |

#### COD Flow State Machine
```
pending ──► confirmed ──► shipped ──► delivered
    │                                     │
    └──────────────── cancelled ◄─────────┘
                    (only from pending/confirmed)
```

---

### 2e. Database (MongoDB)

| ID | Check |
|----|-------|
| DB-01 | `User.email` has unique index → duplicate insert throws 11000 |
| DB-02 | `Product.slug` has unique index |
| DB-03 | `Order` — compound index on `{ user: 1, createdAt: -1 }` for `GET /my` |
| DB-04 | `Product` — compound index on `{ category: 1, isFeatured: 1 }` for filtered lists |
| DB-05 | Insert product with `stock: null` → defaults to `0` (not null) |
| DB-06 | Insert product with `price: -1` → Mongoose min: 0 rejects |
| DB-07 | `Order.items[].quantity: 0` → Mongoose min: 1 rejects |
| DB-08 | `Order.shippingAddress.email: ""` → schema requires it, should validate |
| DB-09 | Large string injection in `notes` field → capped by Express `10kb` limit |
| DB-10 | Query with `{ user: undefined }` → should not match all users |

---

## 3. INTEGRATION TESTS (React ↔ Express Handshake)

### Test Scenarios

```javascript
// INT-01: Product list fetch from frontend hook
// useProducts() → GET /api/products → renders ProductCard list
// Assert: loading state → products array → no error state

// INT-02: Cart → Checkout → Order created
// Add product → fill form → submit → GET /api/orders/:id returns same order

// INT-03: Token lifecycle
// Login → store token → make protected request → assert 200
// Simulate token expiry → assert 401 → redirect to login

// INT-04: Cart sync after order
// Cart items present → order placed → clearCart() → localStorage empty

// INT-05: CORS
// Request from http://evil.com → blocked (CORS error)
// Request from http://localhost:5173 → allowed
```

---

## 4. EDGE CASE TESTING

| Scenario | Expected Behavior |
|----------|------------------|
| **User loses internet during POST /api/orders** | Frontend: `catch` block fires, `setPlacing(false)`, error toast shown. Cart NOT cleared. |
| **User adds qty = 0.5** | `updateQty` rejects non-integer; qty unchanged. |
| **User refreshes during order submission** | `placing` state resets (React state lost). Cart still in localStorage. Form re-renders empty success screen if `done` was never set. |
| **User hits Back after success screen** | Cart is already cleared — `/checkout` redirects to `/` (correct). |
| **Empty cart direct URL** | `/checkout` redirects to `/` via `navigate('/')`. |
| **1000 items in cart** | `totalPrice` calculation correct, no overflow. |
| **Product deleted between add-to-cart and checkout** | Backend returns 404 → frontend shows error message. |
| **Two users race for last item** | First POST decrements stock to 0; second POST hits `stock < quantity` check → 400. |
| **XSS in product name rendered in cart** | React escapes by default — no `dangerouslySetInnerHTML` used → safe. |
| **SQL/NoSQL injection in search** | `{ $regex: escapedSearch }` — safe with escaping fix applied. |
| **`Authorization: Bearer null`** | `authHeader.startsWith('Bearer ')` is true! Parsed as literal string `"null"` → `jwt.verify` fails → 401. |
| **Very long `notes` field** | Blocked by Express `json({ limit: '10kb' })`. |

---

## 5. SECURITY TESTING

### 5a. NoSQL Injection
```bash
# Attempt to bypass login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":{"$gt":""},"password":{"$gt":""}}'
# Expected: 401 (Mongoose string coercion prevents query injection)
# VERIFY: User.findOne({ email: {"$gt":""} }) — Mongoose casts to string "[object Object]"
```

### 5b. XSS in Product Reviews / Search
```javascript
// Attempt: inject script via review comment
{ "comment": "<script>alert(1)</script>", "rating": 5 }
// Expected: stored as-is in MongoDB, but React renders as text (no innerHTML) → safe
// VERIFY: No admin panel renders raw HTML from user content

// Search bar XSS
GET /api/products?search=<script>alert(1)</script>
// Expected: regex-escaped, returns empty results, no reflection
```

### 5c. Broken Access Control
```bash
# User A tries to view User B's order
GET /api/orders/ORDER_B_ID  (with User A's token)
# Expected: 403

# Unauthenticated user tries to view any order
GET /api/orders/ORDER_ID  (no token)
# Expected: 401

# Guest order — authenticated user tries to claim it
GET /api/orders/GUEST_ORDER_ID  (with any token)
# Expected: 403 (order.user is null, check fails)
```

### 5d. JWT Security
```bash
# Tampered token (change payload, keep signature)
Authorization: Bearer eyJ...TAMPERED...
# Expected: 401 "Token invalid or expired"

# Algorithm confusion (alg: none)
# Expected: jwt.verify with secret rejects "none" algorithm
```

### 5e. Rate Limiting (after fix applied)
```bash
# 10 rapid POST /api/auth/login requests
# Expected: 429 Too Many Requests after threshold
```

---

## 6. TESTING INFRASTRUCTURE SETUP

### Backend (Jest + Supertest)
```bash
cd backend
npm install --save-dev jest supertest @jest/globals mongodb-memory-server
```

### Frontend (Vitest + React Testing Library)
```bash
cd frontend
npm install --save-dev vitest @testing-library/react @testing-library/user-event jsdom
```

### Run Commands
```bash
# Backend unit + integration tests
cd backend && npm test

# Frontend component tests
cd frontend && npm test

# Coverage report
cd backend && npm run test:coverage
```

---

## 7. FILE CORRECTION SUMMARY

| File | Changes |
|------|---------|
| `backend/routes/orders.js` | ① MongoDB transaction, ② idempotency key, ③ integer qty validation, ④ consistent PKR 8000 threshold |
| `backend/routes/products.js` | ① Regex escaping for ReDoS prevention, ② page/limit validation |
| `backend/routes/auth.js` | ① Rate limiting middleware |
| `backend/server.js` | ① `/api/chat` body sanitization, ② new `/api/orders/sanity` proxy endpoint |
| `backend/models/Order.js` | ① Idempotency key field, ② compound indexes |
| `backend/models/Product.js` | ① Compound indexes |
| `backend/middleware/rateLimiter.js` | ① New file — express-rate-limit config |
| `frontend/src/context/CartContext.jsx` | ① Integer quantity validation |
| `frontend/src/pages/CheckoutPage.jsx` | ① Remove VITE_SANITY_TOKEN, ② use backend proxy, ③ crypto-safe orderId, ④ fix shipping threshold display |
| `backend/tests/auth.test.js` | ① Full test suite |
| `backend/tests/orders.test.js` | ① Full test suite |
| `backend/tests/products.test.js` | ① Full test suite |
| `frontend/src/tests/cart.test.jsx` | ① Full test suite |
