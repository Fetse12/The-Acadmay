'use client';

import React, { useState, use } from 'react';
import Link from 'next/link';
import { Lock, CheckCircle2, AlertCircle } from 'lucide-react';
import { resetPassword } from '@/modules/identity/application/reset-password';

interface PageProps {
  searchParams: Promise<{ token?: string }>;
}

export default function ResetPasswordPage({ searchParams }: PageProps) {
  const resolvedParams = use(searchParams);
  const token = resolvedParams.token || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError('Missing or invalid reset token. Please request a new link.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await resetPassword({ token, password });
      setSuccess(true);
    } catch (err: any) {
      setError(err?.message || 'Failed to update password. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-8 shadow-featured max-w-md mx-auto space-y-6">
      <div className="text-center space-y-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-[var(--brand)]">
          Set New Password
        </h1>
        <p className="text-xs text-[var(--mut)]">
          Enter a new, secure password for your Timhirt Academy account.
        </p>
      </div>

      {error && (
        <div className="p-3 bg-[var(--bad-50)] border border-[var(--bad)]/20 text-[var(--bad)] text-xs rounded-[4px] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success ? (
        <div className="p-6 bg-[var(--ok-50)] border border-[var(--ok)]/20 rounded-[8px] text-center space-y-3">
          <CheckCircle2 className="w-8 h-8 text-[var(--ok)] mx-auto" />
          <h2 className="font-heading font-semibold text-sm text-[var(--ok)]">
            Password Updated Successfully
          </h2>
          <p className="text-xs text-[var(--mut)] leading-relaxed">
            Your account credentials have been updated. You can now sign in with your new password.
          </p>
          <div className="pt-2">
            <Link
              href="/login"
              className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold px-5 py-2.5 rounded-[4px] inline-block transition-colors no-underline"
            >
              Sign In to Your Account
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--ink)]">New Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[var(--mut)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full bg-[var(--bg)] border border-[var(--line)] rounded-[4px] pl-9 pr-3 py-2 text-xs text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--ink)]">Confirm New Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[var(--mut)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full bg-[var(--bg)] border border-[var(--line)] rounded-[4px] pl-9 pr-3 py-2 text-xs text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !token}
            className="w-full bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold py-2.5 rounded-[4px] transition-colors disabled:opacity-50"
          >
            {loading ? 'Saving New Password...' : 'Save New Password'}
          </button>

          {!token && (
            <div className="p-3 bg-[var(--warn-50)] text-[var(--warn)] text-xs rounded-[4px] text-center">
              Invalid or missing reset token. Please request a new link from the forgot password page.
            </div>
          )}

          <div className="text-center pt-2">
            <Link href="/login" className="text-xs text-[var(--slate)] hover:underline font-medium">
              ← Return to Sign In
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
