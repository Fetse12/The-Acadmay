import Link from 'next/link';
import { BookOpen, Home } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Page Not Found | Timhirt Academy',
  description: 'The requested resource or curriculum module could not be found.',
};

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center bg-[var(--bg)] text-[var(--ink)] px-6 py-16">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-[var(--sand)] border border-[var(--sand-2)] text-[var(--brand)] font-mono font-bold text-xl flex items-center justify-center mx-auto">
          404
        </div>

        <div className="space-y-2">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-[var(--brand)]">
            Page Not Found
          </h1>
          <p className="text-sm text-[var(--mut)] leading-relaxed">
            The page, lesson, or credential record you requested does not exist or may have been relocated.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/courses"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold px-4 py-2.5 rounded-[4px] transition-colors no-underline"
          >
            <BookOpen className="w-4 h-4" />
            <span>Browse Curriculum</span>
          </Link>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[var(--bg)] border border-[var(--line)] hover:border-[var(--brand)] text-[var(--ink)] text-xs font-semibold px-4 py-2.5 rounded-[4px] transition-colors no-underline"
          >
            <Home className="w-4 h-4" />
            <span>Return Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
