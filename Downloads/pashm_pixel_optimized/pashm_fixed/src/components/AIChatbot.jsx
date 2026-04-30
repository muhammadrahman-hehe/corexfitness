import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Loader2, Bot, Minimize2 } from 'lucide-react';

// ── STORE KNOWLEDGE BASE ─────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are Zara, the friendly and knowledgeable shopping assistant for Pashm — a premium Pakistani menswear brand. You are warm, helpful, and speak naturally like a human. Keep responses concise (2-4 sentences usually). Use occasional friendly phrases.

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
- Never make up prices or products not listed above`;

// ── COMPONENT ────────────────────────────────────────────────────────────────
const QUICK_REPLIES = [
  "What's on sale? 🏷️",
  "Best polo shirts?",
  "Delivery time?",
  "Return policy?",
];

export default function AIChatbot() {
  const [open, setOpen]       = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hi! I'm Zara 👋 Your personal stylist at Pashm. I can help you find the perfect shirt, check prices, or answer anything about your order. What can I help you with today?",
    },
  ]);
  const [input, setInput]   = useState('');
  const [loading, setLoading] = useState(false);
  const [unread, setUnread]   = useState(1);
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  useEffect(() => {
    if (open) {
      setUnread(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText || loading) return;
    setInput('');

    const newMessages = [...messages, { role: 'user', content: userText }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const res = await fetch(`${backendUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await res.json();
      const reply = data?.content?.[0]?.text || "Sorry, I had a little trouble with that. Try WhatsApp for instant help! 😊";

      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
      if (!open) setUnread(u => u + 1);
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "Oops, I'm having a connection issue! Please reach us on WhatsApp at 03095798850 for instant help. 😊",
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* ── CHAT WINDOW ─────────────────────────────────────────────────── */}
      <div
        className={`fixed bottom-28 right-6 z-50 w-[340px] sm:w-[380px] flex flex-col rounded-2xl overflow-hidden shadow-2xl transition-all duration-400 origin-bottom-right ${
          open ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-90 pointer-events-none'
        }`}
        style={{ maxHeight: '520px', boxShadow: '0 20px 60px rgba(26,61,43,0.25)' }}
      >
        {/* Header */}
        <div className="gradient-green px-4 py-3 flex items-center gap-3">
          <div className="relative">
            <div className="w-9 h-9 bg-gold/20 rounded-full flex items-center justify-center border border-gold/40">
              <Bot size={18} className="text-gold" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-pashm" />
          </div>
          <div className="flex-1">
            <p className="font-sans text-sm font-semibold text-cream">Zara · Pashm Assistant</p>
            <p className="font-sans text-xs text-cream/60">Usually replies in seconds</p>
          </div>
          <button onClick={() => setOpen(false)} className="text-cream/60 hover:text-cream transition-colors p-1">
            <Minimize2 size={16} />
          </button>
        </div>

        {/* Gold accent line */}
        <div className="h-0.5 bg-gradient-to-r from-gold/60 via-gold to-gold/60" />

        {/* Messages */}
        <div className="flex-1 overflow-y-auto chat-scroll bg-[#F7F1E6] px-4 py-4 space-y-3" style={{ maxHeight: '350px' }}>
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.role === 'assistant' && (
                <div className="w-6 h-6 bg-pashm rounded-full flex items-center justify-center mr-2 shrink-0 mt-1">
                  <Bot size={12} className="text-cream" />
                </div>
              )}
              <div
                className={`max-w-[82%] px-4 py-2.5 rounded-2xl text-sm font-sans leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-pashm text-cream rounded-br-sm'
                    : 'bg-white text-pashm rounded-bl-sm shadow-sm border border-forest-pale'
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 justify-start">
              <div className="w-6 h-6 bg-pashm rounded-full flex items-center justify-center mr-2 shrink-0">
                <Bot size={12} className="text-cream" />
              </div>
              <div className="bg-white border border-forest-pale rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1.5">
                {[0, 1, 2].map(i => (
                  <span key={i} className="w-2 h-2 bg-pashm-muted rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick replies — show only at start */}
        {messages.length <= 1 && (
          <div className="bg-[#F0EAD8] px-4 py-2 flex gap-2 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
            {QUICK_REPLIES.map(q => (
              <button key={q} onClick={() => sendMessage(q)}
                className="whitespace-nowrap text-xs font-sans text-pashm bg-white border border-forest-pale px-3 py-1.5 rounded-full hover:bg-pashm hover:text-cream hover:border-pashm transition-colors duration-200 shrink-0">
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="bg-white border-t border-forest-pale px-3 py-3 flex gap-2 items-center">
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            placeholder="Ask about products, delivery..."
            className="flex-1 text-sm font-sans text-pashm bg-[#F7F1E6] border border-forest-pale rounded-full px-4 py-2 focus:outline-none focus:border-pashm transition-colors placeholder:text-pashm-muted/60"
          />
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            className="w-9 h-9 bg-pashm rounded-full flex items-center justify-center text-cream hover:bg-pashm-light transition-colors disabled:opacity-40 shrink-0"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={15} />}
          </button>
        </div>
      </div>

      {/* ── CHAT TOGGLE BUTTON ───────────────────────────────────────────── */}
      <div className="fixed bottom-24 right-6 z-50 group flex items-center gap-3">
        {/* Tooltip — not clickable */}
        <span className={`opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0 bg-pashm text-cream text-xs font-sans px-3 py-2 rounded-lg whitespace-nowrap shadow-luxury pointer-events-none ${open ? 'hidden' : ''}`}>
          Chat with Zara ✨
        </span>

        {/* Only the circle is clickable */}
        <button
          onClick={() => setOpen(o => !o)}
          aria-label="Chat with Pashm assistant"
        >
          <div className={`relative w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 glow-green ${open ? 'bg-pashm-light' : 'bg-pashm'}`}>
            {/* Pulse ring */}
            {!open && <div className="absolute inset-0 rounded-full bg-pashm animate-ping opacity-20" />}

            {open ? (
              <X size={22} className="text-cream" />
            ) : (
              <MessageCircle size={22} className="text-cream" fill="currentColor" />
            )}

            {/* Unread badge */}
            {unread > 0 && !open && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-gold text-pashm text-[10px] font-sans font-bold rounded-full flex items-center justify-center border-2 border-white">
                {unread}
              </span>
            )}
          </div>
        </button>
      </div>
    </>
  );
}