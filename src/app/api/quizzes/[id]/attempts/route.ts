import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { startAttempt } from '@/modules/assessment/application/start-attempt';
import { AppError, toApiError, UnauthorizedError } from '@/lib/errors';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user?.id) throw new UnauthorizedError('Sign in required');
    const { id: quizId } = await params;

    const attempts = await db.quizAttempt.findMany({
      where: { quizId, userId: user.id },
      orderBy: { attemptNumber: 'desc' },
      select: {
        id: true,
        attemptNumber: true,
        status: true,
        scorePercent: true,
        pointsEarned: true,
        pointsPossible: true,
        passed: true,
        startedAt: true,
        submittedAt: true,
        deadlineAt: true,
      },
    });

    return NextResponse.json({ attempts });
  } catch (error) {
    const status = error instanceof AppError ? error.statusCode : 500;
    return NextResponse.json(toApiError(error), { status });
  }
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: quizId } = await params;
    const attempt = await startAttempt(quizId);

    const rawQuestions = Array.isArray(attempt.questionsSnapshot)
      ? (attempt.questionsSnapshot as Array<Record<string, any>>)
      : [];
    const safeQuestions = rawQuestions.map((q) => ({
      id: q.id,
      type: q.type,
      text: q.text,
      points: Number(q.points ?? 1),
      options: Array.isArray(q.options)
        ? q.options.map((o: any) => ({ id: o.id, text: o.text }))
        : [],
    }));

    return NextResponse.json(
      {
        attempt: {
          id: attempt.id,
          quizId: attempt.quizId,
          attemptNumber: attempt.attemptNumber,
          status: attempt.status,
          deadlineAt: attempt.deadlineAt,
          questions: safeQuestions,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    const status = error instanceof AppError ? error.statusCode : 500;
    return NextResponse.json(toApiError(error), { status });
  }
}
