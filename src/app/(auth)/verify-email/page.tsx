import Link from 'next/link';
import type { Metadata } from 'next';
import { CheckCircle2, AlertCircle, Mail, ArrowRight } from 'lucide-react';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Email Verification | Timhirt Academy' };

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  let status: 'missing' | 'verified' | 'invalid' = 'missing';
  let verifiedEmail: string | null = null;

  if (token) {
    try {
      const record = await db.verificationToken.findUnique({ where: { token } });
      if (record && record.expires > new Date()) {
        await db.$transaction(async (tx) => {
          await tx.user.updateMany({
            where: { email: record.identifier },
            data: { emailVerifiedAt: new Date() },
          });
          await tx.verificationToken.delete({ where: { token } });
        });
        status = 'verified';
        verifiedEmail = record.identifier;
      } else {
        status = 'invalid';
      }
    } catch {
      status = 'invalid';
    }
  }

  return (
    <div className="space-y-6 text-center">
      {status === 'verified' ? (
        <>
          <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="font-serif text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Account Confirmed
            </h1>
            <p className="text-xs text-[var(--text-secondary)] max-w-xs mx-auto">
              {verifiedEmail ? (
                <>
                  Your email (<span className="font-mono font-semibold">{verifiedEmail}</span>) has been verified.
                </>
              ) : (
                'Your email address has been verified.'
              )}
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/dashboard"
              className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-mono font-medium px-6 py-2.5 rounded-[6px] inline-flex items-center gap-2 transition-colors"
            >
              Enter Study Workspace <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </>
      ) : status === 'invalid' ? (
        <>
          <div className="w-12 h-12 rounded-full bg-[#FEE2E2] text-[#B91C1C] flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="font-serif text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Invalid or Expired Verification Link
            </h1>
            <p className="text-xs text-[var(--text-secondary)] max-w-xs mx-auto">
              This verification link is invalid or has already been used. Please sign in or request a new link.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/login"
              className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-mono font-medium px-6 py-2.5 rounded-[6px] inline-flex items-center gap-2 transition-colors"
            >
              Go to Sign In <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </>
      ) : (
        <>
          <div className="w-12 h-12 rounded-full bg-[var(--bg-muted)] text-[var(--accent-primary)] flex items-center justify-center mx-auto">
            <Mail className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="font-serif text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Check Your Email
            </h1>
            <p className="text-xs text-[var(--text-secondary)] max-w-xs mx-auto">
              Open the verification link sent to your email address to confirm your Timhirt Academy account.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/dashboard"
              className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-mono font-medium px-6 py-2.5 rounded-[6px] inline-flex items-center gap-2 transition-colors"
            >
              Continue to Dashboard <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
