import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { Award, ShieldCheck, AlertCircle } from 'lucide-react';
import { CertificateLookupForm } from './lookup-form';
import { rateLimit } from '@/lib/rate-limit';
import { db } from '@/lib/db';

export const metadata: Metadata = {
  title: 'Certificate Verification Registry | Timhirt Academy',
  description: 'Cryptographically verify academic certificates and professional credentials issued by Timhirt Academy.',
  robots: {
    index: true,
    follow: true,
  },
};

export default async function VerifyIndexPage() {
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

  // Query a real valid certificate from DB for sample illustration
  const sampleCert = await db.certificate.findFirst({
    where: { revokedAt: null },
    select: { code: true },
  });

  return (
    <div className="min-h-screen bg-[var(--sand)] py-16 px-6">
      <div className="max-w-xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg)] border border-[var(--sand-2)] text-xs font-semibold text-[var(--brand)]">
            <Award className="w-3.5 h-3.5 text-[var(--brand)]" />
            Public Credential Registry
          </div>
          <h1 className="font-heading text-3xl font-semibold text-[var(--brand)]">
            Certificate Verification
          </h1>
          <p className="text-xs text-[var(--mut)] max-w-sm mx-auto leading-relaxed">
            Validate authentic academic certificates issued by Timhirt Academy. Each certificate is protected by a tamper-resistant HMAC-SHA256 digital signature.
          </p>
        </div>

        {!limitResult.success ? (
          <div className="bg-[var(--bad-50)] border border-[var(--bad)]/20 rounded-[8px] p-6 text-center space-y-2">
            <AlertCircle className="w-6 h-6 text-[var(--bad)] mx-auto" />
            <h3 className="text-sm font-semibold text-[var(--bad)]">Rate limit exceeded</h3>
            <p className="text-xs text-[var(--bad)]/80">
              Too many verification requests from your IP. Please wait a minute before trying again.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <CertificateLookupForm defaultCode={sampleCert?.code || ''} />

            <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-5 space-y-3 shadow-subtle text-xs text-[var(--mut)]">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[var(--ok)] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[var(--ink)] block">Cryptographically Verified</span>
                  <span>
                    Certificates issued by Timhirt Academy include a tamper-resistant HMAC-SHA256 signature calculated from the student identity, course curriculum, and exact timestamp of completion.
                  </span>
                </div>
              </div>

              {sampleCert && (
                <div className="pt-2 border-t border-[var(--line)] text-center text-xs">
                  <p>
                    Verifiable sample code:{' '}
                    <a
                      href={`/verify/${sampleCert.code}`}
                      className="font-mono text-[var(--brand)] font-bold hover:underline"
                    >
                      {sampleCert.code}
                    </a>
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
