import { NextResponse } from 'next/server';
import { resetAttempts } from '@/modules/assessment/application/reset-attempts';
import { AppError, toApiError } from '@/lib/errors';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: quizId } = await params;
    const body = await request.json().catch(() => ({}));
    const userId = body?.userId as string | undefined;
    if (!userId) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'userId is required' } },
        { status: 400 },
      );
    }
    const result = await resetAttempts(quizId, userId);
    return NextResponse.json(result);
  } catch (error) {
    const status = error instanceof AppError ? error.statusCode : 500;
    return NextResponse.json(toApiError(error), { status });
  }
}
