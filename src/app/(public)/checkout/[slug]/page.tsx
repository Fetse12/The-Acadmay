import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound, redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { deriveCourseMetrics, getCourseAppearance } from '@/modules/catalog';
import { CheckoutClient } from './checkout-client';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `Checkout | ${slug.replace(/-/g, ' ')} | Timhirt Academy`,
    description: 'Complete your course enrollment with Melapays or direct Ethiopian bank transfer.',
  };
}

export default async function CheckoutPage({ params }: PageProps) {
  const { slug } = await params;
  const user = await getCurrentUser();

  const course = await db.course.findFirst({
    where: {
      OR: [{ slug }, { id: slug }],
      status: 'published',
      deletedAt: null,
    },
    include: {
      instructor: { select: { name: true } },
      modules: {
        orderBy: { position: 'asc' },
        include: { lessons: { orderBy: { position: 'asc' }, select: { id: true, type: true, durationSeconds: true } } },
      },
    },
  }).catch(() => null);

  if (!course) {
    notFound();
  }

  // If free course, redirect to course page for free enrollment
  if (course.priceMinor === 0) {
    redirect(`/courses/${course.slug}`);
  }

  // Check if current user is enrolled
  let isEnrolled = false;
  if (user?.id) {
    try {
      const enrollment = await db.enrollment.findUnique({
        where: { userId_courseId: { userId: user.id, courseId: course.id } },
      });
      isEnrolled = enrollment?.status === 'active' || enrollment?.status === 'completed';
    } catch {
      // Offline
    }
  }

  const metrics = deriveCourseMetrics(course);
  const appearance = getCourseAppearance(course.slug, 0);

  const checkoutCourseData = {
    id: course.id,
    slug: course.slug,
    title: course.title,
    titleAmharic: appearance.titleAmharic,
    subtitle: course.subtitle || course.description,
    priceMinor: course.priceMinor,
    currency: course.currency || 'ETB',
    cardNumber: appearance.cardNumber,
    coverTheme: appearance.coverTheme,
    instructorName: course.instructor?.name || 'Faculty Member',
    totalLessons: metrics.lessonCount,
    firstLessonId: metrics.firstLessonId || undefined,
    isEnrolled,
  };

  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--sand)] py-16 text-center text-xs text-[var(--mut)]">Loading checkout...</div>}>
      <CheckoutClient
        course={checkoutCourseData}
        currentUser={user || null}
      />
    </Suspense>
  );
}
