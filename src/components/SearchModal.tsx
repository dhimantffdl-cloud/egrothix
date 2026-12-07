import { ArrowRight, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PORTFOLIO_PROJECTS, PRICING_PACKAGES, SERVICES } from '../data/brandData.ts';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function SearchModal({ open, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | 'services' | 'packages' | 'portfolio'>('all');
  const navigate = useNavigate();

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items: Array<{ title: string; subtitle: string; type: string; path: string }> = [];

    if (category === 'all' || category === 'services') {
      SERVICES.forEach((s) => {
        if (!q || s.title.toLowerCase().includes(q) || s.shortDesc.toLowerCase().includes(q)) {
          items.push({
            title: s.title,
            subtitle: s.shortDesc,
            type: 'Service',
            path: `/services/${s.slug}`,
          });
        }
      });
    }

    if (category === 'all' || category === 'packages') {
      PRICING_PACKAGES.forEach((p) => {
        if (!q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)) {
          items.push({
            title: `${p.name} — ₹${p.priceInr.toLocaleString('en-IN')}/mo`,
            subtitle: p.description,
            type: 'Package',
            path: `/checkout?package=${p.id}`,
          });
        }
      });
    }

    if (category === 'all' || category === 'portfolio') {
      PORTFOLIO_PROJECTS.forEach((proj) => {
        if (!q || proj.title.toLowerCase().includes(q) || proj.summary.toLowerCase().includes(q)) {
          items.push({
            title: proj.title,
            subtitle: proj.summary,
            type: 'Case Study',
            path: `/portfolio/${proj.slug}`,
          });
        }
      });
    }

    return items;
  }, [query, category]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-20 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Search EGrothix"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{
              type: 'spring',
              damping: 28,
              stiffness: 360,
              mass: 0.8,
            }}
            className="w-full max-w-2xl bg-[#FAF8F5] dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#2C2621] shadow-2xl overflow-hidden"
          >
            <div className="p-4 border-b border-[#E6DFD3] dark:border-[#26211D] flex items-center gap-3">
              <Search className="w-5 h-5 text-[#D4AB6E] shrink-0" />
              <input
                type="text"
                autoFocus
                placeholder="Search services, packages, case studies..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 bg-transparent text-base text-[#1A1614] dark:text-[#F4EFE6] focus:outline-none placeholder:text-[#5C534A]/60 dark:placeholder:text-[#B8AFA3]/60"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="p-1.5 text-[#5C534A] dark:text-[#B8AFA3] hover:text-[#2A0202] dark:hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-4 py-2.5 border-b border-[#E6DFD3] dark:border-[#26211D] flex items-center gap-2 overflow-x-auto">
              {(['all', 'services', 'packages', 'portfolio'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1 text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                    category === cat
                      ? 'bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]'
                      : 'text-[#5C534A] dark:text-[#B8AFA3] hover:text-[#2A0202] dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="max-h-96 overflow-y-auto divide-y divide-[#E6DFD3] dark:divide-[#26211D]">
              {results.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <p className="text-sm font-medium text-[#2A0202] dark:text-[#F4EFE6]">
                    No matching services, packages, or case studies found.
                  </p>
                  <p className="text-xs text-[#5C534A] dark:text-[#B8AFA3]">
                    Try searching for SEO, Paid Advertising, Branding, or Web Design.
                  </p>
                </div>
              ) : (
                results.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      navigate(item.path);
                      onClose();
                    }}
                    className="w-full text-left p-4 hover:bg-[#F4F0E8] dark:hover:bg-[#1C1916] transition-colors flex items-center justify-between gap-4 group"
                  >
                    <div>
                      <div className="text-xs text-[#B68B4C] dark:text-[#D4AB6E] font-medium">{item.type}</div>
                      <div className="text-sm font-semibold text-[#1A1614] dark:text-[#F4EFE6] mt-0.5 group-hover:text-[#2A0202] dark:group-hover:text-[#D4AB6E] transition-colors">
                        {item.title}
                      </div>
                      <div className="text-xs text-[#5C534A] dark:text-[#B8AFA3] line-clamp-1 mt-0.5">
                        {item.subtitle}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#D4AB6E] shrink-0 group-hover:translate-x-1 transition-transform" />
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
