import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Globe,
  Layers,
  Megaphone,
  PenTool,
  Search,
  Share2,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ElegantShowcaseBand, InteractiveGlowSection } from '../components/ElegantGlowSection.tsx';
import { SmartImage } from '../components/SmartImage.tsx';
import { useApp } from '../context/AppContext.tsx';
import {
  ABOUT_IMAGE,
  HERO_IMAGE,
  PORTFOLIO_PROJECTS,
  PROCESS_STEPS,
  SERVICES,
  WHY_EGROTHIX,
} from '../data/brandData.ts';

interface ApprovedReview {
  id: number;
  author_name: string;
  company_role: string;
  rating: number;
  comment: string;
  created_at: string;
}

const SERVICE_ICONS: Record<string, typeof Search> = {
  seo: Search,
  'social-media': Share2,
  advertising: Megaphone,
  'web-design': Globe,
  branding: Layers,
  'content-creation': PenTool,
  'digital-strategy': Compass,
  'creative-campaigns': Sparkles,
};

export function HomePage() {
  const { t, trackEvent } = useApp();
  const [portfolioFilter, setPortfolioFilter] = useState<string>('All');
  const [reviews, setReviews] = useState<ApprovedReview[]>([]);

  useEffect(() => {
    fetch('/api/reviews')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.reviews)) {
          setReviews(data.reviews);
        }
      })
      .catch(() => {});
  }, []);

  const filteredPortfolio =
    portfolioFilter === 'All'
      ? PORTFOLIO_PROJECTS
      : PORTFOLIO_PROJECTS.filter((p) => p.category === portfolioFilter);

  // Divide services for the bespoke Bento-grid architectural layout
  const flagshipServices = SERVICES.slice(0, 2);
  const secondaryServices = SERVICES.slice(2);

  return (
    <div className="space-y-0">
      {/* A. HERO SECTION: Editorial Asymmetrical Layout */}
      <InteractiveGlowSection className="border-b border-[#E6DFD3] dark:border-[#26211D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Content Column */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 flex flex-col justify-center space-y-6"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#D4AB6E]" />
                <span className="text-xs font-medium tracking-widest uppercase text-[#B68B4C] dark:text-[#D4AB6E]">
                  EGrothix · Digital Marketing & Brand Strategy
                </span>
              </div>

              <h1
                className="font-editorial font-semibold tracking-tight text-[#2A0202] dark:text-[#F4EFE6] leading-[1.08]"
                style={{ fontSize: 'clamp(2.5rem, 4.2vw, 4.15rem)', textWrap: 'balance' }}
              >
                {t.hero.headline}
              </h1>

              <p className="text-base sm:text-lg text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed max-w-xl">
                {t.hero.subheadline}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/get-started"
                  onClick={() => trackEvent('cta_click', '/', { label: 'hero_lets_grow' })}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614] hover:opacity-95 hover:-translate-y-[3px] hover:shadow-lg transition-all duration-400 whitespace-nowrap active:scale-95"
                >
                  <span>{t.hero.primaryCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/services"
                  onClick={() => trackEvent('cta_click', '/', { label: 'hero_explore_services' })}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium border border-[#2A0202]/30 dark:border-[#D4AB6E]/40 text-[#2A0202] dark:text-[#F4EFE6] hover:border-[#D4AB6E] hover:bg-[#2A0202] hover:text-white dark:hover:bg-[#D4AB6E] dark:hover:text-[#1A1614] hover:-translate-y-[3px] transition-all duration-400 whitespace-nowrap active:scale-95"
                >
                  <span>{t.hero.secondaryCta}</span>
                </Link>
              </div>

              {/* Integrated Key Growth Metrics Bar */}
              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-[#E6DFD3] dark:border-[#26211D]">
                <div>
                  <div className="font-mono-tabular text-xl sm:text-2xl font-semibold text-[#2A0202] dark:text-[#D4AB6E]">
                    ₹42Cr+
                  </div>
                  <div className="text-[11px] text-[#5C534A] dark:text-[#B8AFA3] tracking-wide mt-0.5">
                    Pipeline Delivered
                  </div>
                </div>
                <div>
                  <div className="font-mono-tabular text-xl sm:text-2xl font-semibold text-[#2A0202] dark:text-[#D4AB6E]">
                    3.8x
                  </div>
                  <div className="text-[11px] text-[#5C534A] dark:text-[#B8AFA3] tracking-wide mt-0.5">
                    Average ROAS
                  </div>
                </div>
                <div>
                  <div className="font-mono-tabular text-xl sm:text-2xl font-semibold text-[#2A0202] dark:text-[#D4AB6E]">
                    98.4%
                  </div>
                  <div className="text-[11px] text-[#5C534A] dark:text-[#B8AFA3] tracking-wide mt-0.5">
                    Client Retention
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Layered Visual Column */}
            <motion.div
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 relative"
            >
              <div className="relative h-full min-h-[340px] sm:min-h-[420px] border border-[#E6DFD3] dark:border-[#2C2621] overflow-hidden shadow-sm bg-white dark:bg-[#141210]">
                <SmartImage
                  src={HERO_IMAGE}
                  alt="EGrothix architectural digital marketing and strategy studio"
                  eager
                  className="w-full h-full object-cover"
                />

                {/* Overlapping Floating Growth Card */}
                <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 max-w-[220px] p-4 bg-[#2A0202]/95 text-[#F4EFE6] border border-[#D4AB6E]/40 backdrop-blur-md shadow-xl space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[#D4AB6E] text-[10px] font-mono tracking-widest uppercase">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Compounding Curve</span>
                  </div>
                  <div className="font-mono-tabular text-lg font-semibold text-white">
                    +340% Velocity
                  </div>
                  <p className="text-[10px] text-[#F4EFE6]/75 leading-tight">
                    Structured full-funnel strategy outcompounding fragmented agency tactics.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </InteractiveGlowSection>

      {/* B. TRUST / INTRODUCTION SECTION */}
      <section className="border-b border-[#E6DFD3] dark:border-[#26211D] bg-[#F4F0E8]/50 dark:bg-[#110F0D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="h-full min-h-[280px] border border-[#E6DFD3] dark:border-[#2C2621] overflow-hidden">
                <SmartImage
                  src={ABOUT_IMAGE}
                  alt="EGrothix brand strategy and creative direction atelier"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
              <div className="text-xs font-medium tracking-wider text-[#B68B4C] dark:text-[#D4AB6E]">
                Growth Partnership
              </div>
              <h2
                className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#2A0202] dark:text-[#F4EFE6]"
                style={{ textWrap: 'balance' }}
              >
                {t.trust.headline}
              </h2>
              <p className="text-base text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed max-w-2xl">
                {t.trust.body}
              </p>
              <p className="text-sm text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed max-w-2xl">
                Rather than treating design, search, paid media, and web engineering as disconnected silos, we unify them
                into one coherent growth system tailored to your commercial stage.
              </p>
              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#2A0202] dark:text-[#D4AB6E] hover:underline"
                >
                  <span>Discover How EGrothix Works</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. CAPABILITIES & SERVICES: Bespoke Bento Grid Layout */}
      <InteractiveGlowSection className="border-b border-[#E6DFD3] dark:border-[#26211D]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl space-y-3">
              <div className="text-xs font-medium tracking-wider text-[#B68B4C] dark:text-[#D4AB6E]">
                Our Capabilities
              </div>
              <h2
                className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#2A0202] dark:text-[#F4EFE6]"
                style={{ textWrap: 'balance' }}
              >
                {t.sections.servicesTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#5C534A] dark:text-[#B8AFA3]">
                {t.sections.servicesSubtitle}
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#2A0202] dark:text-[#D4AB6E] hover:underline whitespace-nowrap shrink-0"
            >
              <span>View All 8 Services</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="space-y-6">
            {/* Top Tier: Two Wide Flagship Bento Hero Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {flagshipServices.map((service) => {
                const IconComponent = SERVICE_ICONS[service.slug] || Compass;
                return (
                  <div
                    key={service.id}
                    className="p-8 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] flex flex-col justify-between hover:border-[#D4AB6E] transition-all duration-300 group shadow-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-5">
                        <span className="font-mono-tabular text-xs font-semibold text-[#B68B4C] dark:text-[#D4AB6E] px-2.5 py-1 bg-[#F4F0E8] dark:bg-[#1C1916]">
                          CORE {service.number}
                        </span>
                        <IconComponent className="w-5 h-5 text-[#2A0202] dark:text-[#D4AB6E]" />
                      </div>
                      <h3 className="text-xl font-semibold text-[#1A1614] dark:text-[#F4EFE6] mb-3">
                        {service.title}
                      </h3>
                      <p className="text-sm text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed mb-6">
                        {service.shortDesc}
                      </p>

                      {/* Deliverables Pills */}
                      <div className="flex flex-wrap gap-2 pt-2">
                        {service.deliverables.slice(0, 3).map((d, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 bg-[#FAF8F5] dark:bg-[#1C1916] border border-[#E6DFD3]/80 dark:border-[#2C2621] text-[#5C534A] dark:text-[#B8AFA3]"
                          >
                            <CheckCircle2 className="w-3 h-3 text-[#D4AB6E]" />
                            <span>{d}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-8 pt-5 border-t border-[#E6DFD3]/70 dark:border-[#26211D] flex items-center justify-between">
                      <Link
                        to={`/services/${service.slug}`}
                        className="inline-flex items-center gap-2 text-xs font-medium text-[#2A0202] dark:text-[#D4AB6E] hover:underline"
                      >
                        <span>Explore Full Scope</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </Link>
                      <span className="text-[11px] font-mono-tabular text-[#5C534A]/70 dark:text-[#B8AFA3]/70">
                        {service.timeline}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Tier: 6 Modular Capability Cards (3x2 Grid) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {secondaryServices.map((service) => {
                const IconComponent = SERVICE_ICONS[service.slug] || Compass;
                return (
                  <div
                    key={service.id}
                    className="p-6 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] flex flex-col justify-between hover:border-[#D4AB6E] transition-colors group"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="font-mono-tabular text-xs font-medium text-[#B68B4C] dark:text-[#D4AB6E]">
                          {service.number}
                        </span>
                        <IconComponent className="w-4 h-4 text-[#2A0202] dark:text-[#D4AB6E]" />
                      </div>
                      <h3 className="text-base font-semibold text-[#1A1614] dark:text-[#F4EFE6] mb-2">
                        {service.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed line-clamp-3">
                        {service.shortDesc}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#E6DFD3]/70 dark:border-[#26211D]">
                      <Link
                        to={`/services/${service.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2A0202] dark:text-[#D4AB6E] hover:underline"
                      >
                        <span>Explore Service</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </InteractiveGlowSection>

      {/* D. WHY EGROTHIX (Deep Burgundy Editorial Band) */}
      <InteractiveGlowSection orbVariant="maroon" className="bg-[#2A0202] text-[#F4EFE6] border-b border-[#D4AB6E]/20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24"
        >
          <div className="max-w-2xl space-y-3 mb-12">
            <div className="text-xs font-medium tracking-wider text-[#D4AB6E]">Why EGrothix</div>
            <h2
              className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-semibold text-white"
              style={{ textWrap: 'balance' }}
            >
              {t.sections.whyTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#F4EFE6]/80">{t.sections.whySubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_EGROTHIX.map((item, idx) => (
              <div
                key={idx}
                className="p-6 border border-[#D4AB6E]/25 bg-[#1F0101]/60 space-y-3 hover:border-[#D4AB6E]/60 transition-colors"
              >
                <div className="font-mono-tabular text-xs font-semibold text-[#D4AB6E]">
                  0{idx + 1}
                </div>
                <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                <p className="text-sm text-[#F4EFE6]/75 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </InteractiveGlowSection>

      {/* E. OUR PROCESS: Connected Progressive Flow */}
      <InteractiveGlowSection className="border-b border-[#E6DFD3] dark:border-[#26211D]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24"
        >
          <div className="max-w-2xl space-y-3 mb-12">
            <div className="text-xs font-medium tracking-wider text-[#B68B4C] dark:text-[#D4AB6E]">
              Methodology
            </div>
            <h2
              className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#2A0202] dark:text-[#F4EFE6]"
              style={{ textWrap: 'balance' }}
            >
              {t.sections.processTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#5C534A] dark:text-[#B8AFA3]">
              {t.sections.processSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PROCESS_STEPS.map((p) => (
              <div
                key={p.step}
                className="p-6 bg-[#FAF8F5] dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] space-y-3 hover:border-[#D4AB6E] transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 flex items-center justify-center font-mono-tabular text-xs font-semibold border border-[#D4AB6E] text-[#B68B4C] dark:text-[#D4AB6E]">
                    {p.step}
                  </span>
                  <span className="font-semibold text-sm text-[#1A1614] dark:text-[#F4EFE6]">
                    {p.title}
                  </span>
                </div>
                <p className="text-sm text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed">
                  {p.description}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </InteractiveGlowSection>

      {/* F. PORTFOLIO: Editorial Showcase Layout */}
      <section className="border-b border-[#E6DFD3] dark:border-[#26211D] bg-[#F4F0E8]/40 dark:bg-[#110F0D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl space-y-3">
              <div className="text-xs font-medium tracking-wider text-[#B68B4C] dark:text-[#D4AB6E]">
                Portfolio
              </div>
              <h2
                className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#2A0202] dark:text-[#F4EFE6]"
                style={{ textWrap: 'balance' }}
              >
                {t.sections.portfolioTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#5C534A] dark:text-[#B8AFA3]">
                {t.sections.portfolioSubtitle}
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#E6DFD3]/60 dark:bg-[#1C1916] self-start">
              {['All', 'Branding', 'Web Design', 'Performance'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setPortfolioFilter(cat)}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    portfolioFilter === cat
                      ? 'bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]'
                      : 'text-[#5C534A] dark:text-[#B8AFA3] hover:text-[#2A0202] dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-8">
            {/* Spotlight Featured Case Study */}
            {filteredPortfolio.length > 0 && (
              <article className="bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] grid grid-cols-1 lg:grid-cols-12 overflow-hidden shadow-xs hover:border-[#D4AB6E] transition-colors">
                <div className="lg:col-span-7 min-h-[300px] border-b lg:border-b-0 lg:border-r border-[#E6DFD3] dark:border-[#26211D]">
                  <SmartImage
                    src={filteredPortfolio[0].image}
                    alt={filteredPortfolio[0].title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="lg:col-span-5 p-8 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-[#B68B4C] dark:text-[#D4AB6E]">
                      <span>{filteredPortfolio[0].category}</span>
                      <span>·</span>
                      <span>{filteredPortfolio[0].label}</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-semibold text-[#1A1614] dark:text-[#F4EFE6] leading-snug">
                      {filteredPortfolio[0].title}
                    </h3>
                    <p className="text-sm text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed">
                      {filteredPortfolio[0].summary}
                    </p>

                    <div className="pt-2 flex flex-wrap gap-2">
                      {filteredPortfolio[0].deliverables.slice(0, 3).map((d, i) => (
                        <span
                          key={i}
                          className="text-[11px] px-2.5 py-1 bg-[#FAF8F5] dark:bg-[#1C1916] border border-[#E6DFD3] dark:border-[#2C2621] text-[#5C534A] dark:text-[#B8AFA3]"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Link
                      to={`/portfolio/${filteredPortfolio[0].slug}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614] hover:opacity-95 transition-opacity"
                    >
                      <span>Explore Case Study</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            )}

            {/* Secondary Dual Case Studies */}
            {filteredPortfolio.length > 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {filteredPortfolio.slice(1).map((project) => (
                  <article
                    key={project.id}
                    className="bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] flex flex-col justify-between hover:border-[#D4AB6E] transition-colors"
                  >
                    <div>
                      <div className="aspect-16/10 overflow-hidden border-b border-[#E6DFD3] dark:border-[#26211D]">
                        <SmartImage
                          src={project.image}
                          alt={project.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-6 space-y-3">
                        <div className="flex items-center gap-2 text-xs text-[#B68B4C] dark:text-[#D4AB6E]">
                          <span>{project.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.label}</span>
                        </div>
                        <h3 className="text-lg font-semibold text-[#1A1614] dark:text-[#F4EFE6]">
                          {project.title}
                        </h3>
                        <p className="text-sm text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed">
                          {project.summary}
                        </p>
                      </div>
                    </div>
                    <div className="px-6 pb-6 pt-2">
                      <Link
                        to={`/portfolio/${project.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2A0202] dark:text-[#D4AB6E] hover:underline"
                      >
                        <span>View Case Study</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* G. TESTIMONIALS */}
      <InteractiveGlowSection className="border-b border-[#E6DFD3] dark:border-[#26211D]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl space-y-2">
              <div className="text-xs font-medium tracking-wider text-[#B68B4C] dark:text-[#D4AB6E]">
                Testimonials
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#2A0202] dark:text-[#F4EFE6]">
                {t.sections.testimonialsTitle}
              </h2>
              <p className="text-sm text-[#5C534A] dark:text-[#B8AFA3]">
                {t.sections.testimonialsSubtitle}
              </p>
            </div>
            <Link
              to="/dashboard"
              className="text-xs font-medium text-[#2A0202] dark:text-[#D4AB6E] hover:underline whitespace-nowrap"
            >
              Client? Submit a Verified Review →
            </Link>
          </div>

          {reviews.length === 0 ? (
            <div className="p-8 bg-[#F4F0E8]/70 dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] max-w-3xl">
              <div className="text-xs font-medium text-[#B68B4C] dark:text-[#D4AB6E] mb-2">
                Client Review Placeholder
              </div>
              <p className="text-base text-[#1A1614] dark:text-[#F4EFE6] leading-relaxed">
                “EGrothix publishes only genuine, verified client reviews submitted through our client portal and
                approved by our team. Partner with us to build your brand's growth story.”
              </p>
              <div className="mt-4 text-xs text-[#5C534A] dark:text-[#B8AFA3]">
                Verified Client Feedback · Published Upon Project Completion
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-6 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-1 text-[#D4AB6E]" aria-label={`${rev.rating} out of 5 stars`}>
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm text-[#1A1614] dark:text-[#F4EFE6] leading-relaxed">“{rev.comment}”</p>
                  </div>
                  <div className="pt-3 border-t border-[#E6DFD3]/70 dark:border-[#26211D]">
                    <div className="text-sm font-semibold text-[#2A0202] dark:text-[#F4EFE6]">{rev.author_name}</div>
                    <div className="text-xs text-[#5C534A] dark:text-[#B8AFA3]">{rev.company_role}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </InteractiveGlowSection>

      {/* G2. EXPERIENCE ELEGANCE SHOWCASE */}
      <ElegantShowcaseBand />

      {/* H. FINAL ARCHITECTURAL CTA */}
      <InteractiveGlowSection orbVariant="maroon" className="bg-[#032805] text-[#F4EFE6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <h2
              className="font-editorial text-3xl sm:text-4xl font-semibold text-white"
              style={{ textWrap: 'balance' }}
            >
              {t.sections.finalCtaTitle}
            </h2>
            <p className="text-base text-[#F4EFE6]/80">{t.sections.finalCtaBody}</p>
          </div>
          <Link
            to="/get-started"
            onClick={() => trackEvent('cta_click', '/', { label: 'final_cta_start_project' })}
            className="inline-flex items-center gap-2.5 px-8 py-4 text-sm font-medium bg-[#D4AB6E] text-[#1A1614] hover:bg-[#E0BC84] hover:-translate-y-[3px] hover:shadow-lg transition-all duration-400 whitespace-nowrap shrink-0 active:scale-95"
          >
            <span>{t.sections.finalCtaButton}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </InteractiveGlowSection>
    </div>
  );
}
