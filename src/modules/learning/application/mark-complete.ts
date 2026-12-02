'use server';
import { db } from '@/lib/db';
import { ForbiddenError } from '@/lib/errors';
import { getCurrentUser } from '@/lib/auth';

export async function markLessonComplete(lessonId: string) {
  const user = await getCurrentUser();
  if (!user?.id) throw new ForbiddenError('Not authenticated');

  const progress = await db.lessonProgress.upsert({
    where: { userId_lessonId: { userId: user.id, lessonId } },
    create: {
      userId: user.id,
      lessonId,
      completed: true,
      watchedPercent: 100,
      completedAt: new Date(),
    },
    update: {
      completed: true,
      watchedPercent: 100,
      completedAt: new Date(),
    },
  });

  // Update enrollment progress
  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    include: { module: { include: { course: { include: { modules: { include: { lessons: { select: { id: true } } } } } } } } },
  });

  if (lesson) {
    const courseId = lesson.module.courseId;
    const allLessonIds = lesson.module.course.modules.flatMap((m) => m.lessons.map((l) => l.id));
    const completedCount = await db.lessonProgress.count({
      where: { userId: user.id, lessonId: { in: allLessonIds }, completed: true },
    });
    const progressPercent = allLessonIds.length > 0 ? Math.round((completedCount / allLessonIds.length) * 100) : 0;

    await db.enrollment.updateMany({
      where: { userId: user.id, courseId },
      data: {
        progressPercent,
        completedAt: progressPercent === 100 ? new Date() : null,
        status: progressPercent === 100 ? 'completed' : 'active',
      },
    });
  }

  return { success: true, progress };
}
