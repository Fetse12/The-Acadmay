import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { toApiError, UnauthorizedError, NotFoundError } from '@/lib/errors';
import { QuestionType } from '@prisma/client';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: quizId } = await params;
    const questions = await db.question.findMany({
      where: { quizId },
      orderBy: { position: 'asc' },
      include: {
        options: { orderBy: { position: 'asc' } },
      },
    });

    return NextResponse.json({ questions });
  } catch (error) {
    return NextResponse.json(toApiError(error), {
      status: (error as { statusCode?: number }).statusCode ?? 500,
    });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: quizId } = await params;
    const session = await auth();
    if (!session?.user?.id) throw new UnauthorizedError();

    const quiz = await db.quiz.findUnique({ where: { id: quizId } });
    if (!quiz) throw new NotFoundError('Quiz not found');

    const body = await request.json();
    const {
      type = 'single',
      text,
      points = 1,
      explanation,
      difficulty = 'medium',
      position,
      options = [],
    } = body;

    const count = await db.question.count({ where: { quizId } });
    const pos = position !== undefined ? position : count;

    const question = await db.question.create({
      data: {
        quizId,
        type: type as QuestionType,
        text,
        points,
        explanation,
        difficulty,
        position: pos,
        options: {
          create: options.map((opt: { text: string; isCorrect: boolean }, idx: number) => ({
            text: opt.text,
            isCorrect: !!opt.isCorrect,
            position: idx,
          })),
        },
      },
      include: {
        options: true,
      },
    });

    return NextResponse.json({ question }, { status: 201 });
  } catch (error) {
    return NextResponse.json(toApiError(error), {
      status: (error as { statusCode?: number }).statusCode ?? 500,
    });
  }
}
