import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { InteractiveGlowSection } from '../components/ElegantGlowSection.tsx';
import { SmartImage } from '../components/SmartImage.tsx';
import { ABOUT_IMAGE, BRAND_INFO, PROCESS_STEPS, WHY_EGROTHIX } from '../data/brandData.ts';

export function AboutPage() {
  return (
    <div>
      <InteractiveGlowSection className="border-b border-[#E6DFD3] dark:border-[#26211D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="text-xs text-[#5C534A] dark:text-[#B8AFA3] mb-4">
            <Link to="/" className="hover:underline">Home</Link> / <span>About</span>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <h1
                className="font-editorial text-3xl sm:text-5xl font-semibold text-[#2A0202] dark:text-[#F4EFE6] leading-tight"
                style={{ textWrap: 'balance' }}
              >
                More Than Marketing. A Growth Partnership.
              </h1>
              <p className="text-base sm:text-lg text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed">
                EGrothix was founded on a straightforward conviction: modern brands do not need disconnected vendors—they
                need a unified growth engine where brand strategy, creative direction, performance marketing, and web
                engineering work as one system.
              </p>
              <p className="text-sm sm:text-base text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed">
                We partner with founders, leadership teams, and growing enterprises across India and international
                markets to build digital flagships and acquisition channels that compound in value over time.
              </p>
              <div className="pt-2 flex flex-wrap gap-4">
                <Link
                  to="/get-started"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]"
                >
                  <span>Let's Grow</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center px-6 py-3.5 text-sm font-medium border border-[#E6DFD3] dark:border-[#2C2621] text-[#2A0202] dark:text-[#F4EFE6]"
                >
                  Explore Services
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="h-full min-h-[300px] border border-[#E6DFD3] dark:border-[#2C2621] overflow-hidden">
                <SmartImage
                  src={ABOUT_IMAGE}
                  alt="EGrothix creative direction and strategy workspace"
                  eager
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </InteractiveGlowSection>

      <section className="border-b border-[#E6DFD3] dark:border-[#26211D] bg-[#F4F0E8]/60 dark:bg-[#110F0D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#2A0202] dark:text-[#F4EFE6] mb-10">
            Built Around Your Growth.
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_EGROTHIX.map((item, idx) => (
              <div key={idx} className="p-6 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] space-y-2">
                <div className="font-mono-tabular text-xs text-[#B68B4C] dark:text-[#D4AB6E]">0{idx + 1}</div>
                <h3 className="text-base font-semibold text-[#1A1614] dark:text-[#F4EFE6]">{item.title}</h3>
                <p className="text-sm text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#2A0202] dark:text-[#F4EFE6] mb-10">
          How We Work: 01 to 06
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {PROCESS_STEPS.map((p) => (
            <div key={p.step} className="p-6 border border-[#E6DFD3] dark:border-[#26211D] space-y-2">
              <div className="font-mono-tabular text-sm font-semibold text-[#B68B4C] dark:text-[#D4AB6E]">
                {p.step} — {p.title}
              </div>
              <p className="text-sm text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed">{p.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 p-8 bg-[#2A0202] text-[#F4EFE6] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h3 className="font-editorial text-2xl font-semibold">Connect with EGrothix</h3>
            <p className="text-sm text-[#F4EFE6]/80 mt-1">
              Email: {BRAND_INFO.email} · WhatsApp: {BRAND_INFO.phoneDisplay} · Instagram: {BRAND_INFO.instagramHandle}
            </p>
          </div>
          <Link
            to="/contact"
            className="px-6 py-3 text-sm font-medium bg-[#D4AB6E] text-[#1A1614] whitespace-nowrap shrink-0"
          >
            Contact Us
          </Link>
        </div>
      </section>
    </div>
  );
}
