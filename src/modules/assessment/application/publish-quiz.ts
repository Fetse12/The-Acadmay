'use server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { ForbiddenError, NotFoundError, AppError, UnauthorizedError } from '@/lib/errors';
import { QuizStatus } from '@prisma/client';

export async function publishQuiz(quizId: string) {
  const user = await getCurrentUser();
  if (!user?.id) throw new UnauthorizedError('Not authenticated');

  const quiz = await db.quiz.findUnique({
    where: { id: quizId },
    include: {
      questions: { include: { options: true } },
      lesson: { include: { module: { include: { course: true } } } },
    },
  });

  if (!quiz) throw new NotFoundError('Quiz not found');
  if (quiz.lesson.module.course.instructorId !== user.id && user.role !== 'admin') {
    throw new ForbiddenError('Not your course');
  }
  if (quiz.questions.length === 0) {
    throw new AppError('VALIDATION_ERROR', 'Quiz must have at least one question', 400);
  }

  return db.quiz.update({
    where: { id: quizId },
    data: { status: QuizStatus.published },
  });
}
