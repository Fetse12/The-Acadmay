'use server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { ForbiddenError, ValidationError } from '@/lib/errors';
import { ReviewStatus } from '@prisma/client';

export async function createReview(courseId: string, rating: number, body?: string) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  if (rating < 1 || rating > 5) {
    throw new ValidationError('Rating must be between 1 and 5');
  }

  const enrollment = await db.enrollment.findUnique({
    where: { userId_courseId: { userId: session.user.id, courseId } },
  });
  if (!enrollment) throw new ForbiddenError('Must be enrolled to review');

  const review = await db.review.upsert({
    where: { userId_courseId: { userId: session.user.id, courseId } },
    create: {
      userId: session.user.id,
      courseId,
      rating,
      body,
      status: ReviewStatus.visible,
    },
    update: {
      rating,
      body,
    },
  });

  // Recompute course average rating
  const reviews = await db.review.findMany({
    where: { courseId, status: ReviewStatus.visible },
    select: { rating: true },
  });
  const ratingCount = reviews.length;
  const ratingAvg = ratingCount > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / ratingCount : 0;

  await db.course.update({
    where: { id: courseId },
    data: { ratingAvg, ratingCount },
  });

  return { success: true, review };
}
