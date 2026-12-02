import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { AppError, ForbiddenError, NotFoundError, toApiError, UnauthorizedError } from '@/lib/errors';
import { resolveLessonAccess } from '@/modules/learning/application/resolve-lesson-access';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: lessonId } = await params;
    const user = await getCurrentUser();
    const accessUser = user?.id
      ? { id: user.id, role: user.role || 'student', status: user.status || 'active' }
      : null;

    const resolved = await resolveLessonAccess(lessonId, accessUser);
    if (!resolved.decision.allowed) {
      if (resolved.decision.status === 401) throw new UnauthorizedError('Sign in required');
      if (resolved.decision.status === 404) throw new NotFoundError('Lesson not found');
      throw new ForbiddenError(resolved.decision.reason);
    }

    const quiz = await db.quiz.findFirst({
      where: { lessonId, status: 'published' },
      include: {
        questions: {
          orderBy: { position: 'asc' },
          include: {
            options: {
              orderBy: { position: 'asc' },
              select: { id: true, text: true, position: true },
            },
          },
        },
      },
    });

    if (!quiz) {
      return NextResponse.json({ quiz: null, attempts: [] });
    }

    const attempts = user?.id
      ? await db.quizAttempt.findMany({
          where: { quizId: quiz.id, userId: user.id },
          orderBy: { attemptNumber: 'desc' },
          select: {
            id: true,
            attemptNumber: true,
            status: true,
            scorePercent: true,
            pointsEarned: true,
            pointsPossible: true,
            passed: true,
            submittedAt: true,
            deadlineAt: true,
          },
        })
      : [];

    return NextResponse.json({
      quiz: {
        id: quiz.id,
        title: quiz.title,
        instructions: quiz.instructions,
        passPercent: quiz.passPercent,
        gatingMode: quiz.gatingMode,
        maxAttempts: quiz.maxAttempts,
        timeLimitSeconds: quiz.timeLimitSeconds,
        questions: quiz.questions.map((q) => ({
          id: q.id,
          type: q.type,
          text: q.text,
          points: Number(q.points),
          options: q.options,
        })),
      },
      attempts,
    });
  } catch (error) {
    const status = error instanceof AppError ? error.statusCode : 500;
    return NextResponse.json(toApiError(error), { status });
  }
}
