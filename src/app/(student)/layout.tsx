import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { BookOpen, Award, CreditCard, Settings, GraduationCap, ArrowUpRight, Compass } from 'lucide-react';
import { SignOutButton } from '@/components/auth/sign-out-button';

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const navItems = [
    { href: '/dashboard', label: 'My Learning Workspace', icon: BookOpen },
    { href: '/courses', label: 'Browse Course Catalog', icon: Compass },
    { href: '/certificates', label: 'Credentials & Certificates', icon: Award },
    { href: '/orders', label: 'Payment History', icon: CreditCard },
    { href: '/settings', label: 'Profile Settings', icon: Settings },
  ];

  const role = user.role || 'student';

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)]">
      {/* Editorial Student Sidebar */}
      <aside className="w-64 border-r border-[var(--border-default)] bg-[var(--bg-surface)] flex flex-col justify-between">
        <div>
          {/* Brand */}
          <div className="p-5 border-b border-[var(--border-default)]">
            <Link href="/" className="font-serif font-bold text-lg text-[var(--text-primary)] flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-[var(--accent-primary)]" />
              <span>{process.env.NEXT_PUBLIC_APP_NAME ?? 'The Academy'}</span>
            </Link>
            <div className="text-[10px] font-mono uppercase text-[var(--accent-primary)] mt-1 font-semibold tracking-wider">
              Learner Space
            </div>
          </div>

          {/* Navigation */}
          <nav className="p-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-xs font-mono text-[var(--text-primary)] hover:bg-[var(--bg-muted)] transition-colors"
                >
                  <Icon className="w-4 h-4 text-[var(--text-secondary)]" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Footnote, Portal Switches & Logout */}
        <div className="p-4 border-t border-[var(--border-default)] bg-[var(--bg-canvas)] space-y-2">
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{user.name}</p>
            <p className="text-[10px] font-mono text-[var(--text-secondary)] truncate">{user.email}</p>
          </div>
          {['instructor', 'admin'].includes(role) && (
            <Link
              href="/instructor"
              className="text-xs font-mono text-[var(--accent-primary)] hover:underline flex items-center gap-1 pt-1"
            >
              Instructor Studio <ArrowUpRight className="w-3 h-3" />
            </Link>
          )}
          {role === 'admin' && (
            <Link
              href="/admin"
              className="text-xs font-mono text-purple-700 hover:underline flex items-center gap-1"
            >
              Admin Panel <ArrowUpRight className="w-3 h-3" />
            </Link>
          )}
          <div className="pt-2 border-t border-[var(--border-default)]">
            <SignOutButton variant="sidebar" />
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
