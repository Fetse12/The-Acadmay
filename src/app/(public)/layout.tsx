import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { SignOutButton } from '@/components/auth/sign-out-button';
import { User, LayoutDashboard } from 'lucide-react';

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const dashboardHref =
    user?.role === 'instructor'
      ? '/instructor'
      : user?.role === 'admin'
      ? '/admin'
      : '/dashboard';

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)] font-body">
      {/* Navigation Bar */}
      <header className="border-b border-[var(--line)] bg-[var(--bg)] sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-heading font-bold text-2xl text-[var(--brand)] tracking-tight no-underline">
            Timhirt<span className="text-[var(--slate)]">.</span>
          </Link>

          <nav className="flex items-center gap-4 sm:gap-5 text-xs font-semibold">
            <Link
              href="/courses"
              className="text-[var(--ink)] hover:text-[var(--brand)] transition-colors no-underline"
            >
              Courses
            </Link>
            <Link
              href="/verify/ACAD-2026-ETH9821"
              className="text-[var(--mut)] hover:text-[var(--brand)] transition-colors hidden sm:block no-underline"
            >
              Verify Credential
            </Link>

            {user ? (
              <div className="flex items-center gap-2.5 sm:gap-3">
                <Link
                  href={dashboardHref}
                  className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold px-3.5 py-2 rounded-[4px] flex items-center gap-1.5 transition-colors no-underline"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Dashboard</span>
                </Link>
                <div className="hidden md:flex items-center gap-1.5 text-xs text-[var(--slate)] font-mono">
                  <User className="w-3.5 h-3.5 text-[var(--brand)]" />
                  <span className="font-bold text-[var(--ink)] truncate max-w-[120px]">{user.name || user.email}</span>
                </div>
                <SignOutButton variant="button" />
              </div>
            ) : (
              <div className="flex items-center gap-3 sm:gap-4">
                <Link
                  href="/login"
                  className="text-[var(--brand)] hover:underline"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold px-4 py-2 rounded-[4px] transition-colors no-underline"
                >
                  Get started
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t border-[var(--line)] bg-[var(--soft)] py-12">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--mut)]">
          <div>
            <span className="font-heading font-semibold text-[var(--brand)] text-sm">Timhirt Academy</span>
            <p className="mt-0.5">Professional education for Ethiopia and East Africa.</p>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/courses" className="hover:underline">Catalog</Link>
            <Link href="/verify/ACAD-2026-ETH9821" className="hover:underline">Verify Credential</Link>
            <Link href="/login" className="hover:underline">Instructor Portal</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
