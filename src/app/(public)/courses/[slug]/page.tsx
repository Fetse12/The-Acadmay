import { getCourseBySlug } from '@/modules/catalog';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { checkEnrollment } from '@/modules/enrollment';
import { formatMoney } from '@/lib/utils';
import { CheckCircle2, Video, FileText, HelpCircle, Lock, ShieldCheck, ArrowRight, Award, Clock } from 'lucide-react';
import { ApproveButton } from '@/app/(admin)/admin/courses/_components/approve-button';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ enroll?: string; locked?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const currentUser = await getCurrentUser();
  const isInstructorOrAdmin = currentUser?.role === 'instructor' || currentUser?.role === 'admin';
  const course = await getCourseBySlug(slug, { allowDraft: isInstructorOrAdmin });
  if (!course) return { title: 'Course Not Found | Timhirt Academy' };

  const description = course.subtitle ?? course.description.slice(0, 160);
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://the-acadmay.vercel.app';
  const url = `${siteUrl}/courses/${slug}`;

  return {
    title: course.title,
    description,
    alternates: {
      canonical: `/courses/${slug}`,
    },
    openGraph: {
      title: `${course.title} | Timhirt Academy`,
      description,
      url,
      siteName: 'Timhirt Academy',
      locale: course.language === 'am' ? 'am_ET' : 'en_ET',
      type: 'article',
      images: course.thumbnailUrl ? [{ url: course.thumbnailUrl, width: 1200, height: 630, alt: course.title }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${course.title} | Timhirt Academy`,
      description,
      images: course.thumbnailUrl ? [course.thumbnailUrl] : [],
    },
  };
}

export default async function CourseDetailPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const sp = (await searchParams) || {};
  const currentUser = await getCurrentUser();
  const isInstructorOrAdmin = currentUser?.role === 'instructor' || currentUser?.role === 'admin';

  const course = await getCourseBySlug(slug, { allowDraft: isInstructorOrAdmin });
  if (!course) notFound();

  let isEnrolled = false;
  let pendingOrder: { id: string; txRef: string } | null = null;
  if (currentUser?.id) {
    try {
      const [enrollmentResult, dbPendingOrder] = await Promise.all([
        checkEnrollment(currentUser.id, course.id),
        db.order.findFirst({
          where: { userId: currentUser.id, courseId: course.id, status: 'pending' },
          select: { id: true, txRef: true },
          orderBy: { createdAt: 'desc' },
        }),
      ]);
      isEnrolled = Boolean(enrollmentResult?.enrolled);
      pendingOrder = dbPendingOrder;
    } catch {
      isEnrolled = false;
    }
  }

  const totalLessons = course.metrics?.lessonCount ?? (course.modules || []).reduce((acc: number, m: any) => acc + (m.lessons?.length || 0), 0);
  const totalDurationSeconds = course.metrics?.totalDurationSeconds ?? (course.modules || []).reduce(
    (acc: number, m: any) =>
      acc + (m.lessons || []).reduce((lAcc: number, l: any) => lAcc + (l.durationSeconds || 0), 0),
    0
  );
  const totalQuizzes = course.metrics?.quizCount ?? 0;
  const totalAttachments = course.metrics?.attachmentCount ?? 0;
  const totalHours = Math.floor(totalDurationSeconds / 3600);
  const totalMins = Math.round((totalDurationSeconds % 3600) / 60);

  const isFree = course.priceMinor === 0;

  // Schema.org Course Structured Data (FR-CAT-06)
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://the-acadmay.vercel.app';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.subtitle || course.description,
    inLanguage: course.language || 'en',
    provider: {
      '@type': 'EducationalOrganization',
      name: 'Timhirt Academy',
      url: siteUrl,
    },
    instructor: {
      '@type': 'Person',
      name: course.instructor.name,
      image: course.instructor.avatarUrl || undefined,
    },
    educationalCredentialAwarded: 'Verifiable Certificate of Completion',
    timeRequired: `PT${totalHours}H${totalMins}M`,
    coursePrerequisites: course.prerequisites || [],
    about: (course.outcomes || []).map((outcome: string) => ({
      '@type': 'Thing',
      name: outcome,
    })),
    offers: {
      '@type': 'Offer',
      price: isFree ? '0' : (course.priceMinor / 100).toFixed(2),
      priceCurrency: course.currency,
      availability: 'https://schema.org/InStock',
    },
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-10 px-6 pb-28 md:pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-6xl mx-auto">
        {/* Draft/In-Review Preview Banner */}
        {course.status !== 'published' && (
          <div className="mb-6 p-4 rounded-[6px] bg-amber-50 border border-amber-300 text-amber-900 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold uppercase tracking-wider bg-amber-200 text-amber-900 px-2 py-0.5 rounded text-[10px]">
                {course.status.replace('_', ' ')} Mode
              </span>
              <span>
                {currentUser?.role === 'admin'
                  ? 'You are previewing this course as an administrator. It is not yet published.'
                  : 'This course is currently not published to the public catalog. You are previewing it as an instructor.'}
              </span>
            </div>
            {currentUser?.role === 'admin' ? (
              <div className="flex items-center gap-4">
                <ApproveButton courseId={course.id} courseTitle={course.title} />
                <Link
                  href="/admin/courses"
                  className="font-mono font-semibold text-amber-900 underline hover:text-amber-950 whitespace-nowrap"
                >
                  ← Return to Admin Moderation
                </Link>
              </div>
            ) : (
              <Link
                href={`/instructor/courses/${course.id}/edit`}
                className="font-mono font-semibold text-amber-900 underline hover:text-amber-950 whitespace-nowrap"
              >
                ← Return to Course Studio
              </Link>
            )}
          </div>
        )}

        {/* Enrollment / Access Feedback Banner */}
        {!isEnrolled && (sp.enroll === 'required' || pendingOrder) && (
          <div className="mb-6 p-4 rounded-[6px] bg-blue-50 border border-blue-200 text-blue-900 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-700 shrink-0" />
              <span>
                {pendingOrder
                  ? `Your payment (${pendingOrder.txRef}) is awaiting verification. Once approved by an administrator, full course access unlocks automatically.`
                  : 'Please enroll in this course (or complete payment verification) to access full lessons.'}
              </span>
            </div>
            {pendingOrder && (
              <Link
                href="/orders"
                className="font-mono font-semibold text-blue-900 underline hover:text-blue-950 whitespace-nowrap"
              >
                Check Order Status →
              </Link>
            )}
          </div>
        )}

        {/* Navigation Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)] mb-6">
          <Link href="/courses" className="hover:text-[var(--text-primary)]">
            Curriculum
          </Link>
          <span>/</span>
          <span className="truncate max-w-sm text-[var(--text-primary)]">{course.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Main Course Dossier (Left 8 Cols) */}
          <div className="lg:col-span-8 space-y-8">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[4px] bg-[var(--bg-muted)] border border-[var(--border-default)] text-xs font-mono text-[var(--text-secondary)] mb-3">
                <span className="capitalize">{course.level} Level</span>
                <span>·</span>
                <span>{course.language.toUpperCase()}</span>
                {course.categories[0] && (
                  <>
                    <span>·</span>
                    <span className="text-[var(--accent-primary)] font-medium">
                      {course.categories[0].category.name}
                    </span>
                  </>
                )}
              </div>

              <h1 className="font-heading text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--brand)] leading-[1.15] mb-2">
                {course.title}
              </h1>

              {(course as any).titleAmharic && (
                <div className="text-base sm:text-lg text-[var(--slate)] font-medium mb-4">
                  {(course as any).titleAmharic}
                </div>
              )}

              {course.subtitle && (
                <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed mb-6 max-w-measure">
                  {course.subtitle}
                </p>
              )}

              {/* Instructor Bylines & Metadata */}
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[var(--text-secondary)] pt-4 border-t border-[var(--border-default)]">
                <div>
                  Taught by{' '}
                  <span className="font-sans font-medium text-[var(--text-primary)]">
                    {course.instructor.name}
                  </span>
                </div>
                <span>·</span>
                <div className="tabular-nums">
                  {totalLessons} lessons ({totalHours > 0 ? `${totalHours}h ` : ''}{totalMins}m total)
                </div>
                {course.ratingCount > 0 && (
                  <>
                    <span>·</span>
                    <div className="font-sans font-medium text-[var(--text-primary)]">
                      ★ {Number(course.ratingAvg).toFixed(1)} ({course.ratingCount} reviews)
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Course Narrative Description */}
            <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-6 lg:p-8 space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[var(--text-primary)]">
                About this course
              </h2>
              <div className="reading-measure text-[1.0625rem] leading-[1.7] text-[var(--text-primary)] space-y-4 font-sans">
                <p>{course.description}</p>
              </div>
            </div>

            {/* Course Learning Outcomes (Section 4) */}
            {course.outcomes && course.outcomes.length > 0 && (
              <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-6 lg:p-8 space-y-4">
                <h2 className="font-heading text-xl font-semibold text-[var(--brand)] flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[var(--ok)]" />
                  What You Will Learn
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {course.outcomes.map((outcome: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs text-[var(--ink)]">
                      <CheckCircle2 className="w-4 h-4 text-[var(--ok)] shrink-0 mt-0.5" />
                      <span>{outcome}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Prerequisites */}
            <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-6 lg:p-8 space-y-3">
              <h2 className="font-heading text-xl font-semibold text-[var(--brand)] flex items-center gap-2">
                <Award className="w-5 h-5 text-[var(--slate)]" />
                Prerequisites & Requirements
              </h2>
              {course.prerequisites && course.prerequisites.length > 0 ? (
                <ul className="list-disc pl-5 space-y-1.5 text-xs text-[var(--mut)]">
                  {course.prerequisites.map((req: string, idx: number) => (
                    <li key={idx}>{req}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[var(--mut)]">
                  No prior experience required. All foundational concepts are introduced from first principles.
                </p>
              )}
            </div>

            {/* Syllabus Accordion / Outline */}
            <div className="space-y-4">
              <div className="flex items-baseline justify-between">
                <h2 className="font-serif text-2xl font-semibold text-[var(--text-primary)]">
                  Curriculum Syllabus
                </h2>
                <span className="text-xs font-mono text-[var(--text-secondary)]">
                  {course.modules.length} modules · {totalLessons} units
                </span>
              </div>

              <div className="divide-y divide-[var(--border-default)] border border-[var(--border-default)] rounded-[8px] bg-[var(--bg-surface)] overflow-hidden">
                {(course.modules || []).map((mod: any, i: number) => (
                  <details key={mod.id} className="group p-5" open={i === 0}>
                    <summary className="flex items-center justify-between cursor-pointer list-none">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono uppercase bg-[var(--bg-muted)] text-[var(--text-secondary)] px-2 py-0.5 rounded-[4px]">
                          Module {i + 1}
                        </span>
                        <h3 className="font-serif font-semibold text-base text-[var(--text-primary)]">
                          {mod.title}
                        </h3>
                      </div>
                      <span className="text-xs font-mono text-[var(--text-secondary)]">
                        {mod.lessons.length} lessons
                      </span>
                    </summary>

                    <div className="mt-4 pt-3 border-t border-[var(--border-default)] space-y-2">
                      {(mod.lessons || []).map((lesson: any) => (
                        <div
                          key={lesson.id}
                          className="flex items-center justify-between text-xs py-2 px-3 rounded-[4px] hover:bg-[var(--bg-canvas)] transition-colors"
                        >
                          <div className="flex items-center gap-2.5">
                            {lesson.type === 'video' ? (
                              <Video className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                            ) : lesson.type === 'quiz' ? (
                              <HelpCircle className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                            ) : (
                              <FileText className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                            )}
                            <span className="text-[var(--text-primary)] font-medium">
                              {lesson.title}
                            </span>
                            {!isFree && lesson.isPreview && (
                              <span className="text-[10px] text-[#15803D] bg-[#DCFCE7] px-1.5 py-0.2 rounded font-sans font-medium">
                                Free Preview
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-3 font-mono text-[var(--text-secondary)]">
                            {lesson.durationSeconds && (
                              <span>{Math.round(lesson.durationSeconds / 60)} min</span>
                            )}
                            {!isFree && !lesson.isPreview && !isEnrolled && (
                              <Lock className="w-3 h-3 text-[var(--text-secondary)] opacity-40" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </details>
                ))}
              </div>
            </div>

            {/* Instructor Profile Card */}
            <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-6 flex flex-col sm:flex-row items-start gap-4">
              <div className="w-14 h-14 rounded-full bg-[var(--brand-50)] border border-[var(--sand-2)] flex items-center justify-center font-heading text-xl font-bold text-[var(--brand)] flex-shrink-0">
                {course.instructor.name.charAt(0)}
              </div>
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase text-[var(--slate)] font-semibold">
                    {course.instructor.instructorProfile?.headline || 'Faculty Member'}
                  </span>
                  <Link
                    href={`/instructors/${course.instructor.id}`}
                    className="text-xs font-semibold text-[var(--brand)] hover:underline inline-flex items-center gap-1"
                  >
                    Public Faculty Profile →
                  </Link>
                </div>
                <h4 className="font-heading font-semibold text-lg text-[var(--ink)]">
                  {course.instructor.name}
                </h4>
                <p className="text-xs text-[var(--mut)] leading-relaxed">
                  {course.instructor.bio || 'Instructor at Timhirt Academy.'}
                </p>
              </div>
            </div>
          </div>

          {/* Desktop Sticky Purchase / Enrollment Card (Right 4 Cols) */}
          <div className="lg:col-span-4 sticky top-6">
            <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-6 shadow-[0_4px_12px_rgba(24,24,27,0.04)] space-y-6">
              {course.thumbnailUrl && (
                <div className="aspect-video w-full rounded-[6px] overflow-hidden border border-[var(--border-default)] bg-[var(--bg-muted)] relative">
                  <Image
                    src={course.thumbnailUrl}
                    alt={course.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 350px"
                    priority
                    className="object-cover"
                  />
                </div>
              )}

              <div>
                <div className="flex items-baseline justify-between mb-1">
                  <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
                    Tuition / Fee
                  </span>
                  <span className="text-2xl font-mono font-bold text-[var(--text-primary)]">
                    {isFree ? (
                      <span className="text-[#15803D] bg-[#DCFCE7] px-2.5 py-0.5 rounded-[4px] text-sm font-sans font-medium">
                        Free Access
                      </span>
                    ) : (
                      formatMoney(course.priceMinor, course.currency)
                    )}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] font-mono">
                  {isFree ? 'Instant digital enrollment' : 'One-time payment · Lifetime access'}
                </p>
              </div>

              {/* Primary Enrollment Action */}
              <div>
                {isEnrolled ? (
                  <Link
                    href={
                      course.modules[0]?.lessons[0]?.id
                        ? `/learn/${course.slug}/${course.modules[0].lessons[0].id}`
                        : `/learn/${course.slug}`
                    }
                    className="w-full bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium py-3 rounded-[6px] flex items-center justify-center gap-2 transition-colors duration-150 no-underline"
                  >
                    Continue Study Workspace
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : isFree ? (
                  <form
                    action={`/api/courses/${course.slug}/enroll`}
                    method="POST"
                    className="w-full"
                  >
                    <button
                      type="submit"
                      className="w-full bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium py-3 rounded-[6px] flex items-center justify-center gap-2 transition-colors duration-150 shadow-sm"
                    >
                      Enroll in Course (Free)
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                ) : pendingOrder ? (
                  <div className="space-y-2">
                    <Link
                      href={`/checkout/${course.slug}?tx_ref=${encodeURIComponent(pendingOrder.txRef)}`}
                      className="w-full bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-medium py-3 rounded-[6px] flex items-center justify-center gap-2 transition-colors duration-150 shadow-sm no-underline"
                    >
                      Verify / Complete Pending Payment
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/orders"
                      className="block text-center text-xs text-[var(--text-secondary)] hover:underline"
                    >
                      View payment receipt &amp; approval status
                    </Link>
                  </div>
                ) : (
                  <Link
                    href={`/checkout/${course.slug}`}
                    className="w-full bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium py-3 rounded-[6px] flex items-center justify-center gap-2 transition-colors duration-150 shadow-sm no-underline"
                  >
                    Proceed to Checkout
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>

              {/* Feature Checklist — Rendered Dynamically From Course Contents */}
              <div className="pt-4 border-t border-[var(--border-default)] space-y-2 text-xs font-mono text-[var(--text-secondary)]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                  <span>Full access to all {totalLessons} {totalLessons === 1 ? 'lesson' : 'lessons'}</span>
                </div>
                {totalQuizzes > 0 && (
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                    <span>{totalQuizzes} interactive {totalQuizzes === 1 ? 'quiz' : 'quizzes'} with auto-grading</span>
                  </div>
                )}
                {totalAttachments > 0 && (
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#15803D]" />
                    <span>{totalAttachments} downloadable study {totalAttachments === 1 ? 'resource' : 'resources'}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#15803D]" />
                  <span>Verifiable completion certificate</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Enrollment Bar (Per SDD 4.3 and DESIGN.md Section 5) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--bg-surface)] border-t border-[var(--border-default)] p-4 flex items-center justify-between shadow-[0_-4px_12px_rgba(24,24,27,0.06)]">
        <div>
          <span className="text-xs font-mono text-[var(--text-secondary)] block">
            {isFree ? 'Tuition' : 'Total Course Fee'}
          </span>
          <span className="font-mono font-bold text-lg text-[var(--text-primary)]">
            {isFree ? 'Free' : formatMoney(course.priceMinor, course.currency)}
          </span>
        </div>

        <div>
          {isEnrolled ? (
            <Link
              href={
                course.modules[0]?.lessons[0]?.id
                  ? `/learn/${course.slug}/${course.modules[0].lessons[0].id}`
                  : `/learn/${course.slug}`
              }
              className="bg-[var(--accent-primary)] text-white text-xs font-semibold px-5 py-2.5 rounded-[6px] inline-flex items-center gap-1.5"
            >
              Continue Study →
            </Link>
          ) : isFree ? (
            <form action={`/api/courses/${course.slug}/enroll`} method="POST">
              <button
                type="submit"
                className="bg-[var(--accent-primary)] text-white text-xs font-semibold px-5 py-2.5 rounded-[6px] inline-flex items-center gap-1.5"
              >
                Enroll Free →
              </button>
            </form>
          ) : (
            <Link
              href={`/checkout/${course.slug}`}
              className="bg-[var(--accent-primary)] text-white text-xs font-semibold px-5 py-2.5 rounded-[6px] inline-flex items-center gap-1.5"
            >
              Proceed to Checkout →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
