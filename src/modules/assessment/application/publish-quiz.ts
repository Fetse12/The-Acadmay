'use server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { ForbiddenError, NotFoundError, AppError } from '@/lib/errors';
import { QuizStatus } from '@prisma/client';

export async function publishQuiz(quizId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  const quiz = await db.quiz.findUnique({
    where: { id: quizId },
    include: { questions: { include: { options: true } } },
  });

  if (!quiz) throw new NotFoundError('Quiz not found');
  if (quiz.questions.length === 0) {
    throw new AppError('VALIDATION_ERROR', 'Quiz must have at least one question', 400);
  }

  return db.quiz.update({
    where: { id: quizId },
    data: { status: QuizStatus.published },
  });
}
