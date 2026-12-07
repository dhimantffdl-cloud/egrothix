import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext.tsx';
import { SERVICES } from '../data/brandData.ts';

export function ServicesPage() {
  const { slug } = useParams<{ slug?: string }>();
  const { trackEvent } = useApp();

  const selectedService = slug ? SERVICES.find((s) => s.slug === slug) : undefined;

  useEffect(() => {
    if (selectedService) {
      trackEvent('service_visit', `/services/${selectedService.slug}`, { service: selectedService.title });
    }
  }, [selectedService, trackEvent]);

  if (slug && !selectedService) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-editorial text-3xl font-semibold text-[#2A0202] dark:text-[#F4EFE6]">Service Not Found</h1>
        <p className="text-sm text-[#5C534A] dark:text-[#B8AFA3]">
          The requested service page could not be found. Explore all eight EGrothix capabilities below.
        </p>
        <Link
          to="/services"
          className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]"
        >
          View All Services
        </Link>
      </div>
    );
  }

  if (selectedService) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="flex items-center justify-between gap-4 mb-8 text-xs text-[#5C534A] dark:text-[#B8AFA3]">
          <div>
            <Link to="/" className="hover:underline">Home</Link> /{' '}
            <Link to="/services" className="hover:underline">Services</Link> /{' '}
            <span className="text-[#2A0202] dark:text-[#D4AB6E] font-medium">{selectedService.title}</span>
          </div>
          <Link to="/services" className="inline-flex items-center gap-1.5 hover:text-[#2A0202] dark:hover:text-white">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Services</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-6">
            <div className="font-mono-tabular text-xs font-medium text-[#B68B4C] dark:text-[#D4AB6E]">
              Capability {selectedService.number} · {selectedService.timeline}
            </div>
            <h1
              className="font-editorial text-3xl sm:text-5xl font-semibold text-[#2A0202] dark:text-[#F4EFE6]"
              style={{ textWrap: 'balance' }}
            >
              {selectedService.title}
            </h1>
            <p className="text-base sm:text-lg text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed">
              {selectedService.fullDesc}
            </p>

            <div className="pt-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#2A0202] dark:text-[#D4AB6E] mb-4">
                Core Deliverables
              </h2>
              <ul className="space-y-3">
                {selectedService.deliverables.map((del, i) => (
                  <li
                    key={i}
                    className="p-4 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] flex items-center gap-3 text-sm text-[#1A1614] dark:text-[#F4EFE6]"
                  >
                    <Check className="w-4 h-4 text-[#032805] dark:text-[#D4AB6E] shrink-0" />
                    <span>{del}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="p-8 bg-[#2A0202] text-[#F4EFE6] space-y-6">
              <div className="text-xs font-medium text-[#D4AB6E]">Ideal Engagement Fit</div>
              <p className="text-base leading-relaxed">{selectedService.idealFor}</p>
              <div className="pt-4 border-t border-[#D4AB6E]/25 space-y-3">
                <Link
                  to={`/get-started?service=${encodeURIComponent(selectedService.title)}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium bg-[#D4AB6E] text-[#1A1614] hover:bg-[#E0BC84] transition-colors"
                >
                  <span>Start {selectedService.title}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/pricing"
                  className="w-full inline-flex items-center justify-center px-6 py-3 text-xs font-medium border border-[#D4AB6E]/40 text-[#F4EFE6] hover:border-[#D4AB6E]"
                >
                  Compare Monthly Packages
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <div className="text-xs text-[#5C534A] dark:text-[#B8AFA3] mb-4">
        <Link to="/" className="hover:underline">Home</Link> / <span>Services</span>
      </div>
      <div className="max-w-2xl space-y-3 mb-12">
        <h1
          className="font-editorial text-3xl sm:text-5xl font-semibold text-[#2A0202] dark:text-[#F4EFE6]"
          style={{ textWrap: 'balance' }}
        >
          Digital Marketing & Brand Capabilities
        </h1>
        <p className="text-base text-[#5C534A] dark:text-[#B8AFA3]">
          Every EGrothix service is structured to work independently or as part of an integrated growth retainer.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {SERVICES.map((s) => (
          <div
            key={s.id}
            className="p-8 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] flex flex-col justify-between space-y-6"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-[#B68B4C] dark:text-[#D4AB6E]">
                <span className="font-mono-tabular font-semibold">{s.number}</span>
                <span>{s.timeline}</span>
              </div>
              <h2 className="text-xl font-semibold text-[#2A0202] dark:text-[#F4EFE6]">{s.title}</h2>
              <p className="text-sm text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed">{s.fullDesc}</p>
            </div>

            <div className="pt-4 border-t border-[#E6DFD3]/70 dark:border-[#26211D] flex items-center justify-between">
              <Link
                to={`/services/${s.slug}`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2A0202] dark:text-[#D4AB6E] hover:underline"
              >
                <span>View Deliverables</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to={`/get-started?service=${encodeURIComponent(s.title)}`}
                className="text-xs font-medium px-3.5 py-2 bg-[#F4F0E8] dark:bg-[#1C1916] text-[#2A0202] dark:text-[#F4EFE6] hover:bg-[#D4AB6E] hover:text-[#1A1614] transition-colors"
              >
                Enquire
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
