import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { toApiError, UnauthorizedError, ForbiddenError, NotFoundError } from '@/lib/errors';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: lessonId } = await params;
    const user = await getCurrentUser();
    if (!user?.id) throw new UnauthorizedError();

    const lesson = await db.lesson.findUnique({
      where: { id: lessonId },
      include: { module: { include: { course: true } } },
    });
    if (!lesson) throw new NotFoundError('Lesson not found');
    if (lesson.module.course.instructorId !== user.id && user.role !== 'admin') {
      throw new ForbiddenError('Not your course');
    }

    const quiz = await db.quiz.findUnique({
      where: { lessonId },
      include: {
        questions: {
          orderBy: { position: 'asc' },
          include: {
            options: { orderBy: { position: 'asc' } },
          },
        },
      },
    });

    return NextResponse.json({ quiz });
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
    const { id: lessonId } = await params;
    const user = await getCurrentUser();
    if (!user?.id) throw new UnauthorizedError();

    const lesson = await db.lesson.findUnique({
      where: { id: lessonId },
      include: { module: { include: { course: true } } },
    });
    if (!lesson) throw new NotFoundError('Lesson not found');
    if (lesson.module.course.instructorId !== user.id && user.role !== 'admin') {
      throw new ForbiddenError('Not your course');
    }

    const body = await request.json();
    const {
      title,
      instructions,
      passPercent = 70,
      timeLimitSeconds,
      maxAttempts,
      gatingMode = 'none',
      shuffleQuestions = false,
      shuffleOptions = false,
    } = body;

    const quiz = await db.quiz.upsert({
      where: { lessonId },
      create: {
        lessonId,
        title: title || `${lesson.title} - Assessment`,
        instructions,
        passPercent: Number(passPercent),
        timeLimitSeconds: timeLimitSeconds ? Number(timeLimitSeconds) : null,
        maxAttempts: maxAttempts ? Number(maxAttempts) : null,
        gatingMode,
        shuffleQuestions: !!shuffleQuestions,
        shuffleOptions: !!shuffleOptions,
        status: 'published',
      },
      update: {
        title,
        instructions,
        passPercent: Number(passPercent),
        timeLimitSeconds: timeLimitSeconds ? Number(timeLimitSeconds) : null,
        maxAttempts: maxAttempts ? Number(maxAttempts) : null,
        gatingMode,
        shuffleQuestions: !!shuffleQuestions,
        shuffleOptions: !!shuffleOptions,
      },
      include: {
        questions: {
          include: { options: true },
        },
      },
    });

    return NextResponse.json({ quiz });
  } catch (error) {
    return NextResponse.json(toApiError(error), {
      status: (error as { statusCode?: number }).statusCode ?? 500,
    });
  }
}
