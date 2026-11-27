import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { SignOutButton } from '@/components/auth/sign-out-button';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  CreditCard,
  Tag,
  History,
  Sliders,
  ShieldAlert,
} from 'lucide-react';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const role = user.role ?? '';
  if (role !== 'admin') redirect('/dashboard');

  const navItems = [
    { href: '/admin', label: 'Overview', icon: LayoutDashboard },
    { href: '/admin/courses', label: 'Curriculum Moderation', icon: BookOpen },
    { href: '/admin/users', label: 'Users & Roles', icon: Users },
    { href: '/admin/orders', label: 'Transactions', icon: CreditCard },
    { href: '/admin/categories', label: 'Categories', icon: Tag },
    { href: '/admin/audit', label: 'Audit Trail', icon: History },
    { href: '/admin/settings', label: 'Settings', icon: Sliders },
  ];

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)]">
      {/* Editorial Ink Sidebar */}
      <aside className="w-64 border-r border-[var(--border-default)] bg-[#18181B] text-zinc-300 flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="p-5 border-b border-zinc-800">
            <Link href="/" className="font-serif font-bold text-lg text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-[var(--accent-primary)]" />
              <span>{process.env.NEXT_PUBLIC_APP_NAME ?? 'Timhirt Academy'}</span>
            </Link>
            <div className="text-[10px] font-mono uppercase text-teal-400 mt-1 font-semibold tracking-wider">
              Administration Console
            </div>
          </div>

          {/* Navigation */}
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-xs font-mono text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
                >
                  <Icon className="w-4 h-4 text-zinc-400" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Info */}
        <div className="p-4 border-t border-zinc-800 bg-[#121214] text-xs font-mono space-y-2">
          <div>
            <p className="font-medium text-white truncate">{user.name}</p>
            <p className="text-[10px] text-zinc-400 truncate">{user.email}</p>
          </div>
          <Link
            href="/dashboard"
            className="text-[11px] text-teal-400 hover:underline block"
          >
            ← Return to Workspace
          </Link>
          <div className="pt-2 border-t border-zinc-800">
            <SignOutButton
              variant="sidebar"
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs font-mono text-red-400 hover:bg-zinc-800 transition-colors text-left"
            />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
