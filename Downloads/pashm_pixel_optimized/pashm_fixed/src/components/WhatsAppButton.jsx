// ── WhatsAppButton.jsx — with Meta Pixel tracking ────────────────────────────
const WHATSAPP_NUMBER  = '923201101505';
const WHATSAPP_MESSAGE = encodeURIComponent('Hi Pashm! 👋 I have a question about your shirts.');

function trackWhatsApp() {
  if (typeof window.fbq !== 'function') return;
  // Standard Meta event for contact/lead intent
  window.fbq('track', 'Contact');
  // Custom event for more granular tracking in Meta Events Manager
  window.fbq('trackCustom', 'WhatsAppClick', { channel: 'whatsapp' });
}

export default function WhatsAppButton() {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MESSAGE}`;

  return (
    <div className="fixed bottom-6 right-6 z-50 group flex items-center gap-3">
      {/* Tooltip — not clickable */}
      <span className="opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0 bg-[#1a1a1a] text-white text-xs font-sans px-3 py-2 rounded-lg whitespace-nowrap shadow-lg pointer-events-none">
        Chat with us on WhatsApp
      </span>

      {/* Only the green circle is clickable */}
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        onClick={trackWhatsApp}
      >
        <div className="relative w-14 h-14 bg-[#25D366] rounded-full shadow-xl flex items-center justify-center hover:scale-110 transition-transform duration-300 active:scale-95">
          <div className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-25" />
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="white"
            className="w-7 h-7 relative z-10"
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
            <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.532 5.858L.057 23.882a.5.5 0 0 0 .611.65l6.278-1.643A11.944 11.944 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.9 0-3.67-.513-5.184-1.408l-.372-.218-3.862 1.011 1.03-3.762-.24-.386A9.961 9.961 0 0 1 2 12c0-5.514 4.486-10 10-10s10 4.486 10 10-4.486 10-10 10z"/>
          </svg>
        </div>
      </a>
    </div>
  );
}
