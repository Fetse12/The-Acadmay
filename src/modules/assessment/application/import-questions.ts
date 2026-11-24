'use server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { ForbiddenError } from '@/lib/errors';
import { QuestionType } from '@prisma/client';

export interface ImportQuestionItem {
  type: QuestionType;
  text: string;
  points?: number;
  options: Array<{ text: string; isCorrect: boolean }>;
}

export async function importQuestions(quizId: string, questions: ImportQuestionItem[]) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  const count = await db.question.count({ where: { quizId } });

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    await db.question.create({
      data: {
        quizId,
        type: q.type,
        text: q.text,
        points: q.points ?? 1,
        position: count + i,
        options: {
          create: q.options.map((opt, optIndex) => ({
            text: opt.text,
            isCorrect: opt.isCorrect,
            position: optIndex,
          })),
        },
      },
    });
  }

  return { success: true, count: questions.length };
}
