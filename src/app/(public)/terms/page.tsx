import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service | Timhirt Academy',
  description: 'Terms and conditions governing access to Timhirt Academy courses and services.',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[var(--sand)] py-16 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="font-heading text-3xl font-semibold text-[var(--brand)]">
            Terms of Service
          </h1>
          <p className="text-xs text-[var(--mut)]">
            Last updated: February 2026 • Governing legal agreement for Timhirt Academy learners.
          </p>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-8 sm:p-10 space-y-6 shadow-featured text-xs text-[var(--mut)] leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-heading text-sm font-bold text-[var(--ink)] uppercase tracking-wider">
              1. Acceptance of Terms
            </h2>
            <p>
              By creating an account, browsing courses, or enrolling in educational programs on Timhirt Academy (the &ldquo;Platform&rdquo;), you agree to comply with and be legally bound by these Terms of Service.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-sm font-bold text-[var(--ink)] uppercase tracking-wider">
              2. Educational Content & Licensing
            </h2>
            <p>
              Upon verified enrollment in a course (whether free or paid), Timhirt Academy grants you a personal, non-exclusive, non-transferable license to access the lessons, video streams, code repositories, and assessments solely for your own individual educational development. You may not republish, resell, or distribute course materials without explicit written authorization.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-sm font-bold text-[var(--ink)] uppercase tracking-wider">
              3. Academic Integrity & Assessment
            </h2>
            <p>
              Students agree to uphold academic honesty when undertaking quizzes, code examinations, and practical labs. Attempting to bypass assessment snapshotting, submit plagiarized solutions, or fabricate credential verification records will result in immediate revocation of certificates and possible account suspension.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-sm font-bold text-[var(--ink)] uppercase tracking-wider">
              4. Payment & Tuition
            </h2>
            <p>
              All tuition amounts are stated in Ethiopian Birr (ETB) unless specified otherwise. Access to paid coursework is granted strictly upon verifiable payment confirmation from authorized gateways (such as Melapays or Telebirr). Orders suspected of amount tampering or fraudulent chargebacks are subject to immediate administrative freeze.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
