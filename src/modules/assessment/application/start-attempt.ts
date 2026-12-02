'use server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { ForbiddenError, NotFoundError, UnauthorizedError, AppError } from '@/lib/errors';
import { AttemptStatus } from '@prisma/client';
import { resolveLessonAccess } from '@/modules/learning/application/resolve-lesson-access';

export async function startAttempt(quizId: string) {
  const user = await getCurrentUser();
  if (!user?.id) throw new UnauthorizedError('Not authenticated');

  const quiz = await db.quiz.findUnique({
    where: { id: quizId },
    include: {
      questions: {
        orderBy: { position: 'asc' },
        include: {
          options: { orderBy: { position: 'asc' } },
        },
      },
    },
  });

  if (!quiz) throw new NotFoundError('Quiz not found');
  if (quiz.status !== 'published') throw new AppError('QUIZ_NOT_PUBLISHED', 'Quiz is not published', 400);

  const access = await resolveLessonAccess(quiz.lessonId, {
    id: user.id,
    role: user.role || 'student',
    status: user.status || 'active',
  });
  if (!access.decision.allowed) {
    if (access.decision.status === 404) throw new NotFoundError('Quiz not found');
    if (access.decision.status === 401) throw new UnauthorizedError('Sign in required');
    throw new ForbiddenError(access.decision.reason);
  }

  // Resume an active in-progress attempt if not expired
  const inProgress = await db.quizAttempt.findFirst({
    where: { quizId, userId: user.id, status: AttemptStatus.in_progress },
    include: { answers: true },
    orderBy: { attemptNumber: 'desc' },
  });

  if (inProgress && (!inProgress.deadlineAt || inProgress.deadlineAt > new Date())) {
    return inProgress;
  }

  const existingAttempts = await db.quizAttempt.count({
    where: { quizId, userId: user.id },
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
      userId: user.id,
      quizVersion: quiz.version,
      attemptNumber: existingAttempts + 1,
      questionsSnapshot: quiz.questions,
      deadlineAt,
      status: AttemptStatus.in_progress,
    },
    include: { answers: true },
  });
}
