import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound, redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { CheckoutClient } from './checkout-client';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

const FALLBACK_COURSES_MAP: Record<string, any> = {
  'small-business-accounting': {
    id: 'demo-course-sba',
    slug: 'small-business-accounting',
    title: 'Small Business Accounting',
    titleAmharic: 'የአነስተኛ ንግድ ሂሳብ',
    subtitle: 'Practical accounting, bookkeeping, and tax compliance for Ethiopian small businesses and startups',
    priceMinor: 120000,
    currency: 'ETB',
    cardNumber: '01',
    coverTheme: 'sand',
    instructorName: 'Meron Bekele',
    totalLessons: 18,
  },
  'web-design-foundations': {
    id: 'demo-course-wdf',
    slug: 'web-design-foundations',
    title: 'Web Design Foundations',
    titleAmharic: 'የድር ንድፍ መሠረቶች',
    subtitle: 'From visual design principles to modern responsive HTML, CSS, and modern UI implementation',
    priceMinor: 160000,
    currency: 'ETB',
    cardNumber: '02',
    coverTheme: 'navy',
    instructorName: 'Dawit Tadesse',
    totalLessons: 24,
  },
  'climate-smart-farming': {
    id: 'demo-course-csf',
    slug: 'climate-smart-farming',
    title: 'Climate-Smart Farming',
    titleAmharic: 'ዘመናዊ ግብርና',
    subtitle: 'High-yield, sustainable agricultural techniques and water-smart practices for regional farmers',
    priceMinor: 0,
    currency: 'ETB',
    cardNumber: '03',
    coverTheme: 'cream',
    instructorName: 'Selam Tesfaye',
    totalLessons: 12,
  },
  'nextjs-fullstack': {
    id: 'demo-course-1',
    slug: 'nextjs-fullstack',
    title: 'Full-Stack Web Development with Next.js',
    titleAmharic: 'ሙሉ-ስታክ የድር ልማት',
    subtitle: 'Master production-grade modern web development with TypeScript, Prisma, and Next.js 15',
    priceMinor: 240000,
    currency: 'ETB',
    cardNumber: '04',
    coverTheme: 'slate',
    instructorName: 'Sara Tadesse',
    totalLessons: 16,
  },
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `Checkout | ${slug.replace(/-/g, ' ')} | Timhirt Academy`,
    description: 'Complete your course enrollment with Chapa or direct Ethiopian bank transfer.',
  };
}

export default async function CheckoutPage({ params }: PageProps) {
  const { slug } = await params;
  const user = await getCurrentUser();

  let course: any = null;
  try {
    course = await db.course.findFirst({
      where: {
        OR: [{ slug }, { id: slug }],
        deletedAt: null,
      },
      include: {
        instructor: { select: { name: true } },
        modules: {
          orderBy: { position: 'asc' },
          include: { lessons: { orderBy: { position: 'asc' }, select: { id: true } } },
        },
      },
    });
  } catch {
    // Offline database fallback
  }

  // Fallback if not found in db
  if (!course) {
    course = FALLBACK_COURSES_MAP[slug];
  }

  if (!course) {
    notFound();
  }

  // If free course, redirect to course page or direct enroll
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
      // Offline fallback
    }
  }

  const totalLessons = course.totalLessons || (course.modules || []).reduce(
    (acc: number, m: any) => acc + (m.lessons?.length || 0),
    0
  ) || 18;

  const checkoutCourseData = {
    id: course.id,
    slug: course.slug,
    title: course.title,
    titleAmharic: course.titleAmharic || FALLBACK_COURSES_MAP[course.slug]?.titleAmharic,
    subtitle: course.subtitle || course.description,
    priceMinor: course.priceMinor,
    currency: course.currency || 'ETB',
    cardNumber: course.cardNumber || FALLBACK_COURSES_MAP[course.slug]?.cardNumber || '01',
    coverTheme: course.coverTheme || FALLBACK_COURSES_MAP[course.slug]?.coverTheme || 'sand',
    instructorName: course.instructor?.name || course.instructorName || 'Faculty Member',
    totalLessons,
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
