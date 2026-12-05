import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { getQuizStats } from '@/modules/assessment/application/get-quiz-stats';
import { AppError, ForbiddenError, NotFoundError, toApiError, UnauthorizedError } from '@/lib/errors';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user?.id) throw new UnauthorizedError();
    const { id: quizId } = await params;

    const quiz = await db.quiz.findUnique({
      where: { id: quizId },
      include: { lesson: { include: { module: { include: { course: true } } } } },
    });
    if (!quiz) throw new NotFoundError('Quiz not found');
    if (quiz.lesson.module.course.instructorId !== user.id && user.role !== 'admin') {
      throw new ForbiddenError('Not your course');
    }

    const [stats, attempts] = await Promise.all([
      getQuizStats(quizId),
      db.quizAttempt.findMany({
        where: { quizId, status: 'submitted' },
        orderBy: { submittedAt: 'desc' },
        take: 50,
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
      }),
    ]);

    return NextResponse.json({ stats, attempts });
  } catch (error) {
    const status = error instanceof AppError ? error.statusCode : 500;
    return NextResponse.json(toApiError(error), { status });
  }
}
