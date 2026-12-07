import { AlertCircle, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext.tsx';
import { PRICING_PACKAGES } from '../data/brandData.ts';

export function CheckoutPage() {
  const { user, trackEvent } = useApp();
  const [searchParams] = useSearchParams();

  const initialPkg = searchParams.get('package') || 'accelerator';
  const initialCurrency = searchParams.get('currency') === 'USD' ? 'USD' : 'INR';

  const [packageId, setPackageId] = useState<'foundation' | 'accelerator' | 'enterprise'>(
    ['foundation', 'accelerator', 'enterprise'].includes(initialPkg)
      ? (initialPkg as 'foundation' | 'accelerator' | 'enterprise')
      : 'accelerator'
  );
  const [currency, setCurrency] = useState<'INR' | 'USD'>(initialCurrency);

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerMobile, setCustomerMobile] = useState(user?.mobile || '');
  const [company, setCompany] = useState(user?.company || '');

  const [gatewayMode, setGatewayMode] = useState<'razorpay' | 'sandbox'>('sandbox');
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [pendingSandboxOrder, setPendingSandboxOrder] = useState<{
    orderNumber: string;
    gatewayOrderId: string;
    amount: number;
    currency: string;
    packageName: string;
  } | null>(null);
  const [completedOrder, setCompletedOrder] = useState<{
    orderNumber: string;
    paymentId: string;
    packageName: string;
    amount: number;
    currency: string;
  } | null>(null);

  useEffect(() => {
    fetch('/api/payments/config')
      .then((r) => r.json())
      .then((d) => {
        if (d.mode === 'razorpay') setGatewayMode('razorpay');
      })
      .catch(() => {});
  }, []);

  const selectedPkg = PRICING_PACKAGES.find((p) => p.id === packageId) || PRICING_PACKAGES[1];
  const displayAmount = currency === 'INR' ? selectedPkg.priceInr : selectedPkg.priceUsd;

  const handleInitiateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!customerName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      setError('Please enter a valid full name and email address.');
      return;
    }
    if (!/^\d{10}$/.test(customerMobile.trim())) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setProcessing(true);
    trackEvent('checkout_start', '/checkout', { packageId, currency });

    try {
      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          package_id: packageId,
          currency,
          customer_name: customerName.trim(),
          customer_email: customerEmail.trim(),
          customer_mobile: customerMobile.trim(),
          company: company.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not create order.');
        return;
      }

      if (data.gateway === 'razorpay' && data.keyId && (window as unknown as { Razorpay?: unknown }).Razorpay) {
        const RazorpayConstructor = (window as unknown as { Razorpay: new (opts: unknown) => { open: () => void } }).Razorpay;
        const rzp = new RazorpayConstructor({
          key: data.keyId,
          amount: data.amount * 100,
          currency: data.currency,
          name: 'EGrothix',
          description: data.packageName,
          order_id: data.gatewayOrderId,
          prefill: {
            name: customerName.trim(),
            email: customerEmail.trim(),
            contact: customerMobile.trim(),
          },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            await verifyServerPayment(
              data.orderNumber,
              response.razorpay_order_id,
              response.razorpay_payment_id,
              response.razorpay_signature,
              data.packageName,
              data.amount,
              data.currency
            );
          },
        });
        rzp.open();
      } else {
        // Sandbox / Test Mode verification step
        setPendingSandboxOrder({
          orderNumber: data.orderNumber,
          gatewayOrderId: data.gatewayOrderId,
          amount: data.amount,
          currency: data.currency,
          packageName: data.packageName,
        });
      }
    } catch {
      setError('Network error while initializing checkout.');
    } finally {
      setProcessing(false);
    }
  };

  const verifyServerPayment = async (
    orderNumber: string,
    gatewayOrderId: string,
    gatewayPaymentId: string,
    signature: string,
    packageName: string,
    amount: number,
    curr: string
  ) => {
    setProcessing(true);
    try {
      const res = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber,
          gatewayOrderId,
          gatewayPaymentId,
          signature,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Payment verification failed on server.');
        return;
      }
      trackEvent('purchase_complete', '/checkout', { orderNumber, amount, currency: curr });
      setPendingSandboxOrder(null);
      setCompletedOrder({
        orderNumber: data.orderNumber,
        paymentId: data.paymentId,
        packageName,
        amount,
        currency: curr,
      });
    } catch {
      setError('Verification request failed.');
    } finally {
      setProcessing(false);
    }
  };

  if (completedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20">
        <div className="p-8 sm:p-10 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] space-y-6">
          <div className="w-12 h-12 bg-[#032805] text-[#D4AB6E] flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h1 className="font-editorial text-3xl font-semibold text-[#2A0202] dark:text-[#F4EFE6]">
            Order Confirmed
          </h1>
          <p className="text-sm text-[#5C534A] dark:text-[#B8AFA3]">
            Your payment has been verified on the server and your EGrothix engagement is now active.
          </p>
          <div className="p-5 bg-[#F4F0E8] dark:bg-[#1C1916] border border-[#E6DFD3] dark:border-[#2C2621] space-y-2 text-sm font-mono-tabular">
            <div>Order Number: <strong>{completedOrder.orderNumber}</strong></div>
            <div>Package: <strong>{completedOrder.packageName}</strong></div>
            <div>Amount Verified: <strong>{completedOrder.currency} {completedOrder.amount.toLocaleString()}</strong></div>
            <div>Payment Reference: <strong>{completedOrder.paymentId}</strong></div>
          </div>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              to={user ? '/dashboard' : '/'}
              className="px-6 py-3 text-sm font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]"
            >
              {user ? 'View in Dashboard' : 'Return Home'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <div className="text-xs text-[#5C534A] dark:text-[#B8AFA3] mb-4">
        <Link to="/" className="hover:underline">Home</Link> /{' '}
        <Link to="/pricing" className="hover:underline">Pricing</Link> / <span>Checkout</span>
      </div>

      <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#2A0202] dark:text-[#F4EFE6] mb-10">
        Secure Package Checkout
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 p-6 sm:p-8 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D]">
          {pendingSandboxOrder ? (
            <div className="space-y-6">
              <div className="p-4 bg-[#F4F0E8] dark:bg-[#1C1916] border border-[#D4AB6E] text-sm space-y-1">
                <div className="font-semibold text-[#2A0202] dark:text-[#D4AB6E]">
                  Razorpay Sandbox / Test Mode
                </div>
                <p className="text-xs text-[#5C534A] dark:text-[#B8AFA3]">
                  Live Razorpay keys are not configured in environment variables. Complete this sandbox verification to
                  test server-side order verification.
                </p>
              </div>
              <div className="text-sm font-mono-tabular space-y-1">
                <div>Order: {pendingSandboxOrder.orderNumber}</div>
                <div>Amount: {pendingSandboxOrder.currency} {pendingSandboxOrder.amount.toLocaleString()}</div>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={processing}
                  onClick={() =>
                    verifyServerPayment(
                      pendingSandboxOrder.orderNumber,
                      pendingSandboxOrder.gatewayOrderId,
                      `sandbox_pay_${Date.now()}`,
                      'sandbox_sig',
                      pendingSandboxOrder.packageName,
                      pendingSandboxOrder.amount,
                      pendingSandboxOrder.currency
                    )
                  }
                  className="px-6 py-3 text-sm font-medium bg-[#032805] text-[#F4EFE6] hover:opacity-95"
                >
                  {processing ? 'Verifying...' : 'Simulate Successful Payment & Verify'}
                </button>
                <button
                  type="button"
                  onClick={() => setPendingSandboxOrder(null)}
                  className="px-5 py-3 text-sm font-medium border border-[#E6DFD3] dark:border-[#2C2621]"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleInitiateOrder} className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-[#2A0202] dark:text-[#F4EFE6]">
                  {user ? 'Account & Billing Details' : 'Guest Checkout Details'}
                </h2>
                <span className="text-xs text-[#5C534A] dark:text-[#B8AFA3] flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-[#D4AB6E]" />
                  <span>{gatewayMode === 'razorpay' ? 'Razorpay' : 'Sandbox Mode'}</span>
                </span>
              </div>

              {error && (
                <div className="p-3.5 bg-[#2A0202]/10 border border-[#2A0202] text-xs text-[#2A0202] dark:text-[#F4EFE6] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium text-[#5C534A] dark:text-[#B8AFA3] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C534A] dark:text-[#B8AFA3] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium text-[#5C534A] dark:text-[#B8AFA3] mb-1.5">
                    10-Digit Mobile Number *
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    value={customerMobile}
                    onChange={(e) => setCustomerMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="9876543210"
                    className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C534A] dark:text-[#B8AFA3] mb-1.5">
                    Company / Brand
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={processing}
                className="w-full py-3.5 text-sm font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614] hover:opacity-95 disabled:opacity-50"
              >
                {processing
                  ? 'Initializing Order...'
                  : `Proceed to Pay ${currency === 'INR' ? '₹' : '$'}${displayAmount.toLocaleString()}`}
              </button>
            </form>
          )}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-5">
          <div className="p-6 sm:p-8 bg-[#2A0202] text-[#F4EFE6] space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-[#D4AB6E]">Order Summary</span>
              <div className="flex gap-1">
                {(['INR', 'USD'] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCurrency(c)}
                    className={`px-2.5 py-1 text-xs font-mono-tabular ${
                      currency === c ? 'bg-[#D4AB6E] text-[#1A1614]' : 'text-[#F4EFE6]/70'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#F4EFE6]/75 mb-2">Selected Package</label>
              <select
                value={packageId}
                onChange={(e) => setPackageId(e.target.value as 'foundation' | 'accelerator' | 'enterprise')}
                className="w-full px-3.5 py-2.5 text-sm bg-[#1A0101] border border-[#D4AB6E]/40 text-white"
              >
                {PRICING_PACKAGES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-4 border-t border-[#D4AB6E]/25 flex items-baseline justify-between">
              <span className="text-sm text-[#F4EFE6]/80">Total Due</span>
              <span className="font-mono-tabular text-3xl font-semibold text-[#D4AB6E]">
                {currency === 'INR' ? `₹${displayAmount.toLocaleString('en-IN')}` : `$${displayAmount}`}
              </span>
            </div>

            <div className="flex items-start gap-2.5 text-xs text-[#F4EFE6]/75 pt-2">
              <ShieldCheck className="w-4 h-4 text-[#D4AB6E] shrink-0 mt-0.5" />
              <span>
                EGrothix never stores card numbers or CVV details. All transactions are verified server-side.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
