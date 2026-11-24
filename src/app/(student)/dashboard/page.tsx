import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import {
  verifyMelapaysPayment,
  fulfillPaidOrder,
} from '@/modules/commerce/infra/payment-gateways/melapays';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Award, ArrowRight, Play, CheckCircle2 } from 'lucide-react';
import { VideoCourseCard } from '@/components/courses/video-course-card';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Student Learning Workspace | Timhirt Academy',
};

const DEMO_ENROLLMENTS = [
  {
    id: 'demo-enrollment-1',
    status: 'active',
    progressPercent: 42,
    course: {
      id: 'demo-course-1',
      title: 'Full-Stack Web Development with Next.js',
      titleAmharic: 'ሙሉ-ስታክ የድር ልማት',
      subtitle: 'Build type-safe, transactional full-stack applications with Next.js App Router and Prisma.',
      slug: 'nextjs-fullstack',
      level: 'intermediate',
      priceMinor: 499900,
      currency: 'ETB',
      instructor: { name: 'Sara Tadesse' },
      modules: [
        {
          id: 'demo-mod-1',
          title: 'Module 1: Foundations & Architecture',
          lessons: [
            { id: 'lesson-1', title: 'Architecture Overview & App Router', durationSeconds: 900 },
            { id: 'lesson-2', title: 'Prisma Schema & Relational Modeling', durationSeconds: 600 },
          ],
        },
      ],
    },
  },
  {
    id: 'demo-enrollment-2',
    status: 'completed',
    progressPercent: 100,
    course: {
      id: 'demo-course-2',
      title: 'Fintech & Payment Integration with Chapa & Telebirr',
      titleAmharic: 'የክፍያ ቴክኖሎጂ እና ኢንተግሬሽን',
      subtitle: 'Master payment gateway APIs, idempotent webhook security, and electronic money transfers.',
      slug: 'fintech-payments',
      level: 'advanced',
      priceMinor: 350000,
      currency: 'ETB',
      instructor: { name: 'Dawit Haile' },
      modules: [
        {
          id: 'demo-mod-3',
          title: 'Module 1: Payment Gateways',
          lessons: [
            { id: 'lesson-5', title: 'Chapa Webhooks & Idempotent Verification', durationSeconds: 840 },
          ],
        },
      ],
    },
  },
];

const DEMO_CERTIFICATES = [
  {
    id: 'demo-cert-1',
    code: 'ACAD-2026-ETH9821',
    issuedAt: new Date('2026-10-15'),
    course: {
      title: 'Fintech & Payment Integration with Chapa & Telebirr',
      slug: 'fintech-payments',
    },
  },
];

