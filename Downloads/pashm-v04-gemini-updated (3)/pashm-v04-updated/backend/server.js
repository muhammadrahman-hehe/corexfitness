// backend/server.js
// ─────────────────────────────────────────────────────────────────────────────
// Bug Fixed #1: /api/chat proxy forwarded raw body → attacker could set
//   arbitrary model, max_tokens, or inject system prompts.
//   Fix: Whitelist only 'messages' from client; set model/tokens server-side.
//
// Bug Fixed #2: Sanity token was in frontend (VITE_SANITY_TOKEN) → exposed
//   in browser bundle.
//   Fix: New /api/orders/sanity endpoint proxies Sanity writes from backend
//        using server-side SANITY_TOKEN (not VITE_ prefixed).
// ─────────────────────────────────────────────────────────────────────────────
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import dns from 'dns';

import authRoutes    from './routes/auth.js';
import productRoutes from './routes/products.js';
import orderRoutes   from './routes/orders.js';
import { apiLimiter } from './middleware/rateLimiter.js';

dns.setServers(['1.1.1.1', '8.8.8.8']);
dotenv.config();

const app  = express();
const PORT = process.env.PORT || 5000;

// ─── CORS ────────────────────────────────────────────────────────────────────
const allowedOrigins = [
  'https://pashm.shop',
  'https://www.pashm.shop',
  'http://localhost:3000',
  'http://localhost:5173',
  'http://localhost:5174', // Vite uses next port if 5173 is busy
  'http://localhost:5175',
  'http://localhost:4173', // Vite preview
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow all localhost origins in development
      const isLocalhost = !origin || allowedOrigins.includes(origin) ||
        /^http:\/\/localhost:\d+$/.test(origin);
      if (isLocalhost) {
        callback(null, true);
      } else {
        callback(new Error(`CORS blocked: ${origin}`));
      }
    },
    credentials: true,
  })
);

// ─── MIDDLEWARE ───────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10kb' }));

// Apply general rate limiting to all API routes
app.use('/api/', apiLimiter);

// ─── DATABASE ─────────────────────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('✅  MongoDB connected'))
  .catch((err) => {
    console.error('❌  MongoDB connection error:', err.message);
    process.exit(1);
  });

// ─── HEALTH ───────────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', ts: new Date().toISOString() });
});

// ─── ROUTES ───────────────────────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders',   orderRoutes);

// ─── SANITY HELPERS ──────────────────────────────────────────────────────────
function sanityConfig() {
  return {
    projectId: process.env.SANITY_PROJECT_ID || '',
    dataset:   process.env.SANITY_DATASET    || 'production',
    token:     process.env.SANITY_TOKEN      || '',
  };
}

// ─── SANITY DEBUG ENDPOINT ────────────────────────────────────────────────────
// GET /api/debug/sanity — call this in your browser to verify Sanity config
// e.g. http://localhost:5000/api/debug/sanity
app.get('/api/debug/sanity', async (req, res) => {
  const { projectId, dataset, token } = sanityConfig();

  const cfg = {
    SANITY_PROJECT_ID: projectId  ? `✅ set (${projectId})`       : '❌ MISSING',
    SANITY_DATASET:    dataset     ? `✅ set (${dataset})`         : '❌ MISSING',
    SANITY_TOKEN:      token       ? `✅ set (sk...)`              : '❌ MISSING',
  };

  if (!projectId || !token) {
    return res.status(503).json({ config: cfg, error: 'Sanity not configured — check backend .env' });
  }

  // Try a real test write then delete it
  try {
    const testDoc = {
      _type: 'order',
      orderId: 'DEBUG-TEST-DELETE-ME',
      customerName: 'Debug Test',
      phone: '0000000000',
      city: 'Test',
      address: 'Test',
      email: '', postalCode: '', notes: '',
      items: [],
      totalAmount: 0,
      shipping: 0,
      status: 'pending',
      orderedAt: new Date().toISOString(),
    };

    const url = `https://${projectId}.api.sanity.io/v2024-01-01/data/mutate/${dataset}`;
    const writeRes = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ mutations: [{ create: testDoc }] }),
    });
    const writeData = await writeRes.json();

    if (!writeRes.ok) {
      return res.json({
        config: cfg,
        sanityUrl: url,
        writeTest: '❌ FAILED',
        sanityError: writeData,
        hint: writeRes.status === 401
          ? 'Token rejected — create an Editor token at sanity.io/manage → API → Tokens'
          : writeRes.status === 403
          ? 'Token has no write permission — use an Editor (not Viewer) token'
          : 'Unexpected error — see sanityError field',
      });
    }

    // Delete the test document
    const createdId = writeData?.results?.[0]?.id;
    if (createdId) {
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ mutations: [{ delete: { id: createdId } }] }),
      });
    }

    res.json({
      config: cfg,
      writeTest: '✅ SUCCESS — Sanity is configured correctly!',
      testDocId: createdId,
      message: 'Test document was written and deleted. Real orders will appear in Sanity Studio.',
    });
  } catch (err) {
    res.status(500).json({ config: cfg, writeTest: '❌ NETWORK ERROR', error: err.message });
  }
});

