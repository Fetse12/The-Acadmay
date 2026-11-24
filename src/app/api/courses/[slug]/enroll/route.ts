import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { toApiError, UnauthorizedError, NotFoundError } from '@/lib/errors';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const user = await getCurrentUser();
    if (!user?.id) {
      const accept = request.headers.get('accept') || '';
      if (accept.includes('text/html')) {
        return NextResponse.redirect(
          new URL(`/login?callbackUrl=${encodeURIComponent(`/courses/${slug}`)}`, request.url)
        );
      }
      throw new UnauthorizedError('Please log in to enroll');
    }

    // Ensure user exists in database
    let dbUser = await db.user.findUnique({ where: { id: user.id } });
    if (!dbUser && user.email) {
      dbUser = await db.user.findUnique({ where: { email: user.email } });
    }
    if (!dbUser) {
      dbUser = await db.user.create({
        data: {
          id: user.id,
          email: user.email || `${user.id}@academy.com`,
          name: user.name || 'Student',
          role: 'student',
          status: 'active',
        },
      });
    }

    const course = await db.course.findFirst({
      where: {
        OR: [{ slug }, { id: slug }],
        deletedAt: null,
      },
      include: {
        modules: {
          orderBy: { position: 'asc' },
          include: {
            lessons: { orderBy: { position: 'asc' }, select: { id: true } },
          },
        },
      },
    });
    if (!course) throw new NotFoundError('Course not found');

    // If paid course, direct to checkout instead of bypassing payment
    if (course.priceMinor > 0) {
      const accept = request.headers.get('accept') || '';
      if (accept.includes('text/html')) {
        return NextResponse.redirect(new URL(`/checkout/${course.slug}`, request.url));
      }
      return NextResponse.json(
        { error: 'Payment required', checkoutUrl: `/checkout/${course.slug}` },
        { status: 402 }
      );
    }

    const existing = await db.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: dbUser.id,
          courseId: course.id,
        },
      },
    });

    const enrollment = existing
      ? existing
      : await db.enrollment.create({
          data: {
            userId: dbUser.id,
            courseId: course.id,
            status: 'active',
            source: 'free',
            progressPercent: 0,
          },
        });

    const firstLessonId = course.modules?.[0]?.lessons?.[0]?.id || 'lesson-1';
    const accept = request.headers.get('accept') || '';
    if (accept.includes('text/html')) {
      return NextResponse.redirect(
        new URL(`/learn/${course.slug}/${firstLessonId}`, request.url)
      );
    }

    return NextResponse.json({
      success: true,
      message: existing ? 'Already enrolled' : 'Successfully enrolled',
      enrollment,
    });
  } catch (error) {
    return NextResponse.json(toApiError(error), {
      status: (error as { statusCode?: number }).statusCode ?? 500,
    });
  }
}
