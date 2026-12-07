import { ArrowLeft, CheckCircle2, MessageCircle, PhoneCall } from 'lucide-react';
import { motion } from 'motion/react';
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.tsx';
import { BRAND_INFO } from '../data/brandData.ts';

interface EnquiryState {
  id?: number;
  full_name?: string;
  company?: string;
  service_required?: string;
  estimated_budget?: string;
}

export function ThankYouPage() {
  const { t } = useApp();
  const location = useLocation();
  const state = (location.state as { enquiry?: EnquiryState } | null)?.enquiry;

  const [callbackOpen, setCallbackOpen] = useState(false);
  const [cbName, setCbName] = useState(state?.full_name || '');
  const [cbMobile, setCbMobile] = useState('');
  const [cbError, setCbError] = useState('');
  const [cbSubmitting, setCbSubmitting] = useState(false);
  const [cbConfirmed, setCbConfirmed] = useState(false);

  const whatsappText = state
    ? `Hello EGrothix, I just submitted a project enquiry (#${state.id || ''}) for ${state.company} regarding ${state.service_required} (Budget: ${state.estimated_budget}).`
    : 'Hello EGrothix, I would like to connect regarding a project.';

  const handleCallbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCbError('');
    if (!cbName.trim() || cbName.trim().length < 2) {
      setCbError('Please enter your name.');
      return;
    }
    if (!/^\d{10}$/.test(cbMobile.trim())) {
      setCbError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    setCbSubmitting(true);
    try {
      const res = await fetch('/api/callbacks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cbName.trim(), mobile: cbMobile.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCbError(data.error || 'Unable to submit callback request.');
        return;
      }
      setCbConfirmed(true);
    } catch {
      setCbError('Network error. Please try again.');
    } finally {
      setCbSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="p-8 sm:p-12 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] space-y-8"
      >
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.35 }}
          className="w-12 h-12 bg-[#032805] text-[#D4AB6E] flex items-center justify-center"
        >
          <CheckCircle2 className="w-6 h-6" />
        </motion.div>

        <div className="space-y-3">
          <h1
            className="font-editorial text-3xl sm:text-4xl font-semibold text-[#2A0202] dark:text-[#F4EFE6]"
            style={{ textWrap: 'balance' }}
          >
            {t.thankYou.headline}
          </h1>
          <p className="text-base text-[#5C534A] dark:text-[#B8AFA3]">{t.thankYou.subheadline}</p>
        </div>

        {state && (
          <div className="p-5 bg-[#F4F0E8] dark:bg-[#1C1916] border border-[#E6DFD3] dark:border-[#2C2621] space-y-2 text-sm">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#B68B4C] dark:text-[#D4AB6E]">
              Enquiry Confirmation
            </div>
            <div>
              <span className="text-[#5C534A] dark:text-[#B8AFA3]">Brand:</span>{' '}
              <strong className="text-[#1A1614] dark:text-[#F4EFE6]">{state.company}</strong>
            </div>
            <div>
              <span className="text-[#5C534A] dark:text-[#B8AFA3]">Service:</span>{' '}
              <strong className="text-[#1A1614] dark:text-[#F4EFE6]">{state.service_required}</strong>
            </div>
            <div>
              <span className="text-[#5C534A] dark:text-[#B8AFA3]">Estimated Budget:</span>{' '}
              <strong className="text-[#1A1614] dark:text-[#F4EFE6]">{state.estimated_budget}</strong>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium border border-[#E6DFD3] dark:border-[#2C2621] text-[#2A0202] dark:text-[#F4EFE6] hover:border-[#D4AB6E]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.thankYou.returnHome}</span>
          </Link>

          <a
            href={`${BRAND_INFO.whatsappBase}?text=${encodeURIComponent(whatsappText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#032805] text-[#F4EFE6] hover:opacity-95"
          >
            <MessageCircle className="w-4 h-4 text-[#D4AB6E]" />
            <span>{t.thankYou.whatsappCta}</span>
          </a>

          <button
            type="button"
            onClick={() => setCallbackOpen(!callbackOpen)}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614] hover:opacity-95"
          >
            <PhoneCall className="w-4 h-4" />
            <span>{t.thankYou.callbackCta}</span>
          </button>
        </div>

        {/* Dedicated Callback Request Form */}
        {callbackOpen && (
          <div className="pt-6 border-t border-[#E6DFD3] dark:border-[#26211D]">
            {cbConfirmed ? (
              <div className="p-4 bg-[#032805]/10 dark:bg-[#032805] border border-[#032805] text-sm text-[#032805] dark:text-[#F4EFE6]">
                Callback request recorded for <strong>+91 {cbMobile}</strong>. A member of our team will reach out
                during business hours.
              </div>
            ) : (
              <form onSubmit={handleCallbackSubmit} className="space-y-4 max-w-md">
                <h2 className="text-base font-semibold text-[#2A0202] dark:text-[#F4EFE6]">
                  Request a Callback from Our Team
                </h2>
                {cbError && <p className="text-xs text-red-700 dark:text-red-400">{cbError}</p>}
                <div>
                  <label htmlFor="cb-name" className="block text-xs font-medium text-[#5C534A] dark:text-[#B8AFA3] mb-1">
                    Your Name *
                  </label>
                  <input
                    id="cb-name"
                    type="text"
                    value={cbName}
                    onChange={(e) => setCbName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
                  />
                </div>
                <div>
                  <label htmlFor="cb-mobile" className="block text-xs font-medium text-[#5C534A] dark:text-[#B8AFA3] mb-1">
                    10-Digit Indian Mobile Number *
                  </label>
                  <input
                    id="cb-mobile"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={cbMobile}
                    onChange={(e) => setCbMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="9876543210"
                    className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={cbSubmitting}
                  className="px-5 py-2.5 text-xs font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614] disabled:opacity-50"
                >
                  {cbSubmitting ? 'Submitting...' : 'Confirm Callback Request'}
                </button>
              </form>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
