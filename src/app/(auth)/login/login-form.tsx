'use client';
import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { GraduationCap, BookOpen, ShieldCheck, ArrowRight } from 'lucide-react';

export function LoginFormClient() {
  const router = useRouter();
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
              <div className="text-[11px] text-[var(--mut)] truncate">
                Study Portal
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
              <div className="text-[11px] text-[var(--mut)] truncate">
                Course Studio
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
                Administrator
              </div>
              <div className="text-[11px] text-[var(--mut)] truncate">
                Operations
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Standard Form */}
      <form onSubmit={handleCredentialsSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-[4px] bg-[var(--bad-50)] border border-[var(--bad)] text-xs text-[var(--bad)]">
            {error}
          </div>
        )}

        <div className="space-y-1.5 text-left">
          <label className="text-xs font-semibold text-[var(--ink)] block">
            Email address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@academy.com"
            required
            className="w-full h-11 px-3 text-sm bg-[var(--bg)] border border-[#9AA3B5] rounded-[4px] focus:outline-none focus:ring-2 focus:ring-[var(--brand)] text-[var(--ink)]"
          />
        </div>

        <div className="space-y-1.5 text-left">
          <div className="flex justify-between items-center">
            <label className="text-xs font-semibold text-[var(--ink)]">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs text-[var(--slate)] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            className="w-full h-11 px-3 text-sm bg-[var(--bg)] border border-[#9AA3B5] rounded-[4px] focus:outline-none focus:ring-2 focus:ring-[var(--brand)] text-[var(--ink)]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-semibold rounded-[4px] transition-colors flex items-center justify-center gap-2"
        >
          {loading ? 'Authenticating...' : 'Sign in to platform'}
        </button>
      </form>
    </div>
  );
}
