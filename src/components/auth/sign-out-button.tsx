'use client';

import React from 'react';
import { signOut } from 'next-auth/react';
import { LogOut } from 'lucide-react';

interface SignOutButtonProps {
  className?: string;
  variant?: 'minimal' | 'sidebar' | 'button';
  label?: string;
}

export function SignOutButton({ className = '', variant = 'sidebar', label = 'Sign Out' }: SignOutButtonProps) {
  const [loading, setLoading] = React.useState(false);

  const handleSignOut = async (e: React.MouseEvent) => {
    e.preventDefault();
    setLoading(true);

    // Clear demo role cookie
    document.cookie = 'demo_user_role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';

    try {
      await signOut({ callbackUrl: '/login', redirect: false });
    } catch {
      // Fallback
    }

    // Also call server logout to clear all session cookies
    window.location.href = '/api/auth/logout';
  };

  if (variant === 'button') {
    return (
      <button
        onClick={handleSignOut}
        disabled={loading}
        className={className || "px-3 py-1.5 rounded text-xs font-semibold bg-red-50 text-red-700 hover:bg-red-100 transition-colors flex items-center gap-1.5"}
      >
        <LogOut className="w-3.5 h-3.5" />
        <span>{loading ? 'Signing out...' : label}</span>
      </button>
    );
  }

  return (
    <button
      onClick={handleSignOut}
      disabled={loading}
      className={className || "w-full flex items-center gap-2 px-3 py-2 rounded-[6px] text-xs font-mono text-red-600 hover:bg-red-50 transition-colors text-left"}
    >
      <LogOut className="w-3.5 h-3.5 flex-shrink-0" />
      <span>{loading ? 'Signing out...' : label}</span>
    </button>
  );
}
