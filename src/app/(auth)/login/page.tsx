import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { LoginFormClient } from './login-form';

export const metadata: Metadata = { title: 'Sign In | Timhirt Academy' };

export default function LoginPage() {
  return (
    <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-8 shadow-featured max-w-md mx-auto">
      <div className="text-center mb-6">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-[var(--brand)]">
          Welcome to Timhirt
        </h1>
        <p className="text-xs text-[var(--mut)] mt-1.5">
          Sign in to access your coursework, author curriculum, or manage operations.
        </p>
      </div>

      <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--mut)]">Loading authentication interface...</div>}>
        <LoginFormClient />
      </Suspense>

      <div className="pt-6 mt-6 border-t border-[var(--line)] text-center text-xs text-[var(--mut)]">
        Don&apos;t have an account?{' '}
        <Link href="/register" className="text-[var(--slate)] font-semibold hover:underline">
          Create an account
        </Link>
      </div>
    </div>
  );
}
