import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { toApiError, UnauthorizedError, NotFoundError } from '@/lib/errors';

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const session = await auth();
    if (!session?.user?.id) throw new UnauthorizedError('Please log in to enroll');

    const course = await db.course.findUnique({
      where: { slug },
      include: {
        modules: {
          include: { lessons: true },
        },
      },
    });
    if (!course) throw new NotFoundError('Course not found');

    // Check existing enrollment
    const existing = await db.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: session.user.id,
          courseId: course.id,
        },
      },
    });

    if (existing) {
      return NextResponse.json({
        success: true,
        message: 'Already enrolled',
        enrollment: existing,
      });
    }

    // Create free enrollment
    const enrollment = await db.enrollment.create({
      data: {
        userId: session.user.id,
        courseId: course.id,
        status: 'active',
        source: course.priceMinor === 0 ? 'free' : 'purchase',
        progressPercent: 0,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Successfully enrolled',
      enrollment,
    });
  } catch (error) {
    return NextResponse.json(toApiError(error), {
      status: (error as { statusCode?: number }).statusCode ?? 500,
    });
  }
}
