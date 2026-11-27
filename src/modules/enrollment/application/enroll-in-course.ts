'use server';
import { db } from '@/lib/db';
import { ForbiddenError, NotFoundError } from '@/lib/errors';

export async function enrollInCourse(userId: string, courseId: string) {
  const course = await db.course.findFirst({
    where: { id: courseId, status: 'published', deletedAt: null },
  });
  if (!course) throw new NotFoundError('Course not found');

  const existing = await db.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });
  if (existing) {
    if (existing.status === 'active' || existing.status === 'completed') {
      return { success: true, enrollment: existing };
    }
    // Reuse existing enrollment row if previously revoked
    const reactivated = await db.enrollment.update({
      where: { id: existing.id },
      data: {
        status: 'active',
        revokedReason: null,
        source: 'free',
      },
    });
    return { success: true, enrollment: reactivated };
  }

  if (course.priceMinor > 0) {
    throw new ForbiddenError('This course requires payment');
  }

  const enrollment = await db.enrollment.create({
    data: {
      userId,
      courseId,
      status: 'active',
      source: 'free',
    },
  });

  return { success: true, enrollment };
}
