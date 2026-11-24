'use server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { ForbiddenError, NotFoundError } from '@/lib/errors';
import { Prisma } from '@prisma/client';

export async function autosaveAnswers(
  attemptId: string,
  answers: Array<{ questionId: string; response: Prisma.InputJsonValue }>,
) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  const attempt = await db.quizAttempt.findUnique({ where: { id: attemptId } });
  if (!attempt || attempt.userId !== session.user.id) throw new ForbiddenError('Unauthorized attempt');
  if (attempt.status !== 'in_progress') throw new ForbiddenError('Attempt already completed');

  for (const item of answers) {
    await db.answer.upsert({
      where: { attemptId_questionId: { attemptId, questionId: item.questionId } },
      create: {
        attemptId,
        questionId: item.questionId,
        response: item.response,
      },
      update: {
        response: item.response,
      },
    });
  }

  return { success: true };
}
