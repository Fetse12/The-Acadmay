import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { autosaveAnswers } from '@/modules/assessment/application/autosave-answers';
import { AppError, ForbiddenError, NotFoundError, toApiError, UnauthorizedError } from '@/lib/errors';

const answersSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.string().min(1),
      response: z.any(),
    }),
  ),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user?.id) throw new UnauthorizedError('Sign in required');
    const { id: attemptId } = await params;

    const attempt = await db.quizAttempt.findUnique({
      where: { id: attemptId },
      include: { answers: true },
    });
    if (!attempt) throw new NotFoundError('Attempt not found');
    if (attempt.userId !== user.id) throw new ForbiddenError('Unauthorized');

    return NextResponse.json({ answers: attempt.answers });
  } catch (error) {
    const status = error instanceof AppError ? error.statusCode : 500;
    return NextResponse.json(toApiError(error), { status });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: attemptId } = await params;
    const body = await request.json();
    const parsed = answersSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Invalid answers payload' } },
        { status: 400 },
      );
    }

    const normalized = parsed.data.answers.map((a) => ({
      questionId: a.questionId,
      response: (a.response ?? null) as import('@prisma/client').Prisma.InputJsonValue,
    }));
    const result = await autosaveAnswers(attemptId, normalized);
    return NextResponse.json(result);
  } catch (error) {
    const status = error instanceof AppError ? error.statusCode : 500;
    return NextResponse.json(toApiError(error), { status });
  }
}
