'use server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { ForbiddenError, NotFoundError } from '@/lib/errors';
import { AttemptStatus } from '@prisma/client';
import { markLessonComplete } from '@/modules/learning';

export async function submitAttempt(attemptId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  const attempt = await db.quizAttempt.findUnique({
    where: { id: attemptId },
    include: {
      quiz: {
        include: {
          lesson: true,
          questions: { include: { options: true } },
        },
      },
      answers: true,
    },
  });

  if (!attempt || attempt.userId !== session.user.id) throw new ForbiddenError('Unauthorized');
  if (attempt.status !== 'in_progress') throw new ForbiddenError('Attempt already submitted');

  let pointsEarned = 0;
  let pointsPossible = 0;

  for (const q of attempt.quiz.questions) {
    const qPoints = Number(q.points);
    pointsPossible += qPoints;

    const ans = attempt.answers.find((a) => a.questionId === q.id);
    if (!ans) continue;

    let isCorrect = false;
    const correctOptions = q.options.filter((o) => o.isCorrect).map((o) => o.id);

    if (q.type === 'single' || q.type === 'true_false') {
      const selectedOptionId = ans.response as string;
      if (correctOptions.includes(selectedOptionId)) {
        isCorrect = true;
      }
    } else if (q.type === 'multiple') {
      const selected = Array.isArray(ans.response) ? (ans.response as string[]) : [];
      const match =
        selected.length === correctOptions.length &&
        selected.every((id) => correctOptions.includes(id));
      if (match) isCorrect = true;
    }

    const awarded = isCorrect ? qPoints : 0;
    if (isCorrect) pointsEarned += qPoints;

    await db.answer.update({
      where: { id: ans.id },
      data: { isCorrect, pointsAwarded: awarded },
    });
  }

  const scorePercent = pointsPossible > 0 ? (pointsEarned / pointsPossible) * 100 : 100;
  const passed = scorePercent >= attempt.quiz.passPercent;

  const updatedAttempt = await db.quizAttempt.update({
    where: { id: attemptId },
    data: {
      pointsEarned,
      pointsPossible,
      scorePercent,
      passed,
      status: AttemptStatus.submitted,
      submittedAt: new Date(),
    },
  });

  if (passed && attempt.quiz.lessonId) {
    await markLessonComplete(attempt.quiz.lessonId);
  }

  return {
    success: true,
    attempt: updatedAttempt,
    scorePercent,
    passed,
  };
}
