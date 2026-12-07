import { ArrowUpRight, Instagram, Mail, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BRAND_INFO, SERVICES } from '../data/brandData.ts';

export function Footer() {
  return (
    <footer className="border-t border-[#E6DFD3] dark:border-[#26211D] bg-[#F4F0E8] dark:bg-[#110F0D] text-[#1A1614] dark:text-[#F4EFE6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="font-editorial text-2xl font-semibold text-[#2A0202] dark:text-[#D4AB6E]">
              {BRAND_INFO.name}
            </Link>
            <p className="text-sm text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed">
              {BRAND_INFO.tagline} Strategy, creative direction, performance marketing, and web engineering for brands
              ready to move forward.
            </p>
            <div className="pt-2 flex items-center gap-4">
              <a
                href={BRAND_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="EGrothix on Instagram"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2A0202] dark:text-[#D4AB6E] hover:underline"
              >
                <Instagram className="w-4 h-4" />
                <span>{BRAND_INFO.instagramHandle}</span>
              </a>
              <a
                href={BRAND_INFO.whatsappBase}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#032805] dark:text-[#D4AB6E] hover:underline"
              >
                <span>WhatsApp</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#2A0202] dark:text-[#D4AB6E] mb-4">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm text-[#5C534A] dark:text-[#B8AFA3]">
              <li><Link to="/" className="hover:text-[#2A0202] dark:hover:text-[#F4EFE6]">Home</Link></li>
              <li><Link to="/about" className="hover:text-[#2A0202] dark:hover:text-[#F4EFE6]">About EGrothix</Link></li>
              <li><Link to="/services" className="hover:text-[#2A0202] dark:hover:text-[#F4EFE6]">All Services</Link></li>
              <li><Link to="/portfolio" className="hover:text-[#2A0202] dark:hover:text-[#F4EFE6]">Portfolio & Case Studies</Link></li>
              <li><Link to="/pricing" className="hover:text-[#2A0202] dark:hover:text-[#F4EFE6]">Packages & Pricing</Link></li>
              <li><Link to="/get-started" className="hover:text-[#2A0202] dark:hover:text-[#F4EFE6]">Start a Project</Link></li>
              <li><Link to="/contact" className="hover:text-[#2A0202] dark:hover:text-[#F4EFE6]">Contact</Link></li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#2A0202] dark:text-[#D4AB6E] mb-4">
              Services
            </h3>
            <ul className="space-y-2.5 text-sm text-[#5C534A] dark:text-[#B8AFA3]">
              {SERVICES.map((s) => (
                <li key={s.id}>
                  <Link to={`/services/${s.slug}`} className="hover:text-[#2A0202] dark:hover:text-[#F4EFE6]">
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contact */}
          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#2A0202] dark:text-[#D4AB6E] mb-4">
              Direct Contact
            </h3>
            <ul className="space-y-3 text-sm text-[#5C534A] dark:text-[#B8AFA3]">
              <li>
                <a
                  href={`mailto:${BRAND_INFO.email}`}
                  className="inline-flex items-center gap-2 hover:text-[#2A0202] dark:hover:text-[#F4EFE6]"
                >
                  <Mail className="w-4 h-4 text-[#D4AB6E] shrink-0" />
                  <span>{BRAND_INFO.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:+${BRAND_INFO.phoneRaw}`}
                  className="inline-flex items-center gap-2 hover:text-[#2A0202] dark:hover:text-[#F4EFE6]"
                >
                  <Phone className="w-4 h-4 text-[#D4AB6E] shrink-0" />
                  <span className="font-mono-tabular">{BRAND_INFO.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={BRAND_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[#2A0202] dark:hover:text-[#F4EFE6]"
                >
                  <Instagram className="w-4 h-4 text-[#D4AB6E] shrink-0" />
                  <span>{BRAND_INFO.instagramHandle}</span>
                </a>
              </li>
            </ul>
            <div className="mt-6">
              <Link
                to="/get-started"
                className="inline-flex items-center justify-center px-4 py-2.5 text-xs font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614] hover:opacity-90 transition-opacity"
              >
                Start Your Project
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-[#E6DFD3] dark:border-[#26211D] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5C534A] dark:text-[#B8AFA3]">
          <p>© {new Date().getFullYear()} EGrothix. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy-policy" className="hover:text-[#2A0202] dark:hover:text-[#F4EFE6]">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#2A0202] dark:hover:text-[#F4EFE6]">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
