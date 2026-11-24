import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Create Student Account | The Academy' };

export default function RegisterPage() {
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

      <form action="/api/register" method="POST" className="space-y-4">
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
            className="w-full bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent transition-all"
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
            className="w-full bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent transition-all"
            placeholder="abebe.bekele@academy.com"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-xs font-mono uppercase text-[var(--text-secondary)] mb-1">
            Password (minimum 8 characters)
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            className="w-full bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent transition-all"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-medium py-2.5 rounded-[6px] text-sm transition-colors duration-150 shadow-sm"
        >
          Create Student Account
        </button>
      </form>

      <div className="pt-6 mt-6 border-t border-[var(--border-default)] text-center text-xs font-mono text-[var(--text-secondary)]">
        Already registered?{' '}
        <Link href="/login" className="text-[var(--accent-primary)] font-semibold hover:underline">
          Sign In
        </Link>
      </div>
    </div>
  );
}
