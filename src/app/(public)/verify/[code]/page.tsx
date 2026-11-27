import { verifyCertificate } from '@/modules/certification';
import type { Metadata } from 'next';
import Link from 'next/link';
import { headers } from 'next/headers';
import { Award, AlertOctagon, ShieldAlert, AlertCircle, ArrowLeft } from 'lucide-react';
import { CertificateLookupForm } from '../lookup-form';
import { CertificateCard } from '@/components/certificate/certificate-card';
import { rateLimit } from '@/lib/rate-limit';

export const metadata: Metadata = {
  title: 'Certificate Verification Registry | Timhirt Academy',
  description: 'Cryptographically verify academic certificates and professional credentials issued by Timhirt Academy.',
  robots: {
    index: false,
    follow: false,
  },
};

interface PageProps {
  params: Promise<{ code: string }>;
}

export default async function VerifyCertificatePage({ params }: PageProps) {
  const { code } = await params;
  const headerList = await headers();
  const ip =
    headerList.get('x-forwarded-for')?.split(',')[0].trim() ||
    headerList.get('x-real-ip') ||
    '127.0.0.1';

  const limitResult = rateLimit({
    key: `verify-ip:${ip}`,
    limit: 20,
    windowMs: 60 * 1000,
  });

  if (!limitResult.success) {
    return (
      <div className="min-h-screen bg-[var(--sand)] py-16 px-6">
        <div className="max-w-xl mx-auto space-y-8">
          <div className="bg-[var(--bad-50)] border border-[var(--bad)]/20 rounded-[8px] p-8 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-[var(--bad)] mx-auto" />
            <h2 className="font-heading text-xl font-semibold text-[var(--bad)]">
              Rate Limit Exceeded
            </h2>
            <p className="text-xs text-[var(--bad)]/80 max-w-sm mx-auto">
              Too many verification requests from your network. Please wait 60 seconds before checking another credential.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const result = await verifyCertificate(code);
  const certificate = result.certificate;

  return (
    <div className="min-h-screen bg-[var(--sand)] py-12 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Verification Registry Header */}
        <div className="text-center space-y-2 print:hidden">
          <Link
            href="/verify"
            className="inline-flex items-center gap-1.5 text-xs text-[var(--mut)] hover:text-[var(--brand)] transition-colors mb-2 no-underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Verification Registry
          </Link>
          <div className="flex items-center justify-center gap-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg)] border border-[var(--sand-2)] text-xs font-semibold text-[var(--brand)]">
              <Award className="w-3.5 h-3.5 text-[var(--brand)]" />
              Public Credential Registry
            </div>
          </div>
          <h1 className="font-heading text-3xl font-semibold text-[var(--brand)]">
            Credential Inspection Result
          </h1>
          <p className="text-xs text-[var(--mut)] max-w-md mx-auto">
            Validating cryptographic credential record <code className="font-mono font-bold text-[var(--ink)] bg-[var(--bg)] px-1.5 py-0.5 rounded border border-[var(--line)]">{code}</code>.
          </p>
        </div>

        {/* State 1: VALID & AUTHENTIC */}
        {result.status === 'valid' && certificate && (
          <CertificateCard certificate={certificate} />
        )}

        {/* State 2: REVOKED */}
        {result.status === 'revoked' && certificate && (
          <div className="bg-[var(--bg)] border-2 border-[var(--bad)]/40 rounded-[8px] p-8 text-center space-y-5 shadow-featured relative overflow-hidden">
            <div className="w-14 h-14 rounded-full bg-[var(--bad-50)] text-[var(--bad)] flex items-center justify-center mx-auto">
              <AlertOctagon className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--bad)] font-bold block">
                Official Credential Status Notice
              </span>
              <h2 className="font-heading text-2xl font-bold text-[var(--bad)]">
                Credential Has Been Revoked
              </h2>
              <p className="text-xs text-[var(--mut)] max-w-md mx-auto pt-1 leading-relaxed">
                This academic credential was originally issued to{' '}
                <strong className="text-[var(--ink)]">{certificate.user.name}</strong> for{' '}
                <strong className="text-[var(--ink)]">{certificate.course.title}</strong>, but has since been officially revoked and is no longer valid.
              </p>
            </div>

            <div className="py-4 space-y-2 text-xs text-[var(--mut)] border-y border-[var(--line)] max-w-md mx-auto font-mono text-left">
              <div className="flex justify-between items-center">
                <span>Credential Code:</span>
                <span className="font-bold text-[var(--ink)]">{certificate.code}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Issue Date:</span>
                <span className="text-[var(--ink)]">
                  {new Date(certificate.issuedAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>
              {certificate.revokedAt && (
                <div className="flex justify-between items-center text-[var(--bad)]">
                  <span>Revocation Date:</span>
                  <span className="font-bold">
                    {new Date(certificate.revokedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span>Status:</span>
                <span className="font-bold text-[var(--bad)]">REVOKED / INVALID</span>
              </div>
            </div>
          </div>
        )}

        {/* State 3: CRYPTOGRAPHIC SIGNATURE TAMPER / INVALID */}
        {result.status === 'invalid_signature' && (
          <div className="bg-[var(--bg)] border-2 border-[var(--bad)] rounded-[8px] p-8 text-center space-y-4 shadow-featured">
            <div className="w-14 h-14 rounded-full bg-[var(--bad-50)] text-[var(--bad)] flex items-center justify-center mx-auto">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h2 className="font-heading text-2xl font-semibold text-[var(--bad)]">
              Cryptographic Integrity Verification Failed
            </h2>
            <p className="text-xs text-[var(--mut)] max-w-md mx-auto leading-relaxed">
              The digital signature for credential <code className="font-mono text-[var(--ink)] bg-[var(--sand)] px-1.5 py-0.5 rounded font-bold">{code}</code> does not match our secure registry records. This certificate may have been forged, altered, or tampered with.
            </p>
          </div>
        )}

        {/* State 4: NOT FOUND */}
        {result.status === 'not_found' && (
          <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-8 text-center space-y-4 shadow-subtle">
            <div className="w-12 h-12 rounded-full bg-[var(--bad-50)] text-[var(--bad)] flex items-center justify-center mx-auto">
              <AlertOctagon className="w-6 h-6" />
            </div>
            <h2 className="font-heading text-2xl font-semibold text-[var(--brand)]">
              Credential Record Not Found
            </h2>
            <p className="text-xs text-[var(--mut)] max-w-sm mx-auto leading-relaxed">
              No certificate matching code <code className="font-mono text-[var(--ink)] bg-[var(--sand)] px-1.5 py-0.5 rounded font-bold">{code}</code> was found in the official registry. Please check the spelling or verify with the student.
            </p>
          </div>
        )}

        {/* Lookup Another Code */}
        <div className="pt-4 border-t border-[var(--line)] print:hidden space-y-3">
          <p className="text-xs font-semibold text-[var(--brand)] text-center">
            Inspect another verification code:
          </p>
          <CertificateLookupForm defaultCode="" />
        </div>
      </div>
    </div>
  );
}
