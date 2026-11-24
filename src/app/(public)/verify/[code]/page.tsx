import { verifyCertificate } from '@/modules/certification';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Award, CheckCircle2, AlertOctagon, Search } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Certificate Verification Registry | Timhirt Academy',
  description: 'Cryptographically verify academic certificates and professional credentials issued by Timhirt Academy.',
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
            instructor: { name: 'Dr. Dawit Bekele' },
          },
        },
      }
    : await verifyCertificate(code).catch(() => ({ valid: false, certificate: null }));

  async function handleLookup(formData: FormData) {
    'use server';
    const inputCode = formData.get('lookupCode')?.toString().trim();
    if (inputCode) {
      redirect(`/verify/${encodeURIComponent(inputCode)}`);
    }
  }

  const certificate = result.valid ? result.certificate : null;
  const instructorName = certificate?.course?.instructor?.name || 'Faculty Member';

  return (
    <div className="min-h-screen bg-[var(--sand)] py-16 px-6">
      <div className="max-w-xl mx-auto space-y-8">
        {/* Verification Registry Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg)] border border-[var(--sand-2)] text-xs font-semibold text-[var(--brand)]">
            <Award className="w-3.5 h-3.5 text-[var(--brand)]" />
            Public Credential Registry
          </div>
          <h1 className="font-heading text-3xl font-semibold text-[var(--brand)]">
            Certificate Verification
          </h1>
          <p className="text-xs text-[var(--mut)] max-w-sm mx-auto">
            Validates cryptographic credential records stored on the Timhirt Academy platform registry.
          </p>
        </div>

        {/* Verification Certificate Card */}
        {result.valid && certificate ? (
          <div className="bg-[var(--bg)] border-2 border-[var(--sand-2)] rounded-[8px] p-8 lg:p-10 shadow-featured relative overflow-hidden">
            {/* Academic Corner Embellishment */}
            <div className="absolute top-0 right-0 w-24 h-24 pointer-events-none overflow-hidden">
              <div className="absolute transform rotate-45 bg-[var(--ok-50)] text-[var(--ok)] font-mono text-[10px] font-bold py-1 right-[-30px] top-[24px] w-[130px] text-center border-b border-[var(--ok)]/20 shadow-sm">
                AUTHENTIC
              </div>
            </div>

            <div className="text-center space-y-3 pb-6 border-b border-[var(--line)]">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--slate)] font-bold block">
                Official Credential of Completion
              </span>
              <h2 className="font-heading text-3xl font-semibold text-[var(--brand)] leading-tight">
                {certificate.user?.name || 'Graduate Student'}
              </h2>
              <p className="text-xs text-[var(--mut)]">
                has successfully fulfilled all curriculum, assessment benchmarks, and graduation requirements for:
              </p>
              <div className="font-heading font-semibold text-lg text-[var(--ink)] max-w-md mx-auto pt-1">
                {certificate.course?.title || 'Academic Coursework'}
              </div>
            </div>

            {/* Verification Metadata Grid */}
            <div className="py-6 space-y-3 text-xs text-[var(--mut)] border-b border-[var(--line)] font-mono">
              <div className="flex justify-between items-center">
                <span>Verification Code:</span>
                <span className="font-bold text-[var(--brand)] select-all tracking-wider bg-[var(--sand)] px-2 py-0.5 rounded">
                  {certificate.code || code}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Instructor of Record:</span>
                <span className="text-[var(--ink)] font-sans font-medium">{instructorName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Issue Date:</span>
                <span className="text-[var(--ink)] tabular-nums font-sans">
                  {certificate.issuedAt
                    ? new Date(certificate.issuedAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })
                    : 'Verified Record'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Registry Status:</span>
                <span className="text-[var(--ok)] font-bold inline-flex items-center gap-1 font-sans">
                  <CheckCircle2 className="w-4 h-4" /> Valid & Verifiable
                </span>
              </div>
            </div>

            <div className="pt-6 text-center">
              <Link
                href="/courses"
                className="text-xs font-semibold text-[var(--brand)] hover:underline inline-block"
              >
                Browse Academy Curriculum
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-8 text-center space-y-4 shadow-subtle">
            <div className="w-12 h-12 rounded-full bg-[var(--bad-50)] text-[var(--bad)] flex items-center justify-center mx-auto">
              <AlertOctagon className="w-6 h-6" />
            </div>
            <h2 className="font-heading text-2xl font-semibold text-[var(--brand)]">
              Credential Not Found
            </h2>
            <p className="text-xs text-[var(--mut)] max-w-sm mx-auto leading-relaxed">
              No active certificate matches code <code className="font-mono text-[var(--ink)] bg-[var(--sand)] px-1.5 py-0.5 rounded">{code}</code>. It may have been revoked or entered incorrectly.
            </p>
          </div>
        )}

        {/* Manual Lookup Form using Server Action */}
        <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-5 shadow-subtle">
          <form action={handleLookup} className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--mut)]" />
              <input
                type="text"
                name="lookupCode"
                placeholder="Enter 12-character code (e.g. ACAD-2026-ETH9821)"
                required
                className="w-full bg-[var(--bg)] border border-[var(--line)] rounded-[4px] pl-9 pr-3 py-2.5 text-xs font-mono uppercase text-[var(--ink)] placeholder:normal-case placeholder:text-[var(--mut)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
              />
            </div>
            <button
              type="submit"
              className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold px-4 py-2.5 rounded-[4px] transition-colors"
            >
              Verify Code
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
