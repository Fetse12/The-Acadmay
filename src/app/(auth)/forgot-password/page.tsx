'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, CheckCircle2, AlertCircle } from 'lucide-react';
import { requestPasswordReset } from '@/modules/identity/application/reset-password';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await requestPasswordReset(email.trim().toLowerCase());
      setSubmitted(true);
    } catch (err: any) {
      setError(err?.message || 'Failed to dispatch password recovery link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-8 shadow-featured max-w-md mx-auto space-y-6">
      <div className="text-center space-y-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-[var(--brand)]">
          Password Recovery
        </h1>
        <p className="text-xs text-[var(--mut)]">
          Enter your registered email address to receive a secure password reset link.
        </p>
      </div>

      {error && (
        <div className="p-3 bg-[var(--bad-50)] border border-[var(--bad)]/20 text-[var(--bad)] text-xs rounded-[4px] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {submitted ? (
        <div className="p-6 bg-[var(--ok-50)] border border-[var(--ok)]/20 rounded-[8px] text-center space-y-3">
          <CheckCircle2 className="w-8 h-8 text-[var(--ok)] mx-auto" />
          <h2 className="font-heading font-semibold text-sm text-[var(--ok)]">
            Reset Link Dispatched
          </h2>
          <p className="text-xs text-[var(--mut)] leading-relaxed">
            If an account exists for <span className="font-mono font-bold text-[var(--ink)]">{email}</span>, you will receive password reset instructions within moments.
          </p>
          <div className="pt-2">
            <Link
              href="/login"
              className="text-xs font-semibold text-[var(--brand)] hover:underline inline-block"
            >
              ← Return to Sign In
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--ink)]">Email address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[var(--mut)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-[var(--bg)] border border-[var(--line)] rounded-[4px] pl-9 pr-3 py-2 text-xs text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold py-2.5 rounded-[4px] transition-colors disabled:opacity-50"
          >
            {loading ? 'Sending Recovery Link...' : 'Send Recovery Link'}
          </button>

          <div className="text-center pt-2">
            <Link href="/login" className="text-xs text-[var(--slate)] hover:underline font-medium">
              Remember your password? Sign in
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
