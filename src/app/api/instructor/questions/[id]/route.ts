import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { AppError, ForbiddenError, NotFoundError, toApiError, UnauthorizedError } from '@/lib/errors';
import { QuestionType } from '@prisma/client';

async function loadAuthorizedQuestion(questionId: string, userId: string, role?: string) {
  const question = await db.question.findUnique({
    where: { id: questionId },
    include: {
      options: { orderBy: { position: 'asc' } },
      quiz: {
        include: { lesson: { include: { module: { include: { course: true } } } } },
      },
    },
  });
  if (!question) throw new NotFoundError('Question not found');
  if (question.quiz.lesson.module.course.instructorId !== userId && role !== 'admin') {
    throw new ForbiddenError('Not your course');
  }
  return question;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user?.id) throw new UnauthorizedError();
    const { id } = await params;
    const question = await loadAuthorizedQuestion(id, user.id, user.role);
    return NextResponse.json({ question });
  } catch (error) {
    const status = error instanceof AppError ? error.statusCode : 500;
    return NextResponse.json(toApiError(error), { status });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user?.id) throw new UnauthorizedError();
    const { id } = await params;
    await loadAuthorizedQuestion(id, user.id, user.role);

    const body = await request.json();
    const { type, text, points, explanation, difficulty, options } = body;

    const updated = await db.$transaction(async (tx) => {
      if (Array.isArray(options)) {
        await tx.option.deleteMany({ where: { questionId: id } });
      }
      return tx.question.update({
        where: { id },
        data: {
          ...(type ? { type: type as QuestionType } : {}),
          ...(text !== undefined ? { text } : {}),
          ...(points !== undefined ? { points: Number(points) } : {}),
          ...(explanation !== undefined ? { explanation } : {}),
          ...(difficulty !== undefined ? { difficulty } : {}),
          ...(Array.isArray(options)
            ? {
                options: {
                  create: options.map((opt: { text: string; isCorrect: boolean }, idx: number) => ({
                    text: opt.text,
                    isCorrect: !!opt.isCorrect,
                    position: idx,
                  })),
                },
              }
            : {}),
        },
        include: { options: { orderBy: { position: 'asc' } } },
      });
    });

    return NextResponse.json({ question: updated });
  } catch (error) {
    const status = error instanceof AppError ? error.statusCode : 500;
    return NextResponse.json(toApiError(error), { status });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user?.id) throw new UnauthorizedError();
    const { id } = await params;
    await loadAuthorizedQuestion(id, user.id, user.role);

    await db.question.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    const status = error instanceof AppError ? error.statusCode : 500;
    return NextResponse.json(toApiError(error), { status });
  }
}
