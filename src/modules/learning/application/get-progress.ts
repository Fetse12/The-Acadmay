import { db } from '@/lib/db';

export async function getProgress(userId: string, courseId: string) {
  const enrollment = await db.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });

  const course = await db.course.findUnique({
    where: { id: courseId },
    include: {
      modules: {
        include: { lessons: { select: { id: true } } },
      },
    },
  });

  if (!course || !enrollment) return null;

  const lessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
  const progresses = await db.lessonProgress.findMany({
    where: { userId, lessonId: { in: lessonIds }, completed: true },
  });

  const completedCount = progresses.length;
  const totalCount = lessonIds.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return { progressPercent, completedCount, totalCount, enrollment };
}
