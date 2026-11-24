import React from 'react';
import Link from 'next/link';

export function Sidebar({ items }: { items: Array<{ href: string; label: string; icon?: React.ReactNode }> }) {
  return (
    <aside className="w-64 border-r bg-muted/20 min-h-screen p-4">
      <nav className="space-y-1">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium hover:bg-accent hover:text-accent-foreground"
          >
            {item.icon}
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
