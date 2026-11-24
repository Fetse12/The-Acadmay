import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { toApiError, UnauthorizedError, NotFoundError } from '@/lib/errors';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const course = await db.course.findUnique({ where: { slug } });
    if (!course) throw new NotFoundError('Course not found');

    const reviews = await db.review.findMany({
      where: { courseId: course.id, status: 'visible' },
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return NextResponse.json({ reviews });
  } catch (error) {
    return NextResponse.json(toApiError(error), {
      status: (error as { statusCode?: number }).statusCode ?? 500,
    });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const session = await auth();
    if (!session?.user?.id) throw new UnauthorizedError();

    const course = await db.course.findUnique({ where: { slug } });
    if (!course) throw new NotFoundError('Course not found');

    const body = await request.json();
    const { rating, body: reviewBody } = body;

    const review = await db.review.upsert({
      where: {
        userId_courseId: {
          userId: session.user.id,
          courseId: course.id,
        },
      },
      create: {
        userId: session.user.id,
        courseId: course.id,
        rating: Math.max(1, Math.min(5, Number(rating))),
        body: reviewBody,
      },
      update: {
        rating: Math.max(1, Math.min(5, Number(rating))),
        body: reviewBody,
      },
    });

    // Update course average rating
    const aggregates = await db.review.aggregate({
      where: { courseId: course.id, status: 'visible' },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await db.course.update({
      where: { id: course.id },
      data: {
        ratingAvg: aggregates._avg.rating ?? 0,
        ratingCount: aggregates._count.rating,
      },
    });

    return NextResponse.json({ review });
  } catch (error) {
    return NextResponse.json(toApiError(error), {
      status: (error as { statusCode?: number }).statusCode ?? 500,
    });
  }
}
