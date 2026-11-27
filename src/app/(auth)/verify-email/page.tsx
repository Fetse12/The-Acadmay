import Link from 'next/link';
import type { Metadata } from 'next';
import { CheckCircle2, ArrowRight } from 'lucide-react';

export const metadata: Metadata = { title: 'Email Verification | Timhirt Academy' };

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <div className="space-y-6 text-center">
      <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto">
        <CheckCircle2 className="w-6 h-6" />
      </div>

      <div className="space-y-1">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Account Confirmed
        </h1>
        <p className="text-xs text-[var(--text-secondary)] max-w-xs mx-auto">
          Your email address has been successfully verified. You now have full access to course enrollment, quizzes, and digital credentials.
        </p>
      </div>

      {token && (
        <div className="p-2.5 bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] text-[10px] font-mono text-[var(--text-secondary)] truncate">
          Token: {token}
        </div>
      )}

      <div className="pt-2">
        <Link
          href="/dashboard"
          className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-mono font-medium px-6 py-2.5 rounded-[6px] inline-flex items-center gap-2 transition-colors"
        >
          Enter Study Workspace <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