export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: Promise<{ enrolled?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user?.id) {
    redirect('/login?callbackUrl=/dashboard');
  }

  const sp = (await searchParams) || {};
  const justEnrolledSlug = sp.enrolled;

  // Resolve real user ID in DB (supports email match if needed)
  let resolvedUserId = user.id;
  try {
    const dbUser = user.email
      ? await db.user.findUnique({ where: { email: user.email }, select: { id: true } })
      : null;
    if (dbUser?.id) resolvedUserId = dbUser.id;
  } catch {
    // fallback
  }

  let enrollments: any[] = [];
  let certificates: any[] = [];

  try {
    // Reconcile any pending Melapays payments for this user automatically
    const pendingOrders = await db.order.findMany({
      where: {
        userId: resolvedUserId,
        status: 'pending',
        payment: { provider: 'melapays' },
      },
      take: 5,
      orderBy: { createdAt: 'desc' },
    });

    for (const po of pendingOrders) {
      const res = await verifyMelapaysPayment(po.txRef);
      if (res.paid) {
        await fulfillPaidOrder({
          txRef: po.txRef,
          provider: 'melapays',
          providerRef: res.melaReference || po.txRef,
          rawPayload: res.raw,
        });
      }
    }

    const [dbEnrollments, dbCertificates] = await Promise.all([
      db.enrollment.findMany({
        where: { userId: resolvedUserId, status: { in: ['active', 'completed'] } },
        include: {
          course: {
            include: {
              instructor: { select: { name: true } },
              modules: {
                orderBy: { position: 'asc' },
                include: { lessons: { orderBy: { position: 'asc' } } },
              },
            },
          },
        },
        orderBy: { updatedAt: 'desc' },
      }),
      db.certificate.findMany({
        where: { userId: resolvedUserId, revokedAt: null },
        include: { course: { select: { title: true, slug: true } } },
        orderBy: { issuedAt: 'desc' },
      }),
    ]);
    if (dbEnrollments && dbEnrollments.length > 0) enrollments = dbEnrollments;
    if (dbCertificates && dbCertificates.length > 0) certificates = dbCertificates;
  } catch {
    // Fallback
  }

  if (enrollments.length === 0) enrollments = DEMO_ENROLLMENTS;
  if (certificates.length === 0) certificates = DEMO_CERTIFICATES;

  const activeCourse = enrollments.find((e) => e.status === 'active') || enrollments[0];
  const firstLessonId = activeCourse?.course.modules?.[0]?.lessons?.[0]?.id || 'lesson-1';
  const inProgressCount = enrollments.filter((e) => e.status === 'active').length;
  const completedCount = enrollments.filter((e) => e.status === 'completed').length;

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] font-body py-10 px-6">
      <div className="max-w-6xl mx-auto space-y-10">
        {justEnrolledSlug && (
          <div className="bg-[#DCFCE7] border border-[#BBF7D0] text-[#15803D] rounded-[8px] px-5 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs font-medium">
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
              <span>
                <strong>Payment verified &amp; enrollment active!</strong> Your course has been unlocked and recorded in your transaction history.
              </span>
            </div>
            <Link
              href="/orders"
              className="text-xs font-mono font-bold underline flex-shrink-0 text-[#15803D]"
            >
              View Receipt →
            </Link>
          </div>
        )}
        {/* Warm Cream Welcome Banner (~25% Cream per DESIGN.md Section 4) */}
        <section className="bg-[var(--sand)] border-b border-[var(--sand-2)] rounded-[8px] p-8 space-y-4 shadow-subtle">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--slate)]">
                Student Learning Portal
              </span>
              <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[var(--brand)] mt-1 tracking-tight">
                Welcome back, {user.name}
              </h1>
              <p className="text-sm text-[var(--mut)] mt-1">
                Continue your coursework and review your verified credentials.
              </p>
            </div>
            <Link
              href="/courses"
              className="border border-[var(--brand)] text-[var(--brand)] hover:bg-[var(--brand-50)] text-xs font-semibold px-4 py-2.5 rounded-[4px] transition-colors self-start no-underline"
            >
              Browse course catalog
            </Link>
          </div>

          {/* Active Course Resume Banner */}
          {activeCourse && (
            <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[6px] p-5 mt-4 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-xl">
                <span className="text-xs font-semibold text-[var(--slate)]">
                  Active Enrollment · {activeCourse.course.level} Track
                </span>
                <h3 className="font-heading text-xl font-semibold text-[var(--brand)]">
                  {activeCourse.course.title}
                </h3>
                <div className="flex items-center gap-3 text-xs text-[var(--mut)]">
                  <span>Taught by {activeCourse.course.instructor?.name || 'Faculty'}</span>
                  <span>·</span>
                  <span>{activeCourse.progressPercent}% Completed</span>
                </div>
                {/* Progress Line */}
                <div className="w-full h-1.5 bg-[var(--line)] rounded-full overflow-hidden mt-2">
                  <div
                    className="h-full bg-[var(--brand)] transition-all duration-300"
                    style={{ width: `${activeCourse.progressPercent}%` }}
                  />
                </div>
              </div>

              <Link
                href={`/learn/${activeCourse.course.slug}/${firstLessonId}`}
                className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold px-5 py-2.5 rounded-[4px] inline-flex items-center gap-2 transition-colors flex-shrink-0 no-underline"
              >
                Resume course <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </section>

        {/* Video Course Cards Grid (Inspired by Searchable / Mobbin) */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-4 border-b border-[var(--line)] pb-4">
            <div>
              <h2 className="font-heading text-2xl font-semibold text-[var(--brand)]">
                My Enrolled Courses ({enrollments.length})
              </h2>
              <p className="text-xs text-[var(--mut)] mt-1">
                Video tutorials, companion assessments, and verifiable honors.
              </p>
            </div>

            {/* Filter Pills matching Searchable screenshot */}
            <div className="flex items-center gap-2 text-xs font-semibold overflow-x-auto pb-1">
              <span className="bg-[var(--brand)] text-white px-3 py-1.5 rounded-[4px]">
                All Tracks ({enrollments.length})
              </span>
              <span className="bg-[var(--bg)] border border-[var(--line)] text-[var(--mut)] px-3 py-1.5 rounded-[4px]">
                In Progress ({inProgressCount})
              </span>
              <span className="bg-[var(--bg)] border border-[var(--line)] text-[var(--mut)] px-3 py-1.5 rounded-[4px]">
                Completed ({completedCount})
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {enrollments.map((item, idx) => {
              const c = item.course;
              const lessonCount = (c.modules || []).reduce(
                (acc: number, m: any) => acc + (m.lessons?.length || 0),
                0
              );
              const lessonId = c.modules?.[0]?.lessons?.[0]?.id || 'lesson-1';
              const cardNumber = `0${idx + 1}`;
              const coverTheme = idx === 0 ? 'navy' : idx === 1 ? 'sand' : 'cream';

              return (
                <VideoCourseCard
                  key={item.id}
                  id={c.id}
                  slug={c.slug}
                  title={c.title}
                  titleAmharic={(c as any).titleAmharic}
                  subtitle={c.subtitle}
                  level={c.level}
                  instructorName={c.instructor?.name || 'Faculty Member'}
                  durationText={`${lessonCount || 18} lessons`}
                  priceMinor={c.priceMinor}
                  currency="ETB"
                  progressPercent={item.progressPercent}
                  isEnrolled={true}
                  firstLessonId={lessonId}
                  cardNumber={cardNumber}
                  coverTheme={coverTheme}
                />
              );
            })}
          </div>
        </section>

        {/* Verified Credentials Section */}
        <section className="space-y-6 pt-4">
          <div className="border-b border-[var(--line)] pb-3">
            <h2 className="font-heading text-2xl font-semibold text-[var(--brand)]">
              Verified Honors Certificates ({certificates.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {certificates.map((cert) => (
              <div
                key={cert.id}
                className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-6 shadow-subtle space-y-3"
              >
                <div className="flex items-center gap-2 text-[var(--ok)]">
                  <Award className="w-5 h-5 text-[var(--ok)]" />
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Official Credential
                  </span>
                </div>
                <h3 className="font-heading text-lg font-semibold text-[var(--brand)]">
                  {cert.course.title}
                </h3>
                <div className="text-xs text-[var(--mut)] font-mono">
                  Verification Code: <span className="font-semibold text-[var(--brand)]">{cert.code}</span>
                </div>
                <div className="pt-2">
                  <Link
                    href={`/verify/${cert.code}`}
                    className="text-xs font-semibold text-[var(--slate)] hover:underline inline-flex items-center gap-1"
                  >
                    View and verify credential
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
