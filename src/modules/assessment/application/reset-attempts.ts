'use server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { ForbiddenError } from '@/lib/errors';

export async function resetAttempts(quizId: string, userId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');
  const role = (session.user as { role?: string }).role;
  if (role !== 'admin' && role !== 'instructor') {
    throw new ForbiddenError('Instructor or admin access required');
  }

  await db.quizAttempt.deleteMany({
    where: { quizId, userId },
  });

  return { success: true };
}
