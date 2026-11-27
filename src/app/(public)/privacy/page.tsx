import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | Timhirt Academy',
  description: 'How Timhirt Academy collects, processes, and protects your personal data.',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[var(--sand)] py-16 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="font-heading text-3xl font-semibold text-[var(--brand)]">
            Privacy Policy
          </h1>
          <p className="text-xs text-[var(--mut)]">
            Effective: February 2026 • Timhirt Academy Data Protection Commitment
          </p>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-8 sm:p-10 space-y-6 shadow-featured text-xs text-[var(--mut)] leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-heading text-sm font-bold text-[var(--ink)] uppercase tracking-wider">
              1. Information We Collect
            </h2>
            <p>
              We collect information necessary to deliver educational services: your name, email address, password hash, course enrollment records, lesson progress (playback position and completion status), and assessment scores. We do not store sensitive credit card or mobile money PINs on our servers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-sm font-bold text-[var(--ink)] uppercase tracking-wider">
              2. Public Credential Verification & Privacy
            </h2>
            <p>
              When an employer or academic institution inspects a completion certificate at <code className="font-mono text-[var(--ink)] bg-[var(--sand)] px-1 rounded">/verify/[code]</code>, our registry reveals only non-sensitive verification metadata: the graduate&apos;s name, the course title, instructor of record, date of graduation, and certificate validity status. We never expose your email, user ID, internal progress history, or assessment answers. Verification pages carry robots noindex directives to prevent search engine indexing.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-sm font-bold text-[var(--ink)] uppercase tracking-wider">
              3. Data Security & Cryptography
            </h2>
            <p>
              We employ industry-standard encryption in transit (TLS 1.3) and at rest. Passwords are salted and hashed with Argon2. Digital certificates are tamper-proofed with server-secret HMAC-SHA256 signatures to ensure authenticity.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
