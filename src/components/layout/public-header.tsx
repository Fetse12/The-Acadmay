'use client';

import Link from 'next/link';
import { LayoutDashboard, User } from 'lucide-react';
import { LanguageSwitcher } from '@/components/i18n/language-switcher';
import { SignOutButton } from '@/components/auth/sign-out-button';
import { useI18n } from '@/lib/i18n/context';

interface PublicHeaderProps {
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    role: string;
  } | null;
  dashboardHref: string;
}

export function PublicHeader({ user, dashboardHref }: PublicHeaderProps) {
  const { dict } = useI18n();

  return (
    <header className="border-b border-[var(--line)] bg-[var(--bg)] sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link
          href="/"
          aria-label="Timhirt Academy Home"
          className="font-heading font-bold text-2xl text-[var(--brand)] tracking-tight no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] rounded-[2px]"
        >
          Timhirt<span className="text-[var(--slate)]">.</span>
        </Link>

        <nav aria-label="Main Navigation" className="flex items-center gap-3 sm:gap-4 text-xs font-semibold">
          <Link
            href="/courses"
            className="text-[var(--ink)] hover:text-[var(--brand)] transition-colors no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] rounded-[2px] px-1 py-0.5"
          >
            {dict.nav.courses}
          </Link>
          <Link
            href="/verify"
            className="text-[var(--mut)] hover:text-[var(--brand)] transition-colors hidden sm:block no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] rounded-[2px] px-1 py-0.5"
          >
            {dict.nav.verify}
          </Link>

          <LanguageSwitcher />

          {user ? (
            <div className="flex items-center gap-2.5 sm:gap-3">
              <Link
                href={dashboardHref}
                className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold px-3.5 py-2 rounded-[4px] flex items-center gap-1.5 transition-colors no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
              >
                <LayoutDashboard className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{dict.nav.dashboard}</span>
              </Link>
              <div className="hidden md:flex items-center gap-1.5 text-xs text-[var(--slate)] font-mono">
                <User className="w-3.5 h-3.5 text-[var(--brand)]" aria-hidden="true" />
                <span className="font-bold text-[var(--ink)] truncate max-w-[120px]">
                  {user.name || user.email}
                </span>
              </div>
              <SignOutButton variant="button" label={dict.nav.signOut} />
            </div>
          ) : (
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                href="/login"
                className="text-[var(--brand)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] rounded-[2px] px-1 py-0.5"
              >
                {dict.nav.signIn}
              </Link>
              <Link
                href="/register"
                className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold px-4 py-2 rounded-[4px] transition-colors no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
              >
                {dict.nav.getStarted}
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
