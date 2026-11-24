'use server';
import { db } from '@/lib/db';
import { ForbiddenError, NotFoundError } from '@/lib/errors';
import { auth } from '@/lib/auth';

export async function revokeEnrollment(userId: string, courseId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  const userRole = (session.user as { role?: string }).role ?? '';
  if (userRole !== 'admin') throw new ForbiddenError('Admin only');

  const enrollment = await db.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });
  if (!enrollment) throw new NotFoundError('Enrollment not found');

  await db.enrollment.update({
    where: { userId_courseId: { userId, courseId } },
    data: { status: 'revoked' },
  });

  return { success: true };
}
