'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { ArrowRight, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export function RegisterFormClient() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create account');
      }

      setSuccess(true);

      // Attempt automatic sign in with the new credentials
      const signInRes = await signIn('credentials', {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      // Set cookie fallback for client role
      document.cookie = `demo_user_role=student; path=/; max-age=2592000; SameSite=Lax`;

      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 1200);
    } catch (err: any) {
      setError(err?.message || 'Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-8 text-center space-y-4 shadow-sm">
        <div className="w-12 h-12 rounded-full bg-[var(--ok-50,rgba(34,197,94,0.1))] text-green-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <h2 className="font-heading text-xl font-bold text-[var(--text-primary)]">
          Account Created!
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Signing you into your new student account now...
        </p>
        <div className="flex justify-center pt-2">
          <Loader2 className="w-5 h-5 animate-spin text-[var(--brand,#1D3557)]" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-8 shadow-[0_4px_12px_rgba(24,24,27,0.04)]">
      <div className="text-center mb-6">
        <h1 className="font-serif text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Create Student Account
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          Join our learning community and access expert-crafted courses
        </p>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-3 py-2.5 rounded-md text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-xs font-mono uppercase text-[var(--text-secondary)] mb-1">
            Full Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand,#1D3557)] focus:border-transparent transition-all"
            placeholder="Abebe Bekele"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-xs font-mono uppercase text-[var(--text-secondary)] mb-1">
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand,#1D3557)] focus:border-transparent transition-all"
            placeholder="abebe.bekele@academy.com"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-xs font-mono uppercase text-[var(--text-secondary)] mb-1">
            Password (minimum 6 characters)
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand,#1D3557)] focus:border-transparent transition-all"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#1D3557] hover:bg-[#152740] text-white font-medium py-2.5 rounded-[6px] text-sm transition-colors duration-150 shadow-sm flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Creating Account...
            </>
          ) : (
            <>
              Create Student Account
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="pt-6 mt-6 border-t border-[var(--border-default)] text-center text-xs font-mono text-[var(--text-secondary)]">
        Already registered?{' '}
        <Link href="/login" className="text-[#1D3557] font-semibold hover:underline">
          Sign In
        </Link>
      </div>
    </div>
  );
}
