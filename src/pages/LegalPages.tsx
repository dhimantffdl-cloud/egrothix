import { Link } from 'react-router-dom';
import { BRAND_INFO } from '../data/brandData.ts';

export function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-6">
      <div className="text-xs text-[#5C534A] dark:text-[#B8AFA3]">
        <Link to="/" className="hover:underline">Home</Link> / <span>Privacy Policy</span>
      </div>
      <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#2A0202] dark:text-[#F4EFE6]">
        Privacy Policy
      </h1>
      <p className="text-sm text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed">
        EGrothix respects your privacy and is committed to protecting the personal and business information you share
        with us.
      </p>
      <div className="space-y-4 text-sm text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed">
        <h2 className="text-base font-semibold text-[#2A0202] dark:text-[#F4EFE6]">1. Information We Collect</h2>
        <p>
          When you submit a project enquiry, request a callback, create an account, or purchase a package, we collect
          your name, email address, 10-digit mobile number, company name, and project details solely to deliver our
          services and communicate with you.
        </p>
        <h2 className="text-base font-semibold text-[#2A0202] dark:text-[#F4EFE6]">2. Payment Security</h2>
        <p>
          We do not store credit/debit card numbers or CVV codes on our servers. All payment transactions are processed
          through PCI-compliant payment gateways and verified server-side.
        </p>
        <h2 className="text-base font-semibold text-[#2A0202] dark:text-[#F4EFE6]">3. Contact & Data Requests</h2>
        <p>
          You may export or request deletion of your account data at any time by contacting us at{' '}
          <a href={`mailto:${BRAND_INFO.email}`} className="underline text-[#2A0202] dark:text-[#D4AB6E]">
            {BRAND_INFO.email}
          </a>
          .
        </p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-6">
      <div className="text-xs text-[#5C534A] dark:text-[#B8AFA3]">
        <Link to="/" className="hover:underline">Home</Link> / <span>Terms & Conditions</span>
      </div>
      <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#2A0202] dark:text-[#F4EFE6]">
        Terms & Conditions
      </h1>
      <div className="space-y-4 text-sm text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed">
        <h2 className="text-base font-semibold text-[#2A0202] dark:text-[#F4EFE6]">1. Scope of Services</h2>
        <p>
          All digital marketing, SEO, paid advertising, branding, and web development engagements with EGrothix are
          governed by the deliverables and timelines outlined in your selected package or custom proposal.
        </p>
        <h2 className="text-base font-semibold text-[#2A0202] dark:text-[#F4EFE6]">2. Intellectual Property</h2>
        <p>
          Upon full payment, final custom deliverables created specifically for your brand are transferred to you,
          excluding pre-existing frameworks or third-party licensed assets.
        </p>
        <h2 className="text-base font-semibold text-[#2A0202] dark:text-[#F4EFE6]">3. Contact</h2>
        <p>
          For questions regarding these terms, contact EGrothix at {BRAND_INFO.email} or {BRAND_INFO.phoneDisplay}.
        </p>
      </div>
    </div>
  );
}
