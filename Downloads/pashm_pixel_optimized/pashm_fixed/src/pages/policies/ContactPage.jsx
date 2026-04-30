import PolicyPage from '../../components/PolicyPage.jsx';
import { Mail, MessageCircle, Clock } from 'lucide-react';

export default function ContactPage() {
  return (
    <PolicyPage title="Contact Us">

      <p className="text-pashm-muted">
        Have a question or need help with your order? Our team is always ready to assist you.
      </p>

      <div className="grid sm:grid-cols-2 gap-6 mt-4">

        <a href="mailto:pashmshop@gmail.com"
          className="group flex items-start gap-4 bg-white border border-gray-100 px-6 py-5 hover:border-pashm transition-colors duration-200">
          <div className="w-10 h-10 bg-pashm/5 flex items-center justify-center shrink-0 group-hover:bg-pashm/10 transition-colors">
            <Mail size={18} strokeWidth={1.5} className="text-pashm" />
          </div>
          <div>
            <p className="font-sans text-xs tracking-widest uppercase text-pashm-muted mb-1">Email</p>
            <p className="font-sans text-base text-pashm group-hover:underline underline-offset-2 decoration-gray-300">
              pashmshop@gmail.com
            </p>
          </div>
        </a>

        <a href="https://wa.me/923095798850" target="_blank" rel="noreferrer"
          className="group flex items-start gap-4 bg-white border border-gray-100 px-6 py-5 hover:border-pashm transition-colors duration-200">
          <div className="w-10 h-10 bg-pashm/5 flex items-center justify-center shrink-0 group-hover:bg-pashm/10 transition-colors">
            <MessageCircle size={18} strokeWidth={1.5} className="text-pashm" />
          </div>
          <div>
            <p className="font-sans text-xs tracking-widest uppercase text-pashm-muted mb-1">WhatsApp</p>
            <p className="font-sans text-base text-pashm group-hover:underline underline-offset-2 decoration-gray-300">
              03095798850
            </p>
          </div>
        </a>

      </div>

      <div className="flex items-center gap-3 bg-gray-50 border border-gray-100 px-5 py-4 mt-2">
        <Clock size={16} strokeWidth={1.5} className="text-pashm-muted shrink-0" />
        <p className="font-sans text-sm text-pashm-muted">
          Response time: <span className="text-pashm font-medium">within 24 hours</span>
        </p>
      </div>

    </PolicyPage>
  );
}
