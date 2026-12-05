import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { PublicHeader } from '@/components/layout/public-header';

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
      {/* Skip to Main Content Link for WCAG Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 bg-[var(--brand)] text-white px-3 py-1.5 z-50 text-xs font-semibold rounded-[4px] outline-none ring-2 ring-[var(--brand-hover)]"
      >
        Skip to main content
      </a>

      {/* Navigation Bar */}
      <PublicHeader user={user} dashboardHref={dashboardHref} />

      {/* Main Content */}
      <main id="main-content" className="flex-1 focus:outline-none">{children}</main>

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
