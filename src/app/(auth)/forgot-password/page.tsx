'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate token dispatch
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 600);
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-1">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Password Recovery
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Enter your registered email address to receive a secure password reset link.
        </p>
      </div>

      {submitted ? (
        <div className="p-4 bg-[#DCFCE7] border border-[#BBF7D0] rounded-[8px] text-center space-y-3">
          <CheckCircle2 className="w-8 h-8 text-[#15803D] mx-auto" />
          <h2 className="font-serif font-semibold text-sm text-[#15803D]">
            Reset Link Dispatched
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            If an account exists for <span className="font-mono font-medium text-[var(--text-primary)]">{email}</span>, you will receive password reset instructions within moments.
          </p>
          <Link
            href="/login"
            className="text-xs font-mono text-[var(--accent-primary)] hover:underline inline-block pt-2"
          >
            ← Return to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
              Registered Email Address
            </label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. abebe@example.com"
              className="bg-[var(--bg-canvas)] text-sm"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-mono py-2.5 rounded-[6px]"
          >
            {loading ? 'Transmitting Request...' : 'Send Recovery Link'}
          </Button>

          <div className="text-center pt-2">
            <Link
              href="/login"
              className="text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3 h-3" /> Back to Sign In
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
