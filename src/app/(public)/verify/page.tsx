import type { Metadata } from 'next';
import { Award } from 'lucide-react';
import { CertificateLookupForm } from './lookup-form';

export const metadata: Metadata = {
  title: 'Certificate Verification Registry | Timhirt Academy',
  description: 'Cryptographically verify academic certificates and professional credentials issued by Timhirt Academy.',
};

export default function VerifyIndexPage() {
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
          <p className="text-xs text-[var(--mut)] max-w-sm mx-auto">
            Validates cryptographic credential records stored on the Timhirt Academy platform registry. Enter your verification code below to inspect authentic credentials.
          </p>
        </div>

        <CertificateLookupForm defaultCode="ACAD-2026-ETH9821" />

        <div className="text-center text-xs text-[var(--mut)]">
          <p>Sample verifiable code: <code className="font-mono text-[var(--brand)] font-bold">ACAD-2026-ETH9821</code></p>
        </div>
      </div>
    </div>
  );
}
