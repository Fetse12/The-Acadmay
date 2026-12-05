import { NextResponse } from 'next/server';
import { publishQuiz } from '@/modules/assessment/application/publish-quiz';
import { AppError, toApiError } from '@/lib/errors';

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: quizId } = await params;
    const quiz = await publishQuiz(quizId);
    return NextResponse.json({ success: true, quiz });
  } catch (error) {
    const status = error instanceof AppError ? error.statusCode : 500;
    return NextResponse.json(toApiError(error), { status });
  }
}
