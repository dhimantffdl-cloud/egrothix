import { ArrowUpRight, Instagram, Mail, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProjectEnquiryForm } from '../components/ProjectEnquiryForm.tsx';
import { BRAND_INFO } from '../data/brandData.ts';

export function ContactPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <div className="text-xs text-[#5C534A] dark:text-[#B8AFA3] mb-4">
        <Link to="/" className="hover:underline">Home</Link> / <span>Contact</span>
      </div>

      <div className="max-w-2xl space-y-3 mb-12">
        <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#2A0202] dark:text-[#F4EFE6]">
          Contact EGrothix
        </h1>
        <p className="text-base text-[#5C534A] dark:text-[#B8AFA3]">
          Reach out directly via email, WhatsApp, or Instagram, or submit a project enquiry below.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
        <a
          href={`mailto:${BRAND_INFO.email}`}
          className="p-6 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] hover:border-[#D4AB6E] transition-colors space-y-2"
        >
          <Mail className="w-5 h-5 text-[#B68B4C] dark:text-[#D4AB6E]" />
          <div className="text-xs font-medium text-[#5C534A] dark:text-[#B8AFA3]">Email</div>
          <div className="text-base font-semibold text-[#2A0202] dark:text-[#F4EFE6]">{BRAND_INFO.email}</div>
        </a>

        <a
          href={BRAND_INFO.whatsappBase}
          target="_blank"
          rel="noopener noreferrer"
          className="p-6 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] hover:border-[#D4AB6E] transition-colors space-y-2"
        >
          <Phone className="w-5 h-5 text-[#032805] dark:text-[#D4AB6E]" />
          <div className="text-xs font-medium text-[#5C534A] dark:text-[#B8AFA3]">WhatsApp & Phone</div>
          <div className="text-base font-mono-tabular font-semibold text-[#2A0202] dark:text-[#F4EFE6] flex items-center gap-1.5">
            <span>{BRAND_INFO.phoneDisplay}</span>
            <ArrowUpRight className="w-4 h-4 text-[#D4AB6E]" />
          </div>
        </a>

        <a
          href={BRAND_INFO.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="p-6 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] hover:border-[#D4AB6E] transition-colors space-y-2"
        >
          <Instagram className="w-5 h-5 text-[#B68B4C] dark:text-[#D4AB6E]" />
          <div className="text-xs font-medium text-[#5C534A] dark:text-[#B8AFA3]">Instagram</div>
          <div className="text-base font-semibold text-[#2A0202] dark:text-[#F4EFE6] flex items-center gap-1.5">
            <span>{BRAND_INFO.instagramHandle}</span>
            <ArrowUpRight className="w-4 h-4 text-[#D4AB6E]" />
          </div>
        </a>
      </div>

      <div className="p-6 sm:p-10 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] max-w-4xl">
        <h2 className="font-editorial text-2xl font-semibold text-[#2A0202] dark:text-[#F4EFE6] mb-6">
          Send a Project Brief
        </h2>
        <ProjectEnquiryForm />
      </div>
    </div>
  );
}
