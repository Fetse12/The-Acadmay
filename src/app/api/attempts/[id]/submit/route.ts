import { NextResponse } from 'next/server';
import { submitAttempt } from '@/modules/assessment/application/submit-attempt';
import { AppError, toApiError } from '@/lib/errors';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: attemptId } = await params;
    const body = await request.json().catch(() => ({}));
    const answers = Array.isArray(body?.answers) ? body.answers : undefined;
    const result = await submitAttempt(attemptId, answers);
    return NextResponse.json(result);
  } catch (error) {
    const status = error instanceof AppError ? error.statusCode : 500;
    return NextResponse.json(toApiError(error), { status });
  }
}
