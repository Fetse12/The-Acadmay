import { db } from '@/lib/db';
import { countedAttempt } from '@/modules/assessment/domain/grading';
import { issueCertificate } from '@/modules/certification/application/issue-certificate';
import {
  lessonContentFinished,
  lessonIsComplete,
  progressPercent,
  quizSatisfied,
} from '@/modules/learning/domain/rules';

export async function recomputeCourseProgress(userId: string, courseId: string) {
  const course = await db.course.findUnique({
    where: { id: courseId },
    include: {
      modules: {
        orderBy: { position: 'asc' },
        include: {
          lessons: {
            where: { isArchived: false },
            orderBy: { position: 'asc' },
            include: { quiz: true },
          },
        },
      },
    },
  });
  if (!course) return null;

  const lessons = course.modules.flatMap((module) => module.lessons);
  const required = lessons.filter((lesson) => !lesson.isOptional);
  const lessonIds = lessons.map((lesson) => lesson.id);

  const [progressRows, attempts] = await Promise.all([
    db.lessonProgress.findMany({ where: { userId, lessonId: { in: lessonIds } } }),
    db.quizAttempt.findMany({
      where: { userId, quiz: { lessonId: { in: lessonIds } } },
    }),
  ]);

  let completedCount = 0;
  for (const lesson of required) {
    const progress = progressRows.find((row) => row.lessonId === lesson.id);
    const contentFinished = lessonContentFinished({
      lessonType: lesson.type,
      watchedPercent: progress?.watchedPercent ?? 0,
      markedComplete: Boolean(progress?.contentFinished),
    });
    const published = lesson.quiz?.status === 'published' ? lesson.quiz : null;
    const quizAttempts = published
      ? attempts
          .filter((attempt) => attempt.quizId === published.id)
          .map((attempt) => ({
            scorePercent: Number(attempt.scorePercent ?? 0),
            passed: Boolean(attempt.passed),
            submittedAt: attempt.submittedAt,
            supersededAt: attempt.supersededAt,
            status: attempt.status,
          }))
      : [];
    const counted = published
      ? countedAttempt(quizAttempts, published.scorePolicy === 'latest' ? 'latest' : 'best')
      : null;
    const quizOk = quizSatisfied({
      hasPublishedQuiz: Boolean(published),
      gatingMode: published?.gatingMode ?? null,
      countedAttemptPassed: Boolean(counted?.passed),
    });
    const complete = lessonIsComplete(contentFinished, quizOk);
    if (complete) completedCount += 1;

    if (progress && progress.completed !== complete) {
      await db.lessonProgress.update({
        where: { id: progress.id },
        data: {
          completed: complete,
          completedAt: complete ? progress.completedAt ?? new Date() : null,
        },
      });
    }
  }

  const percent = progressPercent(completedCount, required.length);
  const enrollment = await db.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });
  if (!enrollment || enrollment.status === 'revoked') {
    return { progressPercent: percent, completed: false };
  }

  const alreadyCompleted = enrollment.status === 'completed';
  const nowComplete = !alreadyCompleted && required.length > 0 && completedCount === required.length;

  await db.enrollment.update({
    where: { id: enrollment.id },
    data: {
      progressPercent: percent,
      status: alreadyCompleted || nowComplete ? 'completed' : 'active',
      completedAt: alreadyCompleted || nowComplete ? enrollment.completedAt ?? new Date() : null,
    },
  });

  if (nowComplete) {
    try {
      await issueCertificate(userId, courseId);
    } catch {
      // Certificate email failure must not undo completion.
    }
  }

  return { progressPercent: percent, completed: alreadyCompleted || nowComplete };
}
