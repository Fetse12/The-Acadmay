'use server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { ForbiddenError, NotFoundError } from '@/lib/errors';
import { AttemptStatus } from '@prisma/client';
import { gradeSnapshot, type SnapshotQuestion } from '@/modules/assessment/domain/grading';
import { recomputeCourseProgress } from '@/modules/learning/application/recompute-progress';

export async function submitAttempt(attemptId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  const attempt = await db.quizAttempt.findUnique({
    where: { id: attemptId },
    include: {
      quiz: { include: { lesson: { include: { module: true } } } },
      answers: true,
    },
  });

  if (!attempt || attempt.userId !== session.user.id) throw new ForbiddenError('Unauthorized');
  if (attempt.status !== AttemptStatus.in_progress) throw new ForbiddenError('Attempt already submitted');

  const questions = (attempt.questionsSnapshot ?? []) as unknown as SnapshotQuestion[];
  const responses: Record<string, unknown> = {};
  for (const answer of attempt.answers) responses[answer.questionId] = answer.response;

  const graded = gradeSnapshot({
    questions,
    responses,
    passPercent: attempt.quiz.passPercent,
  });

  for (const item of graded.perQuestion) {
    const answer = attempt.answers.find((row) => row.questionId === item.questionId);
    if (!answer) continue;
    await db.answer.update({
      where: { id: answer.id },
      data: { isCorrect: item.correct, pointsAwarded: item.points },
    });
  }

  const updatedAttempt = await db.quizAttempt.update({
    where: { id: attemptId },
    data: {
      pointsEarned: graded.pointsEarned,
      pointsPossible: graded.pointsPossible,
      scorePercent: graded.scorePercent,
      passed: graded.passed,
      status: AttemptStatus.submitted,
      submittedAt: new Date(),
    },
  });

  await recomputeCourseProgress(session.user.id, attempt.quiz.lesson.module.courseId);

  return {
    success: true,
    attempt: updatedAttempt,
    scorePercent: graded.scorePercent,
    passed: graded.passed,
  };
}
