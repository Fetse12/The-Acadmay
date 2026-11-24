'use server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { ForbiddenError, NotFoundError, AppError } from '@/lib/errors';
import { AttemptStatus } from '@prisma/client';

export async function startAttempt(quizId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  const quiz = await db.quiz.findUnique({
    where: { id: quizId },
    include: { questions: { include: { options: true } } },
  });

  if (!quiz) throw new NotFoundError('Quiz not found');
  if (quiz.status !== 'published') throw new AppError('QUIZ_NOT_PUBLISHED', 'Quiz is not published', 400);

  const existingAttempts = await db.quizAttempt.count({
    where: { quizId, userId: session.user.id },
  });

  if (quiz.maxAttempts && existingAttempts >= quiz.maxAttempts) {
    throw new ForbiddenError('Maximum attempts reached');
  }

  const deadlineAt = quiz.timeLimitSeconds
    ? new Date(Date.now() + quiz.timeLimitSeconds * 1000)
    : null;

  return db.quizAttempt.create({
    data: {
      quizId,
      userId: session.user.id,
      quizVersion: quiz.version,
      attemptNumber: existingAttempts + 1,
      questionsSnapshot: quiz.questions,
      deadlineAt,
      status: AttemptStatus.in_progress,
    },
  });
}
