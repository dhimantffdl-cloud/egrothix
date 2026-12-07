import { AlertCircle, CheckCircle2, Download, FileSpreadsheet, LogOut, RefreshCw, Search, Send } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.tsx';

interface AdminKPIs {
  totalUsers: number;
  totalEnquiries: number;
  newEnquiries: number;
  pendingEnquiries: number;
  completedProjects: number;
  totalOrders: number;
  paidRevenueInr: number;
  paidRevenueUsd: number;
  pendingCallbacks: number;
  pendingReviews: number;
}

export function AdminDashboardPage() {
  const { user, authLoading, logout } = useApp();
  const [section, setSection] = useState<'overview' | 'enquiries' | 'orders' | 'callbacks' | 'reviews' | 'support' | 'users'>('overview');
  const [kpis, setKpis] = useState<AdminKPIs | null>(null);
  const [analyticsSummary, setAnalyticsSummary] = useState<Array<{ event_type: string; count: number }>>([]);
  const [topPages, setTopPages] = useState<Array<{ path: string; views: number }>>([]);
  const [enquiriesByService, setEnquiriesByService] = useState<Array<{ label: string; count: number }>>([]);

  const [enquiries, setEnquiries] = useState<Array<Record<string, unknown>>>([]);
  const [orders, setOrders] = useState<Array<Record<string, unknown>>>([]);
  const [callbacks, setCallbacks] = useState<Array<Record<string, unknown>>>([]);
  const [reviews, setReviews] = useState<Array<Record<string, unknown>>>([]);
  const [supportMessages, setSupportMessages] = useState<Array<Record<string, unknown>>>([]);
  const [usersList, setUsersList] = useState<Array<Record<string, unknown>>>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [replySession, setReplySession] = useState('');
  const [replyText, setReplyText] = useState('');

  const [sheetsConfigured, setSheetsConfigured] = useState<boolean | null>(null);
  const [sheetsSyncing, setSheetsSyncing] = useState(false);
  const [sheetsStatusMessage, setSheetsStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const checkSheetsStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/google-sheets/status', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setSheetsConfigured(Boolean(data.configured));
      }
    } catch {
      // ignore
    }
  }, []);

  const testSheetsConnection = async () => {
    setSheetsSyncing(true);
    setSheetsStatusMessage(null);
    try {
      const res = await fetch('/api/admin/google-sheets/test', {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();
      if (res.ok) {
        setSheetsStatusMessage({ type: 'success', text: 'Test row successfully sent to your Google Sheet!' });
      } else {
        setSheetsStatusMessage({ type: 'error', text: data.error || 'Failed to send test row to Google Sheet.' });
      }
    } catch {
      setSheetsStatusMessage({ type: 'error', text: 'Network error communicating with Google Sheets.' });
    } finally {
      setSheetsSyncing(false);
    }
  };

  const syncAllToSheets = async () => {
    setSheetsSyncing(true);
    setSheetsStatusMessage(null);
    try {
      const res = await fetch('/api/admin/google-sheets/sync-all', {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();
      if (res.ok) {
        setSheetsStatusMessage({ type: 'success', text: `Successfully synced ${data.count ?? enquiries.length} enquiries to Google Sheet!` });
      } else {
        setSheetsStatusMessage({ type: 'error', text: data.error || 'Failed to sync enquiries to Google Sheet.' });
      }
    } catch {
      setSheetsStatusMessage({ type: 'error', text: 'Network error communicating with Google Sheets.' });
    } finally {
      setSheetsSyncing(false);
    }
  };

  const loadAll = useCallback(async () => {
    if (!user || user.role !== 'admin') return;
    try {
      const [ovRes, enqRes, ordRes, cbRes, revRes, supRes, usrRes] = await Promise.all([
        fetch('/api/admin/overview', { credentials: 'include' }),
        fetch('/api/admin/enquiries', { credentials: 'include' }),
        fetch('/api/admin/orders', { credentials: 'include' }),
        fetch('/api/admin/callbacks', { credentials: 'include' }),
        fetch('/api/admin/reviews', { credentials: 'include' }),
        fetch('/api/admin/support', { credentials: 'include' }),
        fetch('/api/admin/users', { credentials: 'include' }),
      ]);
      if (ovRes.ok) {
        const ov = await ovRes.json();
        setKpis(ov.kpis);
        setAnalyticsSummary(ov.analyticsSummary || []);
        setTopPages(ov.topPages || []);
        setEnquiriesByService(ov.enquiriesByService || []);
      }
      if (enqRes.ok) setEnquiries((await enqRes.json()).enquiries || []);
      if (ordRes.ok) setOrders((await ordRes.json()).orders || []);
      if (cbRes.ok) setCallbacks((await cbRes.json()).callbacks || []);
      if (revRes.ok) setReviews((await revRes.json()).reviews || []);
      if (supRes.ok) setSupportMessages((await supRes.json()).messages || []);
      if (usrRes.ok) setUsersList((await usrRes.json()).users || []);
    } catch {
      // handled gracefully
    }
  }, [user]);

  useEffect(() => {
    loadAll();
    checkSheetsStatus();
  }, [loadAll, checkSheetsStatus]);

  const filteredEnquiries = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return enquiries.filter((e) => {
      const matchesStatus = statusFilter === 'all' || e.status === statusFilter;
      const matchesQuery =
        !q ||
        String(e.full_name).toLowerCase().includes(q) ||
        String(e.company).toLowerCase().includes(q) ||
        String(e.email).toLowerCase().includes(q) ||
        String(e.service_required).toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [enquiries, searchQuery, statusFilter]);

  if (authLoading) {
    return <div className="max-w-7xl mx-auto px-4 py-20 text-sm">Loading Admin Console...</div>;
  }

  if (!user || user.role !== 'admin') {
    return <Navigate to="/login" replace />;
  }

  const updateEnquiryStatus = async (id: number, status: string) => {
    await fetch(`/api/admin/enquiries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status }),
    });
    loadAll();
  };

  const updateCallbackStatus = async (id: number, status: string) => {
    await fetch(`/api/admin/callbacks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status }),
    });
    loadAll();
  };

  const updateReviewStatus = async (id: number, status: string) => {
    await fetch(`/api/admin/reviews/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status }),
    });
    loadAll();
  };

  const handleSendSupportReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replySession || !replyText.trim()) return;
    await fetch('/api/admin/support/reply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ sessionId: replySession, message: replyText.trim() }),
    });
    setReplyText('');
    loadAll();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E6DFD3] dark:border-[#26211D]">
        <div>
          <div className="text-xs text-[#5C534A] dark:text-[#B8AFA3]">EGrothix / Admin Console</div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#2A0202] dark:text-[#F4EFE6] mt-0.5">
            Operations & Growth Analytics
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/admin/export/enquiries"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#E6DFD3] dark:border-[#2C2621] hover:border-[#D4AB6E]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Enquiries CSV</span>
          </a>
          <a
            href="/api/admin/export/orders"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#E6DFD3] dark:border-[#2C2621] hover:border-[#D4AB6E]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Orders CSV</span>
          </a>
          <a
            href="/api/admin/export/users"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#E6DFD3] dark:border-[#2C2621] hover:border-[#D4AB6E]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Users CSV</span>
          </a>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#2A0202] text-[#F4EFE6]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-1 p-1 bg-[#E6DFD3]/60 dark:bg-[#1C1916] overflow-x-auto">
        {[
          { id: 'overview', label: 'Overview & Analytics' },
          { id: 'enquiries', label: `Enquiries (${enquiries.length})` },
          { id: 'orders', label: `Orders (${orders.length})` },
          { id: 'callbacks', label: `Callbacks (${callbacks.length})` },
          { id: 'reviews', label: `Reviews (${reviews.length})` },
          { id: 'support', label: 'Support Desk' },
          { id: 'users', label: `Users (${usersList.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSection(item.id as typeof section)}
            className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${section === item.id
                ? 'bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]'
                : 'text-[#5C534A] dark:text-[#B8AFA3]'
              }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {section === 'overview' && kpis && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { label: 'Total Users', value: kpis.totalUsers },
              { label: 'Total Enquiries', value: kpis.totalEnquiries },
              { label: 'New Enquiries', value: kpis.newEnquiries },
              { label: 'Completed Projects', value: kpis.completedProjects },
              { label: 'Total Orders', value: kpis.totalOrders },
              { label: 'Paid Revenue (INR)', value: `₹${kpis.paidRevenueInr.toLocaleString('en-IN')}` },
              { label: 'Paid Revenue (USD)', value: `$${kpis.paidRevenueUsd.toLocaleString()}` },
              { label: 'Pending Enquiries', value: kpis.pendingEnquiries },
              { label: 'Pending Callbacks', value: kpis.pendingCallbacks },
              { label: 'Pending Reviews', value: kpis.pendingReviews },
            ].map((stat, i) => (
              <div
                key={i}
                className="p-4 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] space-y-1"
              >
                <div className="text-xs text-[#5C534A] dark:text-[#B8AFA3]">{stat.label}</div>
                <div className="font-mono-tabular text-2xl font-semibold text-[#2A0202] dark:text-[#D4AB6E]">
                  {stat.value}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="p-6 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] space-y-4">
              <h2 className="text-base font-semibold text-[#2A0202] dark:text-[#F4EFE6]">
                Enquiries by Service
              </h2>
              {enquiriesByService.length === 0 ? (
                <p className="text-xs text-[#5C534A] dark:text-[#B8AFA3]">No enquiry data recorded yet.</p>
              ) : (
                <div className="space-y-3">
                  {enquiriesByService.map((item, idx) => {
                    const max = Math.max(...enquiriesByService.map((x) => x.count), 1);
                    const pct = Math.round((item.count / max) * 100);
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>{item.label}</span>
                          <span className="font-mono-tabular font-semibold">{item.count}</span>
                        </div>
                        <div className="h-2 bg-[#F4F0E8] dark:bg-[#1C1916]">
                          <div className="h-full bg-[#2A0202] dark:bg-[#D4AB6E]" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="p-6 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] space-y-4">
              <h2 className="text-base font-semibold text-[#2A0202] dark:text-[#F4EFE6]">
                Privacy-Conscious Analytics Events
              </h2>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <div className="font-semibold text-[#B68B4C] dark:text-[#D4AB6E] mb-2">Event Counts</div>
                  {analyticsSummary.length === 0 ? (
                    <p className="text-[#5C534A] dark:text-[#B8AFA3]">No events yet.</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {analyticsSummary.map((ev, i) => (
                        <li key={i} className="flex justify-between font-mono-tabular">
                          <span>{ev.event_type}</span>
                          <span>{ev.count}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div>
                  <div className="font-semibold text-[#B68B4C] dark:text-[#D4AB6E] mb-2">Top Visited Paths</div>
                  {topPages.length === 0 ? (
                    <p className="text-[#5C534A] dark:text-[#B8AFA3]">No page views yet.</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {topPages.map((pg, i) => (
                        <li key={i} className="flex justify-between font-mono-tabular">
                          <span className="truncate max-w-[140px]">{pg.path}</span>
                          <span>{pg.views}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ENQUIRIES */}
      {section === 'enquiries' && (
        <div className="space-y-4">
          {/* Google Sheets Sync Toolbar */}
          <div className="p-3.5 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div>
                <span className="font-semibold text-[#2A0202] dark:text-[#F4EFE6]">Google Sheets Integration: </span>
                {sheetsConfigured ? (
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    Connected & Auto-Syncing
                  </span>
                ) : (
                  <span className="text-[#5C534A] dark:text-[#B8AFA3]">
                    Webhook URL not set in <code className="font-mono bg-[#F4F0E8] dark:bg-[#1C1916] px-1 py-0.5">.env</code>
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={testSheetsConnection}
                disabled={sheetsSyncing || !sheetsConfigured}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E6DFD3] dark:border-[#2C2621] hover:border-[#D4AB6E] disabled:opacity-40"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${sheetsSyncing ? 'animate-spin' : ''}`} />
                <span>Test Connection</span>
              </button>
              <button
                type="button"
                onClick={syncAllToSheets}
                disabled={sheetsSyncing || !sheetsConfigured || enquiries.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614] disabled:opacity-40"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Sync All to Sheet ({enquiries.length})</span>
              </button>
            </div>
          </div>

          {sheetsStatusMessage && (
            <div
              className={`p-3 text-xs flex items-center gap-2 ${sheetsStatusMessage.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800'
                }`}
            >
              {sheetsStatusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{sheetsStatusMessage.text}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#5C534A]" />
              <input
                type="text"
                placeholder="Search name, brand, service..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D]"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D]"
            >
              <option value="all">All Statuses</option>
              <option value="new">New</option>
              <option value="in_review">In Review</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="overflow-x-auto bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E6DFD3] dark:border-[#26211D] text-[#5C534A] dark:text-[#B8AFA3]">
                <tr>
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4">Mobile</th>
                  <th className="py-3 px-4">Brand</th>
                  <th className="py-3 px-4">Service</th>
                  <th className="py-3 px-4">Budget</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DFD3] dark:divide-[#26211D]">
                {filteredEnquiries.map((e) => (
                  <tr key={String(e.id)}>
                    <td className="py-3 px-4 font-mono-tabular">#{String(e.id)}</td>
                    <td className="py-3 px-4">
                      <div className="font-medium">{String(e.full_name)}</div>
                      <div className="text-[#5C534A] dark:text-[#B8AFA3]">{String(e.email)}</div>
                    </td>
                    <td className="py-3 px-4 font-mono-tabular">+91 {String(e.mobile)}</td>
                    <td className="py-3 px-4 font-medium">{String(e.company)}</td>
                    <td className="py-3 px-4">{String(e.service_required)}</td>
                    <td className="py-3 px-4 font-mono-tabular">{String(e.estimated_budget)}</td>
                    <td className="py-3 px-4">
                      <select
                        value={String(e.status)}
                        onChange={(ev) => updateEnquiryStatus(Number(e.id), ev.target.value)}
                        className="px-2 py-1 bg-[#F4F0E8] dark:bg-[#1C1916] border border-[#E6DFD3] dark:border-[#2C2621]"
                      >
                        <option value="new">New</option>
                        <option value="in_review">In Review</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ORDERS */}
      {section === 'orders' && (
        <div className="overflow-x-auto bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E6DFD3] dark:border-[#26211D] text-[#5C534A] dark:text-[#B8AFA3]">
              <tr>
                <th className="py-3 px-4">Order #</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Package</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Gateway</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DFD3] dark:divide-[#26211D]">
              {orders.map((o) => (
                <tr key={String(o.id)}>
                  <td className="py-3 px-4 font-mono-tabular font-medium">{String(o.order_number)}</td>
                  <td className="py-3 px-4">
                    <div>{String(o.customer_name)}</div>
                    <div className="text-[#5C534A] dark:text-[#B8AFA3]">{String(o.customer_email)}</div>
                  </td>
                  <td className="py-3 px-4">{String(o.package_name)}</td>
                  <td className="py-3 px-4 font-mono-tabular">
                    {String(o.currency)} {Number(o.amount).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 capitalize">{String(o.payment_gateway)}</td>
                  <td className="py-3 px-4 capitalize font-medium">{String(o.payment_status)}</td>
                  <td className="py-3 px-4 capitalize">{String(o.order_status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CALLBACKS */}
      {section === 'callbacks' && (
        <div className="overflow-x-auto bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E6DFD3] dark:border-[#26211D] text-[#5C534A] dark:text-[#B8AFA3]">
              <tr>
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Mobile</th>
                <th className="py-3 px-4">Requested At</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DFD3] dark:divide-[#26211D]">
              {callbacks.map((c) => (
                <tr key={String(c.id)}>
                  <td className="py-3 px-4 font-mono-tabular">#{String(c.id)}</td>
                  <td className="py-3 px-4 font-medium">{String(c.name)}</td>
                  <td className="py-3 px-4 font-mono-tabular">+91 {String(c.mobile)}</td>
                  <td className="py-3 px-4 font-mono-tabular">{new Date(String(c.created_at)).toLocaleString()}</td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() =>
                        updateCallbackStatus(Number(c.id), c.status === 'completed' ? 'pending' : 'completed')
                      }
                      className={`px-3 py-1 font-medium capitalize ${c.status === 'completed'
                          ? 'bg-[#032805] text-[#F4EFE6]'
                          : 'bg-[#F4F0E8] dark:bg-[#1C1916] border border-[#D4AB6E]'
                        }`}
                    >
                      {String(c.status)}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* REVIEWS */}
      {section === 'reviews' && (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div
              key={String(r.id)}
              className="p-5 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="text-xs font-mono-tabular text-[#D4AB6E]">
                  {String(r.rating)} / 5 Stars · {String(r.author_name)} ({String(r.company_role)})
                </div>
                <p className="text-sm">{String(r.comment)}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => updateReviewStatus(Number(r.id), 'approved')}
                  className={`px-3 py-1.5 text-xs font-medium ${r.status === 'approved' ? 'bg-[#032805] text-white' : 'border border-[#E6DFD3] dark:border-[#2C2621]'
                    }`}
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => updateReviewStatus(Number(r.id), 'rejected')}
                  className={`px-3 py-1.5 text-xs font-medium ${r.status === 'rejected' ? 'bg-[#2A0202] text-white' : 'border border-[#E6DFD3] dark:border-[#2C2621]'
                    }`}
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUPPORT DESK */}
      {section === 'support' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] divide-y divide-[#E6DFD3] dark:divide-[#26211D] max-h-96 overflow-y-auto">
            {supportMessages.map((m) => (
              <div
                key={String(m.id)}
                onClick={() => setReplySession(String(m.session_id))}
                className="p-4 hover:bg-[#F4F0E8] dark:hover:bg-[#1C1916] cursor-pointer space-y-1"
              >
                <div className="flex justify-between text-xs">
                  <span className="font-semibold">
                    {String(m.sender_name)} ({String(m.sender_role)})
                  </span>
                  <span className="font-mono-tabular text-[#5C534A] dark:text-[#B8AFA3]">{String(m.session_id)}</span>
                </div>
                <p className="text-sm">{String(m.message)}</p>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSendSupportReply}
            className="lg:col-span-5 p-6 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] space-y-4 h-fit"
          >
            <h3 className="text-base font-semibold">Reply to Visitor Session</h3>
            <input
              type="text"
              placeholder="Click a message or paste Session ID"
              value={replySession}
              onChange={(e) => setReplySession(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono-tabular bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
            />
            <textarea
              rows={3}
              placeholder="Write your reply..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Reply</span>
            </button>
          </form>
        </div>
      )}

      {/* USERS */}
      {section === 'users' && (
        <div className="overflow-x-auto bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E6DFD3] dark:border-[#26211D] text-[#5C534A] dark:text-[#B8AFA3]">
              <tr>
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Mobile</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DFD3] dark:divide-[#26211D]">
              {usersList.map((u) => (
                <tr key={String(u.id)}>
                  <td className="py-3 px-4 font-mono-tabular">#{String(u.id)}</td>
                  <td className="py-3 px-4 font-medium">{String(u.name)}</td>
                  <td className="py-3 px-4">{String(u.email)}</td>
                  <td className="py-3 px-4 font-mono-tabular">{String(u.mobile || '—')}</td>
                  <td className="py-3 px-4 capitalize">{String(u.role)}</td>
                  <td className="py-3 px-4 font-mono-tabular">{new Date(String(u.created_at)).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
