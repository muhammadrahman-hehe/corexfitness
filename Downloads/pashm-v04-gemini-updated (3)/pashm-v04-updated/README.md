# PASHM — Premium Menswear Store

## ▶️ How to Run (3 Terminals)

### Terminal 1 — Website (Frontend)
```bash
cd frontend
npm install
npm run dev
```
→ Opens at **http://localhost:5173**

### Terminal 2 — Sanity Studio (Product & Order Admin)
```bash
cd sanity-studio/pashm-store
npm install
npm run dev
```
→ Opens at **http://localhost:3333**

### Terminal 3 — Backend (Required for AI Chatbot)
```bash
cd backend
npm install
node server.js
```
→ Runs at **http://localhost:5000**

---

## ⚙️ One-Time Setup (API Keys)

### 1. Sanity Token (for orders to save)
1. Go to **https://sanity.io/manage** → your project → **API** → **Tokens**
2. Click **Add API token** → Name: `Frontend Write` → Role: **Editor** → Save
3. Open `frontend/.env` and replace:
   ```
   VITE_SANITY_TOKEN=sk...your_token_here
   ```

### 2. Anthropic API Key (for AI Chatbot "Zara")
1. Go to **https://console.anthropic.com** → **API Keys** → **Create Key**
2. Open `backend/.env` and replace:
   ```
   ANTHROPIC_API_KEY=sk-ant-...your_key_here
   ```

---

## ➕ Adding Products in Sanity

1. Go to **http://localhost:3333**
2. Click **Products** → **+ Create**
3. Fill in: Name, Slug (Generate), **Category** (T-Shirts or Polo Shirts), Price, Images, Colors, Sizes
4. Click **Publish** ✅

| Sanity Category | Shows On |
|---|---|
| T-Shirts | `/tshirts` page |
| Polo Shirts | `/polos` page |
| Either | Homepage "Featured Pieces" (latest 4) |

---

## 🐛 Bugs Fixed (v4.2)

| Bug | Fix |
|---|---|
| App crash on any policy page | Import paths were `../components/` but needed `../../components/` — fixed all 5 pages |
| `shadow-luxury` & `shadow-gold` build errors | Added to `tailwind.config.js` boxShadow extensions |
| Cart drawer crash with Sanity products | `item.images[0]` now has safe fallback |
| AI Chatbot CORS block / no API key | Now proxies through `/api/chat` on backend; API key stays secure |
| Orders not saving to Sanity | `VITE_SANITY_TOKEN` must be set in `frontend/.env` |

---

## 📁 Project Structure

```
pashm-v04/
├── frontend/              ← React + Vite website
│   ├── .env               ← Set VITE_SANITY_TOKEN here
│   └── src/
│       ├── pages/
│       │   ├── policies/  ← Contact, Privacy, Returns, Shipping, Terms
│       │   └── ...
│       └── components/
│           ├── AIChatbot.jsx    ← "Zara" — routes via backend proxy
│           ├── PolicyPage.jsx   ← Shared layout for all policy pages
│           └── PolicyHelpers.jsx
│
├── backend/               ← Express API server
│   ├── .env               ← Set ANTHROPIC_API_KEY here
│   └── server.js          ← Includes /api/chat proxy for AI chatbot
│
└── sanity-studio/
    └── pashm-store/       ← Run npm run dev HERE (not sanity-studio root)
```

---

## 📞 Contact & WhatsApp
- WhatsApp: **03095798850**
- Email: **pashmshop@gmail.com**

---

## 🔧 QA Fixes Applied (v04-patched)

This version includes a full security & bug audit. See `docs/QA_TESTING_STRATEGY.md` for the complete report.

### Critical Bugs Fixed
| # | File | Fix |
|---|------|-----|
| 1 | `frontend/src/pages/CheckoutPage.jsx` | Shipping threshold unified to ₨8,000 (was ₨5,000 in backend) |
| 2 | `frontend/src/pages/CheckoutPage.jsx` | `VITE_SANITY_TOKEN` removed — Sanity writes now proxied via backend |
| 3 | `backend/routes/orders.js` | MongoDB transaction wraps Order.create + stock $inc (atomicity) |
| 4 | `backend/routes/products.js` | ReDoS fix — search regex is now escaped with `escapeRegex()` |
| 5 | `frontend/src/pages/CheckoutPage.jsx` | `crypto.randomUUID()` replaces `Math.random()` for order IDs |
| 6 | `frontend/src/context/CartContext.jsx` | `updateQty` rejects non-integer quantities |
| 7 | `backend/routes/orders.js` | Idempotency key (`clientOrderId`) prevents duplicate orders |
| 8 | `backend/routes/auth.js` | Rate limiting on auth endpoints (10 req / 15 min) |
| 9 | `backend/server.js` | Chat proxy no longer forwards raw body to Anthropic |
| 10 | `backend/models/Order.js` + `Product.js` | Compound DB indexes added |

### New Files Added
- `backend/middleware/rateLimiter.js` — express-rate-limit configs
- `backend/tests/` — 50+ test cases (Jest + Supertest + mongodb-memory-server)
- `frontend/src/lib/shipping.js` — shared shipping constants
- `frontend/src/tests/cart.test.jsx` — 21 Vitest test cases
- `docs/QA_TESTING_STRATEGY.md` — full QA strategy document

### Running Tests
```bash
# Backend
cd backend
npm install
npm test

# Frontend
cd frontend
npm install
npm test
```
