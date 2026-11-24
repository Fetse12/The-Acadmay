import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Award, ExternalLink, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Earned Credentials | The Academy' };

export default async function CertificatesPage() {
  const user = await getCurrentUser();
  if (!user?.id) redirect('/login');

  let certificates: any[] = [];
  try {
    certificates = await db.certificate.findMany({
      where: { userId: user.id, revokedAt: null },
      include: { course: { select: { title: true, slug: true } } },
      orderBy: { issuedAt: 'desc' },
    });
  } catch {
    // Database fallback
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-10 px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="border-b border-[var(--border-default)] pb-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[var(--bg-muted)] border border-[var(--border-default)] text-xs font-mono text-[var(--text-secondary)] mb-2">
            <Award className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            Verified Honors
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            My Certificates of Completion ({certificates.length})
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Verifiable digital credentials awarded upon complete course mastery.
          </p>
        </div>

        {certificates.length === 0 ? (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-12 text-center">
            <Award className="w-8 h-8 text-[var(--text-secondary)] mx-auto mb-3" />
            <h3 className="font-serif font-semibold text-lg text-[var(--text-primary)] mb-1">
              No Certificates Earned Yet
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mb-4">
              Complete 100% of curriculum lessons and pass companion quizzes to earn verifiable credentials.
            </p>
            <Link
              href="/dashboard"
              className="bg-[var(--accent-primary)] text-white text-xs font-mono px-4 py-2 rounded-[6px] inline-flex items-center gap-1.5"
            >
              Continue Learning <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {certificates.map((cert) => (
              <div
                key={cert.id}
                className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-5 flex flex-col justify-between hover:border-[var(--accent-primary)] transition-colors shadow-sm"
              >
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[#15803D] bg-[#DCFCE7] px-2 py-0.5 rounded-[4px] mb-3">
                    <Award className="w-3.5 h-3.5" /> Verified Completion
                  </div>
                  <h3 className="font-serif font-semibold text-lg text-[var(--text-primary)] mb-1">
                    {cert.course.title}
                  </h3>
                  <p className="text-xs font-mono text-[var(--text-secondary)] mb-4">
                    Conferred on {new Date(cert.issuedAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--border-default)] flex items-center justify-between">
                  <span className="font-mono text-xs text-[var(--text-secondary)]">
                    Code: <span className="font-bold text-[var(--text-primary)]">{cert.code}</span>
                  </span>
                  <Link
                    href={`/verify/${cert.code}`}
                    target="_blank"
                    className="text-xs font-mono text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1 font-medium"
                  >
                    Public Verification Page <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
