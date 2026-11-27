import React from 'react';
import Link from 'next/link';

export function Header({ user }: { user?: { name?: string | null; email?: string | null } | null }) {
  return (
    <header className="border-b bg-background sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="font-bold text-xl text-primary">
          Timhirt Academy
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/courses" className="text-sm font-medium hover:text-primary">
            Courses
          </Link>
          {user ? (
            <Link href="/dashboard" className="text-sm font-medium hover:text-primary">
              My Learning
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium hover:text-primary">
                Sign In
              </Link>
              <Link
                href="/register"
                className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
