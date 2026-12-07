import { ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PRICING_PACKAGES } from '../data/brandData.ts';

export function PricingPage() {
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <div className="text-xs text-[#5C534A] dark:text-[#B8AFA3] mb-4">
        <Link to="/" className="hover:underline">Home</Link> / <span>Pricing</span>
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="max-w-2xl space-y-3">
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#2A0202] dark:text-[#F4EFE6]">
            Transparent Growth Packages
          </h1>
          <p className="text-base text-[#5C534A] dark:text-[#B8AFA3]">
            Structured monthly retainers designed for clarity, accountability, and compounding return.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#E6DFD3]/60 dark:bg-[#1C1916] self-start">
          <button
            type="button"
            onClick={() => setCurrency('INR')}
            className={`px-3.5 py-1.5 text-xs font-mono-tabular font-medium transition-colors ${
              currency === 'INR'
                ? 'bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]'
                : 'text-[#5C534A] dark:text-[#B8AFA3]'
            }`}
          >
            INR (₹)
          </button>
          <button
            type="button"
            onClick={() => setCurrency('USD')}
            className={`px-3.5 py-1.5 text-xs font-mono-tabular font-medium transition-colors ${
              currency === 'USD'
                ? 'bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]'
                : 'text-[#5C534A] dark:text-[#B8AFA3]'
            }`}
          >
            USD ($)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {PRICING_PACKAGES.map((pkg) => {
          const price = currency === 'INR' ? `₹${pkg.priceInr.toLocaleString('en-IN')}` : `$${pkg.priceUsd}`;
          return (
            <div
              key={pkg.id}
              className={`p-8 flex flex-col justify-between border ${
                pkg.highlighted
                  ? 'bg-[#2A0202] text-[#F4EFE6] border-[#D4AB6E]'
                  : 'bg-white dark:bg-[#141210] text-[#1A1614] dark:text-[#F4EFE6] border-[#E6DFD3] dark:border-[#26211D]'
              }`}
            >
              <div className="space-y-5">
                <div>
                  <div className="text-xs font-medium text-[#D4AB6E]">{pkg.audience}</div>
                  <h2 className="font-editorial text-2xl font-semibold mt-1">{pkg.name}</h2>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="font-mono-tabular text-3xl sm:text-4xl font-semibold">{price}</span>
                  <span className={`text-xs ${pkg.highlighted ? 'text-[#F4EFE6]/75' : 'text-[#5C534A] dark:text-[#B8AFA3]'}`}>
                    / {pkg.cadence}
                  </span>
                </div>

                <p className={`text-sm leading-relaxed ${pkg.highlighted ? 'text-[#F4EFE6]/85' : 'text-[#5C534A] dark:text-[#B8AFA3]'}`}>
                  {pkg.description}
                </p>

                <ul className="pt-4 border-t border-current/15 space-y-3 text-sm">
                  {pkg.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#D4AB6E] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-6">
                <Link
                  to={`/checkout?package=${pkg.id}&currency=${currency}`}
                  className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium transition-opacity hover:opacity-95 ${
                    pkg.highlighted
                      ? 'bg-[#D4AB6E] text-[#1A1614]'
                      : 'bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]'
                  }`}
                >
                  <span>Select {pkg.name}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-14 p-8 bg-[#F4F0E8] dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h3 className="font-editorial text-xl font-semibold text-[#2A0202] dark:text-[#F4EFE6]">
            Need a Custom Scope or One-Time Web Flagship?
          </h3>
          <p className="text-sm text-[#5C534A] dark:text-[#B8AFA3] mt-1">
            Tell us your exact requirements and we will prepare a tailored proposal.
          </p>
        </div>
        <Link
          to="/get-started"
          className="px-6 py-3 text-sm font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614] whitespace-nowrap shrink-0"
        >
          Request Custom Proposal
        </Link>
      </div>
    </div>
  );
}
