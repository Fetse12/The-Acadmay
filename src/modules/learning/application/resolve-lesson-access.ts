import { db } from '@/lib/db';
import { countedAttempt } from '@/modules/assessment/domain/grading';
import {
  decideLessonAccess,
  isLessonUnlocked,
  lessonContentFinished,
  lessonIsComplete,
  quizSatisfied,
  type AccessUser,
  type UnlockLesson,
} from '@/modules/learning/domain/rules';

export async function resolveLessonAccess(lessonId: string, user: AccessUser) {
  const lesson = await db.lesson.findFirst({
    where: { id: lessonId, isArchived: false },
    include: {
      attachments: true,
      quiz: { include: { questions: { include: { options: true } } } },
      module: {
        include: {
          course: {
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
          },
        },
      },
    },
  });

  if (!lesson || lesson.module.course.deletedAt) {
    return {
      decision: decideLessonAccess({
        courseExists: Boolean(lesson),
        lessonExists: Boolean(lesson),
        courseDeleted: Boolean(lesson?.module.course.deletedAt),
        courseStatus: lesson?.module.course.status ?? null,
        user,
        isOwner: false,
        isPreview: false,
        enrollmentStatus: null,
        locked: false,
      }),
      lesson: null,
      course: null,
    };
  }

  const course = lesson.module.course;
  const isOwner = Boolean(user && course.instructorId === user.id);
  const outline = course.modules.flatMap((module) => module.lessons);
  const lessonIds = outline.map((item) => item.id);

  const [enrollment, progressRows, attempts] = user
    ? await Promise.all([
        db.enrollment.findUnique({
          where: { userId_courseId: { userId: user.id, courseId: course.id } },
        }),
        db.lessonProgress.findMany({ where: { userId: user.id, lessonId: { in: lessonIds } } }),
        db.quizAttempt.findMany({ where: { userId: user.id, quiz: { lessonId: { in: lessonIds } } } }),
      ])
    : [null, [], []];

  const unlockLessons: UnlockLesson[] = outline.map((item) => {
    const progress = progressRows.find((row) => row.lessonId === item.id);
    const published = item.quiz?.status === 'published' ? item.quiz : null;
    const counted = published
      ? countedAttempt(
          attempts
            .filter((attempt) => attempt.quizId === published.id)
            .map((attempt) => ({
              scorePercent: Number(attempt.scorePercent ?? 0),
              passed: Boolean(attempt.passed),
              submittedAt: attempt.submittedAt,
              supersededAt: attempt.supersededAt,
              status: attempt.status,
            })),
          published.scorePolicy === 'latest' ? 'latest' : 'best',
        )
      : null;
    const contentFinished = lessonContentFinished({
      lessonType: item.type,
      watchedPercent: progress?.watchedPercent ?? 0,
      markedComplete: Boolean(progress?.contentFinished),
    });
    const quizOk = quizSatisfied({
      hasPublishedQuiz: Boolean(published),
      gatingMode: published?.gatingMode ?? null,
      countedAttemptPassed: Boolean(counted?.passed),
    });
    return {
      id: item.id,
      isPreview: item.isPreview,
      isOptional: item.isOptional,
      gatingMode: published?.gatingMode ?? null,
      passed: Boolean(counted?.passed),
      complete: lessonIsComplete(contentFinished, quizOk),
    };
  });

  const index = unlockLessons.findIndex((item) => item.id === lesson.id);
  const previous = index > 0 ? unlockLessons[index - 1] : null;
  const staff = user?.role === 'admin' || isOwner;
  const locked = !isLessonUnlocked({
    lesson: unlockLessons[index],
    previous,
    isOwnerOrAdmin: staff,
    sequentialOnly: course.sequentialOnly,
  });

  const decision = decideLessonAccess({
    courseExists: true,
    lessonExists: true,
    courseDeleted: false,
    courseStatus: course.status,
    user,
    isOwner,
    isPreview: lesson.isPreview,
    enrollmentStatus: enrollment?.status ?? null,
    locked,
  });

  return {
    decision,
    lesson,
    course,
    enrollment,
    lockedBy: locked ? previous?.id ?? null : null,
  };
}
