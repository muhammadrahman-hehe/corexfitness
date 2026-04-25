import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function PolicyPage({ title, lastUpdated, children }) {
  return (
    <div className="min-h-screen bg-[#FAFAF8] pt-28 pb-24">
      <div className="max-w-3xl mx-auto px-6 sm:px-10">

        {/* Back link */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs tracking-widest uppercase font-sans text-pashm-muted hover:text-pashm transition-colors mb-10"
        >
          <ArrowLeft size={13} strokeWidth={1.5} /> Back to Home
        </Link>

        {/* Header */}
        <div className="mb-12 pb-8 border-b border-gray-200">
          <p className="font-sans text-xs tracking-widest uppercase text-pashm-muted mb-3">Pashm</p>
          <h1 className="font-serif text-4xl md:text-5xl text-pashm font-light leading-tight mb-3">{title}</h1>
          {lastUpdated && (
            <p className="font-sans text-sm text-pashm-muted">Last updated: {lastUpdated}</p>
          )}
        </div>

        {/* Content */}
        <div className="policy-content font-sans text-base text-pashm leading-relaxed space-y-8">
          {children}
        </div>

        {/* Footer nav */}
        <div className="mt-16 pt-8 border-t border-gray-200">
          <p className="font-sans text-xs tracking-widest uppercase text-pashm-muted mb-4">Other Policies</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {[
              ['Return & Refund', '/policies/returns'],
              ['Privacy Policy', '/policies/privacy'],
              ['Terms of Service', '/policies/terms'],
              ['Shipping Policy', '/policies/shipping'],
              ['Contact Us', '/policies/contact'],
            ].map(([label, path]) => (
              <Link key={path} to={path}
                className="font-sans text-sm text-pashm-muted hover:text-pashm transition-colors underline underline-offset-4 decoration-gray-300 hover:decoration-pashm">
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
