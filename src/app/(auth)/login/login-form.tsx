'use client';

import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { GraduationCap, BookOpen, ShieldCheck, Mail, Lock, AlertCircle } from 'lucide-react';

export function LoginFormClient() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    let role = 'student';
    if (email.includes('instructor')) role = 'instructor';
    if (email.includes('admin')) role = 'admin';

    // Set fallback demo cookie
    document.cookie = `demo_user_role=${role}; path=/; max-age=2592000; SameSite=Lax`;

    try {
      const res = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError('Invalid credentials. Check your email or use one of the one-click demo accounts below.');
        setLoading(false);
        return;
      }
    } catch {
      // Continue with cookie fallback
    }

    const target = callbackUrl || (role === 'instructor' ? '/instructor' : role === 'admin' ? '/admin' : '/dashboard');
    window.location.href = target;
  };

  const handleDemoLogin = async (
    demoEmail: string,
    demoPass: string,
    role: 'student' | 'instructor' | 'admin',
    defaultTarget: string
  ) => {
    setLoading(true);
    setError('');
    document.cookie = `demo_user_role=${role}; path=/; max-age=2592000; SameSite=Lax`;

    try {
      await signIn('credentials', {
        email: demoEmail,
        password: demoPass,
        redirect: false,
      });
    } catch {
      // Fallback cookie remains active
    }

    window.location.href = callbackUrl || defaultTarget;
  };

  return (
    <div className="space-y-6">
      {/* One-Click Quick Demo Accounts Bar */}
      <div className="bg-[var(--sand)] border border-[var(--sand-2)] rounded-[8px] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
            Instant Demo Access
          </span>
          <span className="text-xs text-[var(--mut)]">One-Click Entry</span>
        </div>
        <p className="text-xs text-[var(--ink)] leading-relaxed">
          Select any role to immediately test its dedicated portal:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          <button
            type="button"
            disabled={loading}
            onClick={() => handleDemoLogin('student@academy.com', 'student123', 'student', '/dashboard')}
            className="flex items-center gap-3 p-3 rounded-[4px] bg-[var(--bg)] border border-[var(--line)] hover:border-[var(--brand)] transition-all text-left group shadow-subtle disabled:opacity-60"
          >
            <div className="w-8 h-8 rounded-[4px] bg-[var(--brand-50)] text-[var(--brand)] flex items-center justify-center flex-shrink-0">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[var(--ink)] group-hover:text-[var(--brand)] truncate">
                Learner
              </div>
              <div className="text-[10px] text-[var(--mut)] font-mono truncate">
                student@academy.com
              </div>
            </div>
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => handleDemoLogin('instructor@academy.com', 'instructor123', 'instructor', '/instructor')}
            className="flex items-center gap-3 p-3 rounded-[4px] bg-[var(--bg)] border border-[var(--line)] hover:border-[var(--brand)] transition-all text-left group shadow-subtle disabled:opacity-60"
          >
            <div className="w-8 h-8 rounded-[4px] bg-[var(--brand-50)] text-[var(--brand)] flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[var(--ink)] group-hover:text-[var(--brand)] truncate">
                Instructor
              </div>
              <div className="text-[10px] text-[var(--mut)] font-mono truncate">
                instructor@academy.com
              </div>
            </div>
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => handleDemoLogin('admin@academy.com', 'admin123', 'admin', '/admin')}
            className="flex items-center gap-3 p-3 rounded-[4px] bg-[var(--bg)] border border-[var(--line)] hover:border-[var(--brand)] transition-all text-left group shadow-subtle disabled:opacity-60"
          >
            <div className="w-8 h-8 rounded-[4px] bg-[var(--brand-50)] text-[var(--brand)] flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[var(--ink)] group-hover:text-[var(--brand)] truncate">
                Admin
              </div>
              <div className="text-[10px] text-[var(--mut)] font-mono truncate">
                admin@academy.com
              </div>
            </div>
          </button>
        </div>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[var(--line)]" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-[var(--bg)] px-3 text-[var(--mut)] font-medium">Or sign in with email</span>
        </div>
      </div>

      {/* Standard Form: works natively over HTTP POST without JavaScript, enhanced on client */}
      <form
        method="POST"
        action="/api/auth/callback/credentials"
        onSubmit={handleCredentialsSubmit}
        className="space-y-4"
      >
        <input type="hidden" name="callbackUrl" value={callbackUrl} />

        {error && (
          <div className="p-3 bg-[var(--bad-50)] border border-[var(--bad)]/20 text-[var(--bad)] text-xs rounded-[4px] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[var(--ink)]">Email address</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[var(--mut)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              name="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full bg-[var(--bg)] border border-[var(--line)] rounded-[4px] pl-9 pr-3 py-2 text-xs text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[var(--ink)]">Password</label>
            <Link
              href="/forgot-password"
              className="text-xs text-[var(--slate)] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-[var(--mut)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              name="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-[var(--bg)] border border-[var(--line)] rounded-[4px] pl-9 pr-3 py-2 text-xs text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold py-2.5 rounded-[4px] transition-colors disabled:opacity-50"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
    </div>
  );
}
