'use server';
import { db } from '@/lib/db';
import { ForbiddenError, NotFoundError, UnauthorizedError } from '@/lib/errors';
import { getCurrentUser } from '@/lib/auth';
import { resolveLessonAccess } from './resolve-lesson-access';
import { recomputeCourseProgress } from './recompute-progress';

export async function markLessonComplete(lessonId: string, completed = true) {
  const user = await getCurrentUser();
  if (!user?.id) throw new UnauthorizedError('Not authenticated');

  const resolved = await resolveLessonAccess(lessonId, {
    id: user.id,
    role: user.role || 'student',
    status: user.status || 'active',
  });

  if (!resolved.decision.allowed) {
    if (resolved.decision.status === 404) throw new NotFoundError('Lesson not found');
    if (resolved.decision.status === 401) throw new UnauthorizedError('Sign in required');
    throw new ForbiddenError(resolved.decision.reason);
  }

  const courseId = resolved.course!.id;

  const progress = await db.lessonProgress.upsert({
    where: { userId_lessonId: { userId: user.id, lessonId } },
    create: {
      userId: user.id,
      lessonId,
      contentFinished: completed,
      completed,
      watchedPercent: completed ? 100 : 0,
      completedAt: completed ? new Date() : null,
    },
    update: {
      contentFinished: completed,
      completed,
      ...(completed ? { watchedPercent: 100 } : {}),
      completedAt: completed ? new Date() : null,
    },
  });

  const summary = await recomputeCourseProgress(user.id, courseId);

  const certificate = summary?.completed
    ? await db.certificate.findUnique({
        where: { userId_courseId: { userId: user.id, courseId } },
        select: { code: true },
      })
    : null;

  return {
    success: true,
    progress,
    progressPercent: summary?.progressPercent ?? 0,
    courseCompleted: Boolean(summary?.completed),
    certificateCode: certificate?.code ?? null,
  };
}
