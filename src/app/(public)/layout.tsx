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
              href="/verify"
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
        <div className="max-w-6xl mx-auto px-6 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-xs text-[var(--mut)]">
            <div className="md:col-span-2 space-y-2">
              <span className="font-heading font-semibold text-[var(--brand)] text-base">Timhirt Academy</span>
              <p className="max-w-sm leading-relaxed">
                Professional online academy providing industry-accredited curriculum, technical labs, and verifiable credentials for Ethiopia and East Africa.
              </p>
              <p className="text-[11px] text-[var(--mut)] pt-2">
                © {new Date().getFullYear()} Timhirt Academy. All rights reserved.
              </p>
            </div>

            <div className="space-y-2.5">
              <span className="font-heading font-semibold text-[var(--ink)] block uppercase tracking-wider text-[11px]">
                Curriculum & Registry
              </span>
              <ul className="space-y-1.5">
                <li><Link href="/courses" className="hover:text-[var(--brand)] hover:underline">Course Catalog</Link></li>
                <li><Link href="/verify" className="hover:text-[var(--brand)] hover:underline">Verify Credential</Link></li>
                <li>
                  <Link
                    href={user?.role === 'instructor' || user?.role === 'admin' ? '/instructor' : '/login?callbackUrl=/instructor'}
                    className="hover:text-[var(--brand)] hover:underline"
                  >
                    Instructor Studio
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <span className="font-heading font-semibold text-[var(--ink)] block uppercase tracking-wider text-[11px]">
                Trust & Institutional
              </span>
              <ul className="space-y-1.5">
                <li><Link href="/about" className="hover:text-[var(--brand)] hover:underline">About Us</Link></li>
                <li><Link href="/contact" className="hover:text-[var(--brand)] hover:underline">Contact Support</Link></li>
                <li><Link href="/terms" className="hover:text-[var(--brand)] hover:underline">Terms of Service</Link></li>
                <li><Link href="/privacy" className="hover:text-[var(--brand)] hover:underline">Privacy Policy</Link></li>
                <li><Link href="/refunds" className="hover:text-[var(--brand)] hover:underline">Refund Policy</Link></li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