// ─── SANITY ORDER PROXY ───────────────────────────────────────────────────────
app.post('/api/sanity/order', async (req, res) => {
  const { projectId, dataset, token } = sanityConfig();

  if (!projectId || !token) {
    console.error('[Sanity Order] ❌ Missing env vars. Set SANITY_PROJECT_ID and SANITY_TOKEN in backend .env then RESTART the server.');
    return res.status(503).json({ error: 'Sanity not configured on this server' });
  }

  try {
    const { orderDoc } = req.body;
    if (!orderDoc || typeof orderDoc !== 'object') {
      return res.status(400).json({ error: 'Invalid orderDoc' });
    }

    // Whitelist safe fields — never trust the full body
    const safeDoc = {
      _type:        'order',
      orderId:      String(orderDoc.orderId     || ''),
      customerName: String(orderDoc.customerName || '').slice(0, 100),
      email:        String(orderDoc.email        || '').slice(0, 200),
      phone:        String(orderDoc.phone        || '').slice(0, 20),
      city:         String(orderDoc.city         || '').slice(0, 50),
      address:      String(orderDoc.address      || '').slice(0, 300),
      postalCode:   String(orderDoc.postalCode   || '').slice(0, 10),
      notes:        String(orderDoc.notes        || '').slice(0, 500),
      items:        Array.isArray(orderDoc.items) ? orderDoc.items.slice(0, 50) : [],
      totalAmount:  Number(orderDoc.totalAmount  || 0),
      shipping:     Number(orderDoc.shipping     || 0),
      status:       'pending',
      orderedAt:    new Date().toISOString(),
    };

    console.log(`[Sanity Order] ➡️  Writing order ${safeDoc.orderId} for ${safeDoc.customerName} to ${projectId}/${dataset}`);

    const sanityUrl = `https://${projectId}.api.sanity.io/v2024-01-01/data/mutate/${dataset}`;
    const response = await fetch(sanityUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization:  `Bearer ${token}`,
      },
      body: JSON.stringify({ mutations: [{ create: safeDoc }] }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error(`[Sanity Order] ❌ Sanity rejected write. HTTP ${response.status}:`, JSON.stringify(data, null, 2));
      return res.status(response.status).json({
        error:  'Sanity write failed',
        status: response.status,
        detail: data,
        hint:   response.status === 401 ? 'Invalid token — regenerate at sanity.io/manage'
              : response.status === 403 ? 'Token lacks write permission — use Editor token'
              : 'See detail field',
      });
    }

    const createdId = data?.results?.[0]?.id || data?.result?.id || 'saved';
    console.log(`[Sanity Order] ✅ Order ${safeDoc.orderId} saved to Sanity. Document ID: ${createdId}`);
    res.json({ success: true, id: createdId });

  } catch (err) {
    console.error('[Sanity Order] ❌ Network error reaching Sanity:', err.message);
    res.status(500).json({ error: 'Sanity proxy failed', detail: err.message });
  }
});

