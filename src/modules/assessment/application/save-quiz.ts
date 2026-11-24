'use server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { ForbiddenError } from '@/lib/errors';
import { GatingMode, ScorePolicy, ShowAnswers } from '@prisma/client';

export interface SaveQuizInput {
  lessonId: string;
  title: string;
  instructions?: string;
  gatingMode?: GatingMode;
  passPercent?: number;
  maxAttempts?: number;
  timeLimitSeconds?: number;
  shuffleQuestions?: boolean;
  shuffleOptions?: boolean;
  scorePolicy?: ScorePolicy;
  showAnswers?: ShowAnswers;
}

export async function saveQuiz(input: SaveQuizInput) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  return db.quiz.upsert({
    where: { lessonId: input.lessonId },
    create: {
      lessonId: input.lessonId,
      title: input.title,
      instructions: input.instructions,
      gatingMode: input.gatingMode ?? GatingMode.none,
      passPercent: input.passPercent ?? 70,
      maxAttempts: input.maxAttempts,
      timeLimitSeconds: input.timeLimitSeconds,
      shuffleQuestions: input.shuffleQuestions ?? false,
      shuffleOptions: input.shuffleOptions ?? false,
      scorePolicy: input.scorePolicy ?? ScorePolicy.best,
      showAnswers: input.showAnswers ?? ShowAnswers.after_submit,
    },
    update: {
      title: input.title,
      instructions: input.instructions,
      gatingMode: input.gatingMode,
      passPercent: input.passPercent,
      maxAttempts: input.maxAttempts,
      timeLimitSeconds: input.timeLimitSeconds,
      shuffleQuestions: input.shuffleQuestions,
      shuffleOptions: input.shuffleOptions,
      scorePolicy: input.scorePolicy,
      showAnswers: input.showAnswers,
      version: { increment: 1 },
    },
  });
}
