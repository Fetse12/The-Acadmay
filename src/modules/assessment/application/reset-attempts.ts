'use server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { ForbiddenError, UnauthorizedError } from '@/lib/errors';

export async function resetAttempts(quizId: string, userId: string) {
  const user = await getCurrentUser();
  if (!user?.id) throw new UnauthorizedError('Not authenticated');
  if (user.role !== 'admin' && user.role !== 'instructor') {
    throw new ForbiddenError('Instructor or admin access required');
  }

  await db.quizAttempt.deleteMany({
    where: { quizId, userId },
  });

  return { success: true };
}
