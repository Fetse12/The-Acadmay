'use server';
import { db } from '@/lib/db';
import { ForbiddenError, NotFoundError, UnauthorizedError } from '@/lib/errors';
import { getCurrentUser } from '@/lib/auth';
import { resolveLessonAccess } from './resolve-lesson-access';
import { recomputeCourseProgress } from './recompute-progress';

export async function recordProgress(
  lessonId: string,
  data: { lastPositionSeconds?: number; watchedPercent?: number; completed?: boolean },
) {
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

  const watched = data.watchedPercent !== undefined ? Math.max(0, Math.min(100, Math.round(data.watchedPercent))) : undefined;
  const contentDone =
    typeof data.completed === 'boolean'
      ? data.completed
      : watched !== undefined && watched >= 90
      ? true
      : undefined;

  const progress = await db.lessonProgress.upsert({
    where: { userId_lessonId: { userId: user.id, lessonId } },
    create: {
      userId: user.id,
      lessonId,
      lastPositionSeconds: Math.max(0, Math.round(data.lastPositionSeconds ?? 0)),
      watchedPercent: watched ?? 0,
      contentFinished: contentDone ?? false,
      completed: data.completed ?? false,
      completedAt: data.completed ? new Date() : null,
    },
    update: {
      ...(data.lastPositionSeconds !== undefined
        ? { lastPositionSeconds: Math.max(0, Math.round(data.lastPositionSeconds)) }
        : {}),
      ...(watched !== undefined ? { watchedPercent: watched } : {}),
      ...(contentDone !== undefined ? { contentFinished: contentDone } : {}),
      ...(typeof data.completed === 'boolean'
        ? { completed: data.completed, completedAt: data.completed ? new Date() : null }
        : {}),
    },
  });

  if (contentDone !== undefined) {
    await recomputeCourseProgress(user.id, resolved.course!.id);
  }

  return progress;
}
