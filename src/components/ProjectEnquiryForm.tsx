import { AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.tsx';
import { SERVICES } from '../data/brandData.ts';

interface ProjectEnquiryFormProps {
  defaultService?: string;
}

export function ProjectEnquiryForm({ defaultService = '' }: ProjectEnquiryFormProps) {
  const { user, trackEvent } = useApp();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [company, setCompany] = useState(user?.company || '');
  const [serviceRequired, setServiceRequired] = useState(defaultService || SERVICES[0].title);
  const [estimatedBudget, setEstimatedBudget] = useState('₹50,000 – ₹1,20,000');
  const [projectDetails, setProjectDetails] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [started, setStarted] = useState(false);

  const handleFirstInteraction = () => {
    if (!started) {
      setStarted(true);
      trackEvent('form_start', window.location.pathname, { form: 'project_enquiry' });
    }
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!/^\d{10}$/.test(mobile.trim())) {
      nextErrors.mobile = 'Mobile number must be exactly 10 digits (numbers only).';
    }
    if (!company.trim()) {
      nextErrors.company = 'Please enter your company or brand name.';
    }
    if (!serviceRequired) {
      nextErrors.serviceRequired = 'Please select a service.';
    }
    if (!estimatedBudget) {
      nextErrors.estimatedBudget = 'Please select an estimated budget.';
    }
    if (!projectDetails.trim() || projectDetails.trim().length < 10) {
      nextErrors.projectDetails = 'Please describe your project goals (at least 10 characters).';
    }
    if (!consentGiven) {
      nextErrors.consentGiven = 'Please confirm your consent so our team can contact you.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleMobileChange = (val: string) => {
    handleFirstInteraction();
    // Only allow digits up to 10 characters
    const digitsOnly = val.replace(/\D/g, '').slice(0, 10);
    setMobile(digitsOnly);
    if (errors.mobile && /^\d{10}$/.test(digitsOnly)) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy.mobile;
        return copy;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    if (!validate() || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim(),
          mobile: mobile.trim(),
          company: company.trim(),
          service_required: serviceRequired,
          estimated_budget: estimatedBudget,
          project_details: projectDetails.trim(),
          consent_given: consentGiven,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || 'Unable to submit enquiry. Please check your details.');
        return;
      }

      trackEvent('form_submit', window.location.pathname, { service: serviceRequired });
      navigate('/thank-you', {
        state: {
          enquiry: {
            id: data.id,
            full_name: fullName.trim(),
            company: company.trim(),
            service_required: serviceRequired,
            estimated_budget: estimatedBudget,
          },
        },
      });
    } catch {
      setServerError('Network error while submitting your enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {serverError && (
        <div className="p-4 bg-[#2A0202]/10 dark:bg-[#2A0202] border border-[#2A0202] dark:border-[#D4AB6E]/50 text-[#2A0202] dark:text-[#F4EFE6] text-sm flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#D4AB6E]" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label htmlFor="enq-name" className="block text-xs font-semibold uppercase tracking-wider text-[#5C534A] dark:text-[#B8AFA3] mb-2">
            Full Name *
          </label>
          <input
            id="enq-name"
            type="text"
            value={fullName}
            onFocus={handleFirstInteraction}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Aarav Sharma"
            className="w-full px-4 py-3 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621] text-[#1A1614] dark:text-[#F4EFE6] focus:outline-none focus:border-[#D4AB6E]"
          />
          {errors.fullName && <p className="mt-1.5 text-xs text-red-700 dark:text-red-400">{errors.fullName}</p>}
        </div>

        <div>
          <label htmlFor="enq-email" className="block text-xs font-semibold uppercase tracking-wider text-[#5C534A] dark:text-[#B8AFA3] mb-2">
            Email Address *
          </label>
          <input
            id="enq-email"
            type="email"
            value={email}
            onFocus={handleFirstInteraction}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="w-full px-4 py-3 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621] text-[#1A1614] dark:text-[#F4EFE6] focus:outline-none focus:border-[#D4AB6E]"
          />
          {errors.email && <p className="mt-1.5 text-xs text-red-700 dark:text-red-400">{errors.email}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label htmlFor="enq-mobile" className="block text-xs font-semibold uppercase tracking-wider text-[#5C534A] dark:text-[#B8AFA3] mb-2">
            Mobile Number (10-Digit Indian) *
          </label>
          <div className="flex">
            <span className="inline-flex items-center px-3.5 text-sm font-mono-tabular bg-[#F4F0E8] dark:bg-[#1C1916] border border-r-0 border-[#E6DFD3] dark:border-[#2C2621] text-[#5C534A] dark:text-[#B8AFA3]">
              +91
            </span>
            <input
              id="enq-mobile"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={mobile}
              onFocus={handleFirstInteraction}
              onChange={(e) => handleMobileChange(e.target.value)}
              placeholder="9876543210"
              className="w-full px-4 py-3 text-sm font-mono-tabular bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621] text-[#1A1614] dark:text-[#F4EFE6] focus:outline-none focus:border-[#D4AB6E]"
            />
          </div>
          {errors.mobile && <p className="mt-1.5 text-xs text-red-700 dark:text-red-400">{errors.mobile}</p>}
        </div>

        <div>
          <label htmlFor="enq-company" className="block text-xs font-semibold uppercase tracking-wider text-[#5C534A] dark:text-[#B8AFA3] mb-2">
            Company / Brand Name *
          </label>
          <input
            id="enq-company"
            type="text"
            value={company}
            onFocus={handleFirstInteraction}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Your Brand"
            className="w-full px-4 py-3 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621] text-[#1A1614] dark:text-[#F4EFE6] focus:outline-none focus:border-[#D4AB6E]"
          />
          {errors.company && <p className="mt-1.5 text-xs text-red-700 dark:text-red-400">{errors.company}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label htmlFor="enq-service" className="block text-xs font-semibold uppercase tracking-wider text-[#5C534A] dark:text-[#B8AFA3] mb-2">
            Service Required *
          </label>
          <select
            id="enq-service"
            value={serviceRequired}
            onFocus={handleFirstInteraction}
            onChange={(e) => setServiceRequired(e.target.value)}
            className="w-full px-4 py-3 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621] text-[#1A1614] dark:text-[#F4EFE6] focus:outline-none focus:border-[#D4AB6E]"
          >
            {SERVICES.map((s) => (
              <option key={s.id} value={s.title}>
                {s.title}
              </option>
            ))}
            <option value="Full-Service Growth Partnership">Full-Service Growth Partnership</option>
          </select>
          {errors.serviceRequired && <p className="mt-1.5 text-xs text-red-700 dark:text-red-400">{errors.serviceRequired}</p>}
        </div>

        <div>
          <label htmlFor="enq-budget" className="block text-xs font-semibold uppercase tracking-wider text-[#5C534A] dark:text-[#B8AFA3] mb-2">
            Estimated Budget *
          </label>
          <select
            id="enq-budget"
            value={estimatedBudget}
            onFocus={handleFirstInteraction}
            onChange={(e) => setEstimatedBudget(e.target.value)}
            className="w-full px-4 py-3 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621] text-[#1A1614] dark:text-[#F4EFE6] focus:outline-none focus:border-[#D4AB6E]"
          >
            <option value="₹25,000 – ₹50,000">₹25,000 – ₹50,000</option>
            <option value="₹50,000 – ₹1,20,000">₹50,000 – ₹1,20,000</option>
            <option value="₹1,20,000 – ₹3,00,000">₹1,20,000 – ₹3,00,000</option>
            <option value="₹3,00,000+">₹3,00,000+</option>
            <option value="$500 – $1,500 (International)">$500 – $1,500 (International)</option>
            <option value="$1,500 – $5,000+ (International)">$1,500 – $5,000+ (International)</option>
          </select>
          {errors.estimatedBudget && <p className="mt-1.5 text-xs text-red-700 dark:text-red-400">{errors.estimatedBudget}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="enq-details" className="block text-xs font-semibold uppercase tracking-wider text-[#5C534A] dark:text-[#B8AFA3] mb-2">
          Project Details & Objectives *
        </label>
        <textarea
          id="enq-details"
          rows={4}
          value={projectDetails}
          onFocus={handleFirstInteraction}
          onChange={(e) => setProjectDetails(e.target.value)}
          placeholder="Tell us about your brand, current challenges, target timeline, and what success looks like..."
          className="w-full px-4 py-3 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621] text-[#1A1614] dark:text-[#F4EFE6] focus:outline-none focus:border-[#D4AB6E]"
        />
        {errors.projectDetails && <p className="mt-1.5 text-xs text-red-700 dark:text-red-400">{errors.projectDetails}</p>}
      </div>

      <div>
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={consentGiven}
            onChange={(e) => setConsentGiven(e.target.checked)}
            className="mt-1 w-4 h-4 accent-[#2A0202] dark:accent-[#D4AB6E]"
          />
          <span className="text-xs text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed">
            I consent to EGrothix storing my enquiry details and contacting me via email, phone, or WhatsApp regarding
            this project.
          </span>
        </label>
        {errors.consentGiven && <p className="mt-1.5 text-xs text-red-700 dark:text-red-400">{errors.consentGiven}</p>}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614] hover:opacity-95 transition-opacity disabled:opacity-50"
      >
        {submitting ? (
          <span>Submitting Enquiry...</span>
        ) : (
          <>
            <CheckCircle2 className="w-4 h-4 text-[#D4AB6E] dark:text-[#2A0202]" />
            <span>Submit Project Enquiry</span>
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>
    </form>
  );
}