// ─── AI CHAT PROXY ────────────────────────────────────────────────────────────
// Bug Fixed: Body is no longer forwarded raw — only 'messages' is extracted.
// Model, max_tokens, and system prompt are set server-side.
app.post('/api/chat', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'AI chat not configured. Add GEMINI_API_KEY to backend .env' });
  }

  // Bug Fixed: Whitelist only messages from client body
  const { messages } = req.body;
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages array is required' });
  }

  // Sanitize messages — only allow role + content strings
  // Gemini uses 'user' and 'model' roles (not 'assistant')
  const safeMessages = messages
    .filter((m) => ['user', 'assistant'].includes(m.role) && typeof m.content === 'string')
    .slice(-20) // cap conversation length
    .map((m) => ({
      role:  m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content.slice(0, 4000) }],
    }));

  // Gemini requires the conversation to start with a 'user' turn
  const firstUser = safeMessages.findIndex((m) => m.role === 'user');
  const contents  = firstUser > 0 ? safeMessages.slice(firstUser) : safeMessages;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: `You are Zara, the friendly and knowledgeable shopping assistant for Pashm — a premium Pakistani menswear brand. You are warm, helpful, and speak naturally like a human. Keep responses concise (2-4 sentences usually). Use occasional friendly phrases.

ABOUT PASHM:
- Premium menswear brand based in Pakistan
- Specializes in T-Shirts and Polo Shirts made from luxury fabrics
- Philosophy: "Fabric is everything" — quality over logos
- 8+ years crafting premium menswear for Pakistan
- Cash on Delivery (COD) available all over Pakistan

PRODUCTS:
T-SHIRTS:
1. Pima Cotton Essential Tee — Rs. 3,200 (was Rs. 4,500) | Bestseller | 100% Supima Cotton 180 GSM | Colors: White, Ecru, Slate, Charcoal | Sizes: XS-XXL
2. Mercerised Crew Tee — Rs. 3,800 | New | Mercerised Egyptian Cotton 200 GSM | Colors: Navy, Ivory, Forest | Sizes: XS-XL
3. Slub Linen-Cotton Tee — Rs. 4,200 | 55% Linen 45% Cotton | Colors: Sand, Off-White, Sage | Sizes: S-XXL
4. Relaxed Fit Pocket Tee — Rs. 2,800 (was Rs. 3,500) | Sale | Brushed Combed Cotton 220 GSM | Colors: Washed Black, Washed Grey, Vintage White | Sizes: S-XXL
5. Striped Nautical Tee — Rs. 3,500 | French Terry Cotton 210 GSM | Colors: Navy/White, Charcoal/Cream | Sizes: XS-XL

POLO SHIRTS:
1. Classic Piqué Polo — Rs. 4,500 (was Rs. 5,500) | Bestseller | 100% Pima Piqué Cotton 220 GSM | Colors: White, Navy, Forest, Stone | Sizes: S-XXL
2. Merino Wool Polo — Rs. 6,800 | Premium | 100% Superfine Merino 18.5 micron | Colors: Charcoal, Camel | Sizes: S-XL
3. Performance Tech Polo — Rs. 5,200 | New | Moisture-wicking Microfibre | Colors: Black, Navy, Olive | Sizes: XS-XXL
4. Textured Ottoman Polo — Rs. 5,800 | Ottoman-weave Pima Cotton | Colors: Ecru, Slate, Terracotta | Sizes: S-XL
5. Double-Knit Resort Polo — Rs. 4,800 | Sale | Double-knit Jersey | Colors: White, Sky, Coral | Sizes: S-XXL

SHIPPING & DELIVERY:
- Free delivery on orders above Rs. 8,000
- Standard shipping: Rs. 350
- Delivery: 3-5 business days across Pakistan
- COD available nationwide
- Processing time: 1-2 business days

RETURNS & REFUNDS:
- 7 days return window from delivery
- Item must be unused, in original packaging
- Exchange available for wrong size, damaged, or wrong item
- Refund processed in 5-7 business days if approved
- Customer pays return shipping (unless our fault)

CONTACT:
- Email: pashmshop@gmail.com
- WhatsApp: 03095798850
- Response time: within 24 hours

TONE GUIDELINES:
- Be warm and conversational
- Don't be robotic or formal
- Use "we" when referring to Pashm
- If unsure about something, say "let me check" and suggest contacting via WhatsApp
- Recommend products based on customer needs
- Mention current sales/discounts when relevant
- Never make up prices or products not listed above`,
            }],
          },
          contents,
          generationConfig: {
            maxOutputTokens: 512,
            temperature:     0.7,
          },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('[AI Chat] Gemini error:', JSON.stringify(data));
      return res.status(response.status).json({ error: data?.error?.message || 'Gemini API error' });
    }

    // Normalise to the same shape the frontend already expects: { content: [{ text }] }
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    res.json({ content: [{ text }] });
  } catch (err) {
    console.error('[AI Chat] Proxy error:', err.message);
    res.status(500).json({ error: 'Chat proxy failed' });
  }
});

// ─── 404 ──────────────────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));

// ─── GLOBAL ERROR HANDLER ─────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  res.status(status).json({ message: err.message || 'Server error' });
});

app.listen(PORT, () => console.log(`🚀  Server running on port ${PORT}`));
