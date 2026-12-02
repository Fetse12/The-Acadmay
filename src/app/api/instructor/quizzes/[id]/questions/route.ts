import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { toApiError, UnauthorizedError, ForbiddenError, NotFoundError } from '@/lib/errors';
import { QuestionType } from '@prisma/client';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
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
    const user = await getCurrentUser();
    if (!user?.id) throw new UnauthorizedError();

    const quiz = await db.quiz.findUnique({
      where: { id: quizId },
      include: { lesson: { include: { module: { include: { course: true } } } } },
    });
    if (!quiz) throw new NotFoundError('Quiz not found');
    if (quiz.lesson.module.course.instructorId !== user.id && user.role !== 'admin') {
      throw new ForbiddenError('Not your course');
    }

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
