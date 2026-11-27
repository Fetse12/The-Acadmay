import type { Metadata } from 'next';
import { RefreshCcw, ShieldCheck, Clock, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Refund Policy | Timhirt Academy',
  description: 'Learn about course refund eligibility, dispute resolution, and timelines.',
};

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen bg-[var(--sand)] py-16 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg)] border border-[var(--sand-2)] text-xs font-semibold text-[var(--brand)]">
            <RefreshCcw className="w-3.5 h-3.5" />
            Transparent Guarantee
          </div>
          <h1 className="font-heading text-3xl font-semibold text-[var(--brand)]">
            Refund & Cancellation Policy
          </h1>
          <p className="text-xs text-[var(--mut)] max-w-md mx-auto">
            Clear, student-first refund guidelines for all paid educational programs.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-5 shadow-subtle space-y-2">
            <Clock className="w-5 h-5 text-[var(--brand)]" />
            <h3 className="font-heading font-semibold text-sm text-[var(--ink)]">14-Day Window</h3>
            <p className="text-xs text-[var(--mut)]">
              Full refund available within 14 days of purchase for courses with under 20% completion.
            </p>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-5 shadow-subtle space-y-2">
            <CheckCircle2 className="w-5 h-5 text-[var(--ok)]" />
            <h3 className="font-heading font-semibold text-sm text-[var(--ink)]">Instant Reversal</h3>
            <p className="text-xs text-[var(--mut)]">
              Payments made via Melapays or Telebirr are credited directly back to your original source.
            </p>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-5 shadow-subtle space-y-2">
            <ShieldCheck className="w-5 h-5 text-[var(--slate)]" />
            <h3 className="font-heading font-semibold text-sm text-[var(--ink)]">Fair Evaluation</h3>
            <p className="text-xs text-[var(--mut)]">
              Technical issues or curriculum discrepancies are reviewed quickly by our academic support team.
            </p>
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-8 sm:p-10 space-y-6 shadow-featured text-xs text-[var(--mut)] leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-heading text-sm font-bold text-[var(--ink)] uppercase tracking-wider">
              1. Eligibility Criteria
            </h2>
            <p>
              To qualify for a tuition refund:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Your request must be submitted within 14 calendar days of your payment date.</li>
              <li>You must have completed less than 20% of the course modules.</li>
              <li>No certificate of completion has been generated or issued for the enrollment.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-sm font-bold text-[var(--ink)] uppercase tracking-wider">
              2. Revocation & Access Adjustment
            </h2>
            <p>
              When a refund is approved by an administrator, the corresponding enrollment status is set to <code className="font-mono text-[var(--ink)] bg-[var(--sand)] px-1 rounded">revoked</code>. Content access is removed immediately, while your learning history is preserved in case you choose to re-enroll in the future.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-sm font-bold text-[var(--ink)] uppercase tracking-wider">
              3. How to Request a Refund
            </h2>
            <p>
              To initiate a refund, please send an email to <strong className="text-[var(--ink)]">support@academy.com</strong> with your registered email, course title, and transaction reference code (<code className="font-mono text-[var(--ink)]">txRef</code>). Refunds are processed within 3 to 5 business days.
            </p>
          </section>

          <div className="pt-4 border-t border-[var(--line)] text-center">
            <Link
              href="/contact"
              className="text-xs font-semibold text-[var(--brand)] hover:underline inline-flex items-center gap-1"
            >
              Contact Support for Refund Assistance →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
