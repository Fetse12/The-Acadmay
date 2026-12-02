'use server';
import { db } from '@/lib/db';
import { ForbiddenError } from '@/lib/errors';
import { getCurrentUser } from '@/lib/auth';

export async function recordProgress(
  lessonId: string,
  data: { lastPositionSeconds?: number; watchedPercent?: number; completed?: boolean },
) {
  const user = await getCurrentUser();
  if (!user?.id) throw new ForbiddenError('Not authenticated');

  const progress = await db.lessonProgress.upsert({
    where: { userId_lessonId: { userId: user.id, lessonId } },
    create: {
      userId: user.id,
      lessonId,
      lastPositionSeconds: data.lastPositionSeconds ?? 0,
      watchedPercent: data.watchedPercent ?? 0,
      completed: data.completed ?? false,
      completedAt: data.completed ? new Date() : null,
    },
    update: {
      ...(data.lastPositionSeconds !== undefined ? { lastPositionSeconds: data.lastPositionSeconds } : {}),
      ...(data.watchedPercent !== undefined ? { watchedPercent: data.watchedPercent } : {}),
      ...(typeof data.completed === 'boolean'
        ? { completed: data.completed, completedAt: data.completed ? new Date() : null }
        : {}),
    },
  });

  return progress;
}
