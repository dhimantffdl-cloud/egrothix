import { Bell, CheckCircle2, Download, LogOut, Star } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.tsx';

interface EnquiryRow {
  id: number;
  company: string;
  service_required: string;
  estimated_budget: string;
  status: string;
  created_at: string;
}

interface OrderRow {
  id: number;
  order_number: string;
  package_name: string;
  currency: string;
  amount: number;
  payment_status: string;
  order_status: string;
  created_at: string;
}

interface ReviewRow {
  id: number;
  rating: number;
  company_role: string;
  comment: string;
  status: string;
  created_at: string;
}

export function UserDashboardPage() {
  const { user, authLoading, refreshUser, logout, themeMode, setThemeMode, lang, setLang } = useApp();
  const location = useLocation();
  const initialVerificationCode = (location.state as { verificationCode?: string } | null)?.verificationCode || '';

  const [tab, setTab] = useState<'enquiries' | 'orders' | 'reviews' | 'settings'>('enquiries');
  const [enquiries, setEnquiries] = useState<EnquiryRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);

  const [verifyCode, setVerifyCode] = useState(initialVerificationCode);
  const [verifyMsg, setVerifyMsg] = useState('');

  // Profile form
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [company, setCompany] = useState('');
  const [profileMsg, setProfileMsg] = useState('');

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwMsg, setPwMsg] = useState('');

  // Review form
  const [companyRole, setCompanyRole] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');

  // Push notification permission state
  const [pushStatus, setPushStatus] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setMobile(user.mobile || '');
    setCompany(user.company || '');

    fetch('/api/enquiries/mine', { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => setEnquiries(d.enquiries || []))
      .catch(() => {});

    fetch('/api/orders/mine', { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => setOrders(d.orders || []))
      .catch(() => {});

    fetch('/api/reviews/mine', { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => setReviews(d.reviews || []))
      .catch(() => {});
  }, [user]);

  if (authLoading) {
    return <div className="max-w-7xl mx-auto px-4 py-20 text-sm">Loading your dashboard...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleVerifyEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyMsg('');
    const res = await fetch('/api/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ code: verifyCode }),
    });
    const d = await res.json();
    if (res.ok) {
      setVerifyMsg('Email verified.');
      await refreshUser();
    } else {
      setVerifyMsg(d.error || 'Verification failed.');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg('');
    const res = await fetch('/api/auth/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        name,
        mobile,
        company,
        theme_pref: themeMode,
        lang_pref: lang,
        push_enabled: pushStatus === 'granted',
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setProfileMsg('Profile and preferences saved.');
      await refreshUser();
    } else {
      setProfileMsg(d.error || 'Could not update profile.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg('');
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const d = await res.json();
    if (res.ok) {
      setPwMsg('Password updated.');
      setCurrentPassword('');
      setNewPassword('');
    } else {
      setPwMsg(d.error || 'Failed to update password.');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewMsg('');
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ author_name: user.name, company_role: companyRole, rating, comment }),
    });
    const d = await res.json();
    if (res.ok) {
      setReviewMsg('Review submitted for moderation. Once approved, it will appear on our site.');
      setCompanyRole('');
      setComment('');
      fetch('/api/reviews/mine', { credentials: 'include' })
        .then((r) => r.json())
        .then((data) => setReviews(data.reviews || []));
    } else {
      setReviewMsg(d.error || 'Could not submit review.');
    }
  };

  const handleEnablePush = async () => {
    if (typeof Notification === 'undefined') return;
    const perm = await Notification.requestPermission();
    setPushStatus(perm);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E6DFD3] dark:border-[#26211D]">
        <div>
          <div className="text-xs font-medium text-[#B68B4C] dark:text-[#D4AB6E]">
            Client Portal · {user.email}
          </div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#2A0202] dark:text-[#F4EFE6] mt-1">
            Welcome, {user.name}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {user.role === 'admin' && (
            <Link
              to="/admin"
              className="px-4 py-2 text-xs font-medium bg-[#032805] text-[#F4EFE6] whitespace-nowrap"
            >
              Open Admin Console
            </Link>
          )}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#E6DFD3] dark:border-[#2C2621] text-[#5C534A] dark:text-[#B8AFA3] hover:text-[#2A0202] dark:hover:text-white"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Email Verification Banner */}
      {!user.email_verified && (
        <div className="p-5 bg-[#F4F0E8] dark:bg-[#141210] border border-[#D4AB6E] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="text-sm">
            <strong className="text-[#2A0202] dark:text-[#D4AB6E]">Verify Your Email Address:</strong>{' '}
            <span className="text-[#5C534A] dark:text-[#B8AFA3]">
              Enter the verification code sent to {user.email}.
              {initialVerificationCode ? ` (Sandbox code: ${initialVerificationCode})` : ''}
            </span>
          </div>
          <form onSubmit={handleVerifyEmail} className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Verification Code"
              value={verifyCode}
              onChange={(e) => setVerifyCode(e.target.value)}
              className="px-3 py-1.5 text-xs font-mono-tabular bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
            />
            <button type="submit" className="px-4 py-1.5 text-xs font-medium bg-[#2A0202] text-[#F4EFE6]">
              Verify
            </button>
          </form>
          {verifyMsg && <span className="text-xs text-[#032805] dark:text-[#D4AB6E]">{verifyMsg}</span>}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 p-1 bg-[#E6DFD3]/60 dark:bg-[#1C1916] overflow-x-auto">
        {[
          { id: 'enquiries', label: `Enquiries (${enquiries.length})` },
          { id: 'orders', label: `Orders & Payments (${orders.length})` },
          { id: 'reviews', label: 'Reviews' },
          { id: 'settings', label: 'Profile & Security' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
              tab === t.id
                ? 'bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]'
                : 'text-[#5C534A] dark:text-[#B8AFA3]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Enquiries */}
      {tab === 'enquiries' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#2A0202] dark:text-[#F4EFE6]">Your Project Enquiries</h2>
            <div className="flex items-center gap-3">
              <a
                href="/api/export/my-data?type=enquiries"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E6DFD3] dark:border-[#2C2621] hover:border-[#D4AB6E]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </a>
              <Link
                to="/get-started"
                className="px-4 py-2 text-xs font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]"
              >
                New Enquiry
              </Link>
            </div>
          </div>

          {enquiries.length === 0 ? (
            <div className="p-10 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] text-center space-y-3">
              <p className="text-sm text-[#5C534A] dark:text-[#B8AFA3]">You have not submitted any project enquiries yet.</p>
              <Link
                to="/get-started"
                className="inline-block px-5 py-2.5 text-xs font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]"
              >
                Start Your First Project
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E6DFD3] dark:border-[#26211D] text-xs text-[#5C534A] dark:text-[#B8AFA3]">
                  <tr>
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3 px-4">Brand</th>
                    <th className="py-3 px-4">Service</th>
                    <th className="py-3 px-4">Budget</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6DFD3] dark:divide-[#26211D]">
                  {enquiries.map((e) => (
                    <tr key={e.id}>
                      <td className="py-3 px-4 font-mono-tabular">#{e.id}</td>
                      <td className="py-3 px-4 font-medium">{e.company}</td>
                      <td className="py-3 px-4">{e.service_required}</td>
                      <td className="py-3 px-4 font-mono-tabular">{e.estimated_budget}</td>
                      <td className="py-3 px-4 capitalize font-medium text-[#B68B4C] dark:text-[#D4AB6E]">
                        {e.status.replace('_', ' ')}
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-xs text-[#5C534A] dark:text-[#B8AFA3]">
                        {new Date(e.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Orders & Payments */}
      {tab === 'orders' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#2A0202] dark:text-[#F4EFE6]">Orders & Payment History</h2>
            <a
              href="/api/export/my-data?type=orders"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E6DFD3] dark:border-[#2C2621] hover:border-[#D4AB6E]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Orders CSV</span>
            </a>
          </div>

          {orders.length === 0 ? (
            <div className="p-10 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] text-center space-y-3">
              <p className="text-sm text-[#5C534A] dark:text-[#B8AFA3]">No package orders found.</p>
              <Link
                to="/pricing"
                className="inline-block px-5 py-2.5 text-xs font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]"
              >
                Explore Packages
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E6DFD3] dark:border-[#26211D] text-xs text-[#5C534A] dark:text-[#B8AFA3]">
                  <tr>
                    <th className="py-3 px-4">Order #</th>
                    <th className="py-3 px-4">Package</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Payment</th>
                    <th className="py-3 px-4">Order Status</th>
                    <th className="py-3 px-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6DFD3] dark:divide-[#26211D]">
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="py-3 px-4 font-mono-tabular font-medium">{o.order_number}</td>
                      <td className="py-3 px-4">{o.package_name}</td>
                      <td className="py-3 px-4 font-mono-tabular">
                        {o.currency} {o.amount.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 capitalize">{o.payment_status}</td>
                      <td className="py-3 px-4 capitalize">{o.order_status}</td>
                      <td className="py-3 px-4 font-mono-tabular text-xs text-[#5C534A] dark:text-[#B8AFA3]">
                        {new Date(o.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Reviews */}
      {tab === 'reviews' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 p-6 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] space-y-4">
            <h2 className="text-lg font-semibold text-[#2A0202] dark:text-[#F4EFE6]">Submit a Verified Review</h2>
            {reviewMsg && <p className="text-xs text-[#032805] dark:text-[#D4AB6E]">{reviewMsg}</p>}
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Your Role & Company *</label>
                <input
                  type="text"
                  required
                  placeholder="Founder, Studio Name"
                  value={companyRole}
                  onChange={(e) => setCompanyRole(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Rating</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      className={`p-1.5 border ${
                        rating >= n ? 'border-[#D4AB6E] text-[#D4AB6E]' : 'border-[#E6DFD3] dark:border-[#2C2621] text-gray-400'
                      }`}
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Your Experience *</label>
                <textarea
                  rows={4}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 text-xs font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]"
              >
                Submit Review
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-lg font-semibold text-[#2A0202] dark:text-[#F4EFE6]">Your Submitted Reviews</h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-[#5C534A] dark:text-[#B8AFA3]">No reviews submitted yet.</p>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="p-5 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-tabular text-[#D4AB6E]">{r.rating} / 5 Stars</span>
                    <span className="capitalize text-[#5C534A] dark:text-[#B8AFA3]">Status: {r.status}</span>
                  </div>
                  <p className="text-sm">{r.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Profile & Security */}
      {tab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <form
            onSubmit={handleSaveProfile}
            className="p-6 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] space-y-4"
          >
            <h2 className="text-lg font-semibold text-[#2A0202] dark:text-[#F4EFE6]">Profile & Preferences</h2>
            {profileMsg && (
              <div className="text-xs text-[#032805] dark:text-[#D4AB6E] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>{profileMsg}</span>
              </div>
            )}
            <div>
              <label className="block text-xs font-medium mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">10-Digit Mobile</label>
              <input
                type="tel"
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                className="w-full px-3.5 py-2 text-sm font-mono-tabular bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Company / Brand</label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Theme</label>
                <select
                  value={themeMode}
                  onChange={(e) => setThemeMode(e.target.value as 'light' | 'dark' | 'system')}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
                >
                  <option value="system">System</option>
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Language</label>
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value as 'en' | 'hi')}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
                >
                  <option value="en">English</option>
                  <option value="hi">Hindi</option>
                </select>
              </div>
            </div>

            <div className="p-3.5 bg-[#F4F0E8] dark:bg-[#1C1916] border border-[#E6DFD3] dark:border-[#2C2621] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-[#D4AB6E]" />
                  <span>Browser Push Notifications</span>
                </span>
                <span className="text-xs font-mono-tabular capitalize">{pushStatus}</span>
              </div>
              <p className="text-[11px] text-[#5C534A] dark:text-[#B8AFA3]">
                Receive instant browser alerts when your order status or project enquiry is updated.
              </p>
              {pushStatus !== 'granted' && pushStatus !== 'unsupported' && (
                <button
                  type="button"
                  onClick={handleEnablePush}
                  className="px-3 py-1.5 text-xs font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]"
                >
                  Enable Notifications
                </button>
              )}
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 text-xs font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]"
            >
              Save Changes
            </button>
          </form>

          <form
            onSubmit={handleChangePassword}
            className="p-6 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] space-y-4 h-fit"
          >
            <h2 className="text-lg font-semibold text-[#2A0202] dark:text-[#F4EFE6]">Change Password</h2>
            {pwMsg && <p className="text-xs text-[#B68B4C] dark:text-[#D4AB6E]">{pwMsg}</p>}
            <div>
              <label className="block text-xs font-medium mb-1">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">New Password (min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 text-xs font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]"
            >
              Update Password
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
