import { Instagram, Mail, Phone } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { InteractiveGlowSection } from '../components/ElegantGlowSection.tsx';
import { ProjectEnquiryForm } from '../components/ProjectEnquiryForm.tsx';
import { BRAND_INFO } from '../data/brandData.ts';

export function GetStartedPage() {
  const [searchParams] = useSearchParams();
  const defaultService = searchParams.get('service') || '';

  return (
    <InteractiveGlowSection className="border-b border-[#E6DFD3] dark:border-[#26211D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <div className="text-xs text-[#5C534A] dark:text-[#B8AFA3] mb-4">
        <Link to="/" className="hover:underline">Home</Link> / <span>Start Your Project</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="text-xs font-medium tracking-wider text-[#B68B4C] dark:text-[#D4AB6E]">
            Project Enquiry
          </div>
          <h1
            className="font-editorial text-3xl sm:text-5xl font-semibold text-[#2A0202] dark:text-[#F4EFE6]"
            style={{ textWrap: 'balance' }}
          >
            Let's Build Your Growth Engine.
          </h1>
          <p className="text-base text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed">
            Share your brand, objectives, and timeline. Our strategy team reviews every brief personally and responds
            with a structured plan.
          </p>

          <div className="p-6 bg-[#2A0202] text-[#F4EFE6] space-y-4">
            <div className="text-xs font-medium text-[#D4AB6E]">Direct Channels</div>
            <div className="space-y-3 text-sm">
              <a href={`mailto:${BRAND_INFO.email}`} className="flex items-center gap-2.5 hover:text-[#D4AB6E]">
                <Mail className="w-4 h-4 text-[#D4AB6E]" />
                <span>{BRAND_INFO.email}</span>
              </a>
              <a href={`tel:+${BRAND_INFO.phoneRaw}`} className="flex items-center gap-2.5 hover:text-[#D4AB6E]">
                <Phone className="w-4 h-4 text-[#D4AB6E]" />
                <span className="font-mono-tabular">{BRAND_INFO.phoneDisplay}</span>
              </a>
              <a
                href={BRAND_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 hover:text-[#D4AB6E]"
              >
                <Instagram className="w-4 h-4 text-[#D4AB6E]" />
                <span>{BRAND_INFO.instagramHandle}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-10 bg-white/95 dark:bg-[#141210]/95 backdrop-blur-xs border border-[#E6DFD3] dark:border-[#26211D]">
          <ProjectEnquiryForm defaultService={defaultService} />
        </div>
      </div>
      </div>
    </InteractiveGlowSection>
  );
}
