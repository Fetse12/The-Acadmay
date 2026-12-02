'use server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { ForbiddenError, UnauthorizedError } from '@/lib/errors';
import { AttemptStatus, Prisma } from '@prisma/client';
import {
  attemptsRemaining,
  canRevealAnswers,
  gradeSnapshot,
  type SnapshotQuestion,
} from '@/modules/assessment/domain/grading';
import { recomputeCourseProgress } from '@/modules/learning/application/recompute-progress';

export async function submitAttempt(
  attemptId: string,
  submittedAnswers?: Array<{ questionId: string; response: Prisma.InputJsonValue }>,
) {
  const user = await getCurrentUser();
  if (!user?.id) throw new UnauthorizedError('Not authenticated');

  const existing = await db.quizAttempt.findUnique({
    where: { id: attemptId },
    include: {
      quiz: { include: { lesson: { include: { module: true } } } },
    },
  });

  if (!existing || existing.userId !== user.id) throw new ForbiddenError('Unauthorized');
  if (existing.status !== AttemptStatus.in_progress) throw new ForbiddenError('Attempt already submitted');

  // Persist final answer batch if passed inline with submit
  if (Array.isArray(submittedAnswers) && submittedAnswers.length > 0) {
    for (const item of submittedAnswers) {
      await db.answer.upsert({
        where: { attemptId_questionId: { attemptId, questionId: item.questionId } },
        create: {
          attemptId,
          questionId: item.questionId,
          response: item.response,
        },
        update: {
          response: item.response,
        },
      });
    }
  }

  const savedAnswers = await db.answer.findMany({ where: { attemptId } });
  const questions = (existing.questionsSnapshot ?? []) as unknown as SnapshotQuestion[];
  const responses: Record<string, unknown> = {};
  for (const answer of savedAnswers) responses[answer.questionId] = answer.response;

  const graded = gradeSnapshot({
    questions,
    responses,
    passPercent: existing.quiz.passPercent,
  });

  for (const item of graded.perQuestion) {
    const answer = savedAnswers.find((row) => row.questionId === item.questionId);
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

  // Mark lesson content finished when user submits a quiz lesson
  await db.lessonProgress.upsert({
    where: { userId_lessonId: { userId: user.id, lessonId: existing.quiz.lessonId } },
    create: {
      userId: user.id,
      lessonId: existing.quiz.lessonId,
      contentFinished: true,
      watchedPercent: 100,
    },
    update: {
      contentFinished: true,
      watchedPercent: 100,
    },
  });

  const courseId = existing.quiz.lesson.module.courseId;
  const progressSummary = await recomputeCourseProgress(user.id, courseId);

  const submittedCount = await db.quizAttempt.count({
    where: { quizId: existing.quizId, userId: user.id, status: AttemptStatus.submitted },
  });
  const reveal = canRevealAnswers(
    existing.quiz.showAnswers,
    graded.passed,
    attemptsRemaining(submittedCount, existing.quiz.maxAttempts),
  );

  const certificate = progressSummary?.completed
    ? await db.certificate.findUnique({
        where: { userId_courseId: { userId: user.id, courseId } },
        select: { code: true },
      })
    : null;

  return {
    success: true,
    attempt: updatedAttempt,
    pointsEarned: graded.pointsEarned,
    pointsPossible: graded.pointsPossible,
    scorePercent: graded.scorePercent,
    passed: graded.passed,
    perQuestion: reveal ? graded.perQuestion : undefined,
    progressPercent: progressSummary?.progressPercent ?? undefined,
    courseCompleted: Boolean(progressSummary?.completed),
    certificateCode: certificate?.code ?? null,
  };
}
