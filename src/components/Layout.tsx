import { useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BUSINESS_CONFIG } from '../config/business';
import { buildMailtoUrl, buildSupportWhatsAppUrl } from '../utils/whatsapp';
import { useQuote } from '../context/QuoteContext';

const NAV_ITEMS = [
  { to: '/collection', label: 'Collection' },
  { to: '/design/celine-arch', label: '3D Studio' },
  { to: '/atelier', label: 'Atelier' },
  { to: '/order', label: 'Quote' },
];

export function Layout({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { selectedSuite } = useQuote();
  const location = useLocation();

  const studioPath = `/design/${selectedSuite.slug}`;
  const resolvedNav = NAV_ITEMS.map((item) =>
    item.label === '3D Studio' ? { ...item, to: studioPath } : item
  );

  const isStudioActive = location.pathname.startsWith('/design/');

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#2B1E17]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-[#E2D7C9] bg-[#FAF7F2]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1260px] items-center justify-between gap-8 px-5 sm:px-8">
          {/* Zone 1: Elegant Brand Logo Mark + Wordmark */}
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="inline-flex items-center gap-2.5 font-serif text-[23px] font-semibold tracking-[0.16em] text-[#2B1E17] whitespace-nowrap shrink-0"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0 text-[#B08D57]"
            >
              <path d="M12 2L21 12L12 22L3 12L12 2Z" stroke="currentColor" strokeWidth="1.2" />
              <path d="M8.5 9L12 16L15.5 9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>{BUSINESS_CONFIG.brandName}</span>
          </Link>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-[13.5px] font-medium text-[#5D4A3F]">
            {resolvedNav.map((item) => {
              const active =
                item.label === '3D Studio'
                  ? isStudioActive
                  : location.pathname === item.to;
              return (
                <NavLink
                  key={item.label}
                  to={item.to}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#2B1E17] ${
                    active ? 'text-[#2B1E17]' : ''
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[2px] h-px bg-[#B08D57]" />
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA (+ mobile menu toggle) */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/order"
              className="hidden sm:inline-flex items-center justify-center rounded-[4px] bg-[#2B1E17] px-4 py-2 text-xs font-medium tracking-[0.02em] text-[#FAF7F2] whitespace-nowrap shrink-0 transition-colors hover:bg-[#412F25]"
            >
              Request Quote
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[4px] border border-[#E2D7C9] text-[#2B1E17] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer menu */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile"
            className="border-t border-[#E2D7C9] bg-[#FAF7F2] px-5 py-4 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {resolvedNav.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 text-[15px] font-medium text-[#2B1E17] border-b border-[#EAE0D3] last:border-b-0"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/order"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-3 inline-flex w-full items-center justify-center rounded-[4px] bg-[#2B1E17] px-4 py-3 text-sm font-medium text-[#FAF7F2]"
              >
                Request Quote
              </Link>
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Elegant Boutique Footer */}
      <footer className="mt-20 border-t border-[#E2D7C9] bg-[#F3ECE2]/75">
        <div className="mx-auto max-w-[1260px] px-5 py-14 sm:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="inline-flex items-center gap-2.5 font-serif text-2xl font-semibold tracking-[0.16em] text-[#2B1E17]">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0 text-[#B08D57]"
                >
                  <path d="M12 2L21 12L12 22L3 12L12 2Z" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M8.5 9L12 16L15.5 9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>{BUSINESS_CONFIG.brandName}</span>
              </div>
              <p className="mt-3 max-w-sm text-[13.5px] leading-relaxed text-[#5D4A3F]">
                A private digital showroom for heirloom cotton wedding invitations. Inspect each design in 3D, calculate transparent estimates, download a PDF quotation, and finalize straight over WhatsApp.
              </p>
              <p className="mt-4 text-xs text-[#7C685C]">{BUSINESS_CONFIG.studioAddress}</p>
            </div>

            <div className="md:col-span-3">
              <h3 className="font-sans text-xs font-semibold tracking-[0.06em] uppercase text-[#2B1E17]">
                Showroom
              </h3>
              <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#5D4A3F]">
                <li>
                  <Link to="/collection" className="hover:text-[#2B1E17] transition-colors">
                    Invitation Collection
                  </Link>
                </li>
                <li>
                  <Link to={studioPath} className="hover:text-[#2B1E17] transition-colors">
                    Interactive 3D Studio
                  </Link>
                </li>
                <li>
                  <Link to="/order" className="hover:text-[#2B1E17] transition-colors">
                    Price Calculator &amp; Quote
                  </Link>
                </li>
                <li>
                  <Link to="/atelier" className="hover:text-[#2B1E17] transition-colors">
                    Craft &amp; Support
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="font-sans text-xs font-semibold tracking-[0.06em] uppercase text-[#2B1E17]">
                Direct Concierge
              </h3>
              <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#5D4A3F]">
                <li>
                  <a
                    href={buildSupportWhatsAppUrl('bespoke wedding invitation suite')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#2B1E17] underline decoration-[#CEBFA9] underline-offset-4 transition-colors"
                  >
                    WhatsApp Concierge ({BUSINESS_CONFIG.displayPhone})
                  </a>
                </li>
                <li>
                  <a
                    href={buildMailtoUrl(`${BUSINESS_CONFIG.brandName} Concierge Inquiry`)}
                    className="hover:text-[#2B1E17] underline decoration-[#CEBFA9] underline-offset-4 transition-colors"
                  >
                    {BUSINESS_CONFIG.supportEmail}
                  </a>
                </li>
                <li className="pt-1 text-xs text-[#7C685C]">{BUSINESS_CONFIG.businessHours}</li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#E2D7C9] pt-6 text-xs text-[#7C685C] sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} {BUSINESS_CONFIG.brandName}. All rights reserved.</p>
            <p>All pricing, 3D previews, and PDF quotations run directly in your browser.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
