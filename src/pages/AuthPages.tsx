import { AlertCircle, CheckCircle2 } from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.tsx';

export function LoginPage() {
  const { refreshUser } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid credentials.');
        return;
      }
      await refreshUser();
      navigate(data.user?.role === 'admin' ? '/admin' : '/dashboard');
    } catch {
      setError('Network error while signing in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 lg:py-24">
      <div className="p-8 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] space-y-6">
        <div>
          <div className="text-xs font-medium text-[#B68B4C] dark:text-[#D4AB6E]">EGrothix Account</div>
          <h1 className="font-editorial text-3xl font-semibold text-[#2A0202] dark:text-[#F4EFE6] mt-1">Sign In</h1>
        </div>

        {error && (
          <div className="p-3 bg-[#2A0202]/10 border border-[#2A0202] text-xs text-[#2A0202] dark:text-[#F4EFE6] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#5C534A] dark:text-[#B8AFA3] mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C534A] dark:text-[#B8AFA3] mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
            />
          </div>

          <div className="flex items-center justify-end">
            <Link to="/forgot-password" className="text-xs text-[#B68B4C] dark:text-[#D4AB6E] hover:underline">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 text-sm font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614] hover:opacity-95 disabled:opacity-50"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="pt-4 border-t border-[#E6DFD3] dark:border-[#26211D] text-xs text-center text-[#5C534A] dark:text-[#B8AFA3]">
          New to EGrothix?{' '}
          <Link to="/register" className="font-medium text-[#2A0202] dark:text-[#D4AB6E] hover:underline">
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { refreshUser } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [company, setCompany] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (mobile && !/^\d{10}$/.test(mobile)) {
      setError('Mobile number must be exactly 10 digits.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          mobile: mobile.trim(),
          company: company.trim(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed.');
        return;
      }
      await refreshUser();
      navigate('/dashboard', { state: { verificationCode: data.verificationCode } });
    } catch {
      setError('Network error during registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 lg:py-24">
      <div className="p-8 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] space-y-6">
        <div>
          <div className="text-xs font-medium text-[#B68B4C] dark:text-[#D4AB6E]">Client Portal</div>
          <h1 className="font-editorial text-3xl font-semibold text-[#2A0202] dark:text-[#F4EFE6] mt-1">
            Create Account
          </h1>
        </div>

        {error && (
          <div className="p-3 bg-[#2A0202]/10 border border-[#2A0202] text-xs text-[#2A0202] dark:text-[#F4EFE6] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#5C534A] dark:text-[#B8AFA3] mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C534A] dark:text-[#B8AFA3] mb-1">Email Address *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C534A] dark:text-[#B8AFA3] mb-1">
              10-Digit Mobile (Optional)
            </label>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
              className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C534A] dark:text-[#B8AFA3] mb-1">
              Company / Brand (Optional)
            </label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C534A] dark:text-[#B8AFA3] mb-1">
              Password (min 8 characters) *
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 text-sm font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614] hover:opacity-95 disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="pt-4 border-t border-[#E6DFD3] dark:border-[#26211D] text-xs text-center text-[#5C534A] dark:text-[#B8AFA3]">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-[#2A0202] dark:text-[#D4AB6E] hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [devCode, setDevCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to process request.');
        return;
      }
      if (data.devResetCode) setDevCode(data.devResetCode);
      setStep('reset');
    } catch {
      setError('Network error.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), code: code.trim(), newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid reset code.');
        return;
      }
      setStep('done');
    } catch {
      setError('Network error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 lg:py-24">
      <div className="p-8 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] space-y-6">
        <h1 className="font-editorial text-3xl font-semibold text-[#2A0202] dark:text-[#F4EFE6]">
          Password Recovery
        </h1>

        {error && (
          <div className="p-3 bg-[#2A0202]/10 border border-[#2A0202] text-xs text-[#2A0202] dark:text-[#F4EFE6]">
            {error}
          </div>
        )}

        {step === 'request' && (
          <form onSubmit={handleRequest} className="space-y-4">
            <p className="text-xs text-[#5C534A] dark:text-[#B8AFA3]">
              Enter your registered email address to receive a password reset code.
            </p>
            <input
              type="email"
              required
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 text-sm font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]"
            >
              {loading ? 'Sending...' : 'Send Reset Code'}
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleReset} className="space-y-4">
            {devCode && (
              <div className="p-3 bg-[#F4F0E8] dark:bg-[#1C1916] border border-[#D4AB6E] text-xs font-mono-tabular">
                Sandbox Reset Code: <strong>{devCode}</strong>
              </div>
            )}
            <div>
              <label className="block text-xs font-medium mb-1">Reset Code</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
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
                className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 text-sm font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]"
            >
              {loading ? 'Updating...' : 'Reset Password'}
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-[#032805] dark:text-[#D4AB6E]">
              <CheckCircle2 className="w-4 h-4" />
              <span>Password updated successfully.</span>
            </div>
            <Link
              to="/login"
              className="block w-full text-center py-3 text-sm font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]"
            >
              Proceed to Sign In
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
