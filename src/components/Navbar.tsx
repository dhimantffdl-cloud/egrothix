import { Globe, Menu, Moon, Search, Sun, User, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.tsx';
import { SearchModal } from './SearchModal.tsx';

export function Navbar() {
  const { user, resolvedTheme, toggleTheme, lang, setLang, t, trackEvent } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { to: '/', label: t.nav.home },
    { to: '/about', label: t.nav.about },
    { to: '/services', label: t.nav.services },
    { to: '/portfolio', label: t.nav.portfolio },
    { to: '/pricing', label: t.nav.pricing },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-16 border-b border-[#E6DFD3] dark:border-[#26211D] bg-[#FAF8F5]/95 dark:bg-[#0B0A09]/95 backdrop-blur-md transition-colors">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="font-editorial text-xl sm:text-2xl font-semibold tracking-tight text-[#2A0202] dark:text-[#D4AB6E] whitespace-nowrap shrink-0 group flex items-center gap-1.5"
            >
              <span>EGrothix</span>
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#D4AB6E] opacity-75 group-hover:scale-125 transition-transform" />
            </Link>

            {/* Minimal Tech Agency Indicator */}
            <div className="hidden xl:inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#D4AB6E]/10 dark:bg-[#D4AB6E]/15 border border-[#D4AB6E]/30 text-[9px] font-mono text-[#B68B4C] dark:text-[#D4AB6E] tracking-widest uppercase select-none">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>CORE // ONLINE</span>
            </div>
          </div>

          {/* Zone 2: Concise Single-Line Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium" aria-label="Main Navigation">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`whitespace-nowrap shrink-0 py-1 transition-all border-b-2 ${
                  isActive(item.to)
                    ? 'border-[#D4AB6E] text-[#2A0202] dark:text-[#F4EFE6] font-semibold'
                    : 'border-transparent text-[#5C534A] dark:text-[#B8AFA3] hover:text-[#2A0202] dark:hover:text-[#F4EFE6]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: Utility Controls & Primary CTA */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search site"
              className="p-2 text-[#5C534A] dark:text-[#B8AFA3] hover:text-[#2A0202] dark:hover:text-[#D4AB6E] active:scale-90 transition-all"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
              aria-label="Switch language"
              className="hidden sm:inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-[#5C534A] dark:text-[#B8AFA3] hover:text-[#2A0202] dark:hover:text-[#F4EFE6] active:scale-95 transition-all whitespace-nowrap shrink-0"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'EN' : 'HI'}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 text-[#5C534A] dark:text-[#B8AFA3] hover:text-[#2A0202] dark:hover:text-[#D4AB6E] active:scale-90 transition-all"
            >
              {resolvedTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user ? (
              <Link
                to={user.role === 'admin' ? '/admin' : '/dashboard'}
                aria-label="User Account"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E6DFD3] dark:border-[#2C2621] text-[#2A0202] dark:text-[#F4EFE6] hover:border-[#D4AB6E] active:scale-95 transition-all whitespace-nowrap shrink-0"
              >
                <User className="w-3.5 h-3.5 text-[#D4AB6E]" />
                <span className="truncate max-w-[90px]">{user.name.split(' ')[0]}</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="hidden sm:inline-flex text-xs font-medium text-[#5C534A] dark:text-[#B8AFA3] hover:text-[#2A0202] dark:hover:text-[#F4EFE6] active:scale-95 transition-all whitespace-nowrap shrink-0 px-2 py-1.5"
              >
                {t.nav.login}
              </Link>
            )}

            <Link
              to="/get-started"
              onClick={() => trackEvent('cta_click', location.pathname, { label: 'nav_lets_grow' })}
              className="inline-flex items-center justify-center px-4 sm:px-5 py-2 text-xs sm:text-sm font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614] hover:opacity-95 active:scale-95 transition-all whitespace-nowrap shrink-0"
            >
              {t.nav.letsGrow}
            </Link>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'Close Navigation' : 'Open Navigation'}
              className="lg:hidden p-2 text-[#2A0202] dark:text-[#F4EFE6] active:scale-90 transition-all"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer with Physical Spring Easing */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="lg:hidden border-b border-[#E6DFD3] dark:border-[#26211D] bg-[#FAF8F5]/98 dark:bg-[#0B0A09]/98 backdrop-blur-md px-4 py-5 space-y-4 overflow-hidden"
            >
              <nav className="flex flex-col space-y-3">
                {navLinks.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`text-base font-medium py-1 transition-colors ${
                      isActive(item.to)
                        ? 'text-[#2A0202] dark:text-[#D4AB6E] font-semibold'
                        : 'text-[#5C534A] dark:text-[#B8AFA3]'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  to="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="text-base font-medium py-1 text-[#5C534A] dark:text-[#B8AFA3]"
                >
                  {t.nav.contact}
                </Link>
              </nav>

              <div className="pt-3 border-t border-[#E6DFD3] dark:border-[#26211D] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#E6DFD3] dark:border-[#2C2621] text-[#2A0202] dark:text-[#F4EFE6] active:scale-95 transition-all"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>{lang === 'en' ? 'Hindi (HI)' : 'English (EN)'}</span>
                </button>

                {user ? (
                  <Link
                    to={user.role === 'admin' ? '/admin' : '/dashboard'}
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#032805] text-[#F4EFE6] active:scale-95 transition-all"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>{user.role === 'admin' ? t.nav.admin : t.nav.dashboard}</span>
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center px-4 py-2 text-xs font-medium border border-[#E6DFD3] dark:border-[#2C2621] text-[#2A0202] dark:text-[#F4EFE6] active:scale-95 transition-all"
                  >
                    {t.nav.login}
                  </Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
