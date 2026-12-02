'use server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { ForbiddenError, UnauthorizedError } from '@/lib/errors';
import { Prisma } from '@prisma/client';

export async function autosaveAnswers(
  attemptId: string,
  answers: Array<{ questionId: string; response: Prisma.InputJsonValue }>,
) {
  const user = await getCurrentUser();
  if (!user?.id) throw new UnauthorizedError('Not authenticated');

  const attempt = await db.quizAttempt.findUnique({ where: { id: attemptId } });
  if (!attempt || attempt.userId !== user.id) throw new ForbiddenError('Unauthorized attempt');
  if (attempt.status !== 'in_progress') throw new ForbiddenError('Attempt already completed');
  if (attempt.deadlineAt && attempt.deadlineAt < new Date()) {
    throw new ForbiddenError('Attempt deadline has passed');
  }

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
