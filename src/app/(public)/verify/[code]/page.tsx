import { verifyCertificate } from '@/modules/certification';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Award, CheckCircle2, AlertOctagon, Search } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Certificate Verification Registry | The Academy',
};

interface PageProps {
  params: Promise<{ code: string }>;
}

export default async function VerifyCertificatePage({ params }: PageProps) {
  const { code } = await params;
  const isPreview = code === 'preview';
  const result = isPreview
    ? {
        valid: true,
        certificate: {
          code: 'ACAD-2026-X89K',
          issuedAt: new Date(),
          revokedAt: null,
          user: { name: 'Abebe Tessema' },
          course: {
            title: 'Modern Distributed Systems with Node.js & TypeScript',
            instructor: { name: 'Dr. Michael Chen' },
          },
        },
      }
    : await verifyCertificate(code).catch(() => ({ valid: false, certificate: null }));

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-16 px-6">
      <div className="max-w-xl mx-auto space-y-10">
        {/* Verification Registry Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[var(--bg-muted)] border border-[var(--border-default)] text-xs font-mono text-[var(--text-secondary)]">
            <Award className="w-3.5 h-3.5 text-[var(--accent-primary)]" /> Public Credential Registry
          </div>
          <h1 className="font-serif text-3xl font-semibold text-[var(--text-primary)]">
            Certificate Verification
          </h1>
          <p className="text-xs text-[var(--text-secondary)] max-w-sm mx-auto">
            Validates cryptographic credential records stored on the platform registry.
          </p>
        </div>

        {/* Verification Certificate Card */}
        {result.valid && result.certificate ? (
          <div className="bg-[var(--bg-surface)] border-2 border-[var(--border-default)] rounded-[8px] p-8 lg:p-10 shadow-[0_4px_16px_rgba(24,24,27,0.06)] relative overflow-hidden">
            {/* Academic Corner Embellishment */}
            <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none overflow-hidden">
              <div className="absolute transform rotate-45 bg-[#DCFCE7] text-[#15803D] font-mono text-[10px] font-bold py-1 right-[-35px] top-[18px] w-[120px] text-center border-b border-[#B9E9C6]">
                AUTHENTIC
              </div>
            </div>

            <div className="text-center space-y-4 pb-6 border-b border-[var(--border-default)]">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--accent-primary)] font-bold">
                Official Credential of Completion
              </span>
              <h2 className="font-serif text-3xl font-semibold text-[var(--text-primary)] leading-tight">
                {result.certificate.user.name}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                has successfully fulfilled all curriculum, quiz assessment, and graduation requirements for:
              </p>
              <div className="font-serif font-semibold text-lg text-[var(--text-primary)] max-w-md mx-auto">
                {result.certificate.course.title}
              </div>
            </div>

            {/* Verification Metadata Grid */}
            <div className="py-6 space-y-3 font-mono text-xs text-[var(--text-secondary)] border-b border-[var(--border-default)]">
              <div className="flex justify-between">
                <span>Verification Code:</span>
                <span className="font-bold text-[var(--text-primary)] select-all tracking-wider">
                  {result.certificate.code || code}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Instructor of Record:</span>
                <span className="text-[var(--text-primary)]">{result.certificate.course.instructor.name}</span>
              </div>
              <div className="flex justify-between">
                <span>Issue Date:</span>
                <span className="text-[var(--text-primary)] tabular-nums">
                  {new Date(result.certificate.issuedAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Status:</span>
                <span className="text-[#15803D] font-bold inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Valid & Verifiable
                </span>
              </div>
            </div>

            <div className="pt-6 text-center">
              <Link
                href="/courses"
                className="text-xs font-mono text-[var(--accent-primary)] hover:underline inline-block"
              >
                Browse Academy Curriculum →
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#FEE2E2] text-[#B91C1C] flex items-center justify-center mx-auto">
              <AlertOctagon className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl font-semibold text-[var(--text-primary)]">
              Credential Not Found
            </h2>
            <p className="text-xs text-[var(--text-secondary)] max-w-sm mx-auto leading-relaxed">
              No active certificate matches code <code className="font-mono text-[var(--text-primary)] bg-[var(--bg-muted)] px-1.5 py-0.5 rounded">{code}</code>. It may have been revoked or entered incorrectly.
            </p>
          </div>
        )}

        {/* Manual Lookup Form */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              const inputCode = form.get('lookupCode')?.toString().trim();
              if (inputCode) window.location.href = `/verify/${inputCode}`;
            }}
            className="flex items-center gap-3"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
              <input
                type="text"
                name="lookupCode"
                placeholder="Enter 12-character code (e.g. ABCD-EFGH-JKLM)"
                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] pl-9 pr-3 py-2 text-xs font-mono uppercase text-[var(--text-primary)] placeholder:normal-case placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]"
              />
            </div>
            <button
              type="submit"
              className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-mono font-medium px-4 py-2 rounded-[6px] transition-colors"
            >
              Verify Code
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
