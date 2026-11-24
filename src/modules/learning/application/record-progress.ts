'use server';
import { db } from '@/lib/db';
import { ForbiddenError } from '@/lib/errors';
import { auth } from '@/lib/auth';

export async function recordProgress(
  lessonId: string,
  data: { lastPositionSeconds?: number; watchedPercent?: number },
) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  const progress = await db.lessonProgress.upsert({
    where: { userId_lessonId: { userId: session.user.id, lessonId } },
    create: {
      userId: session.user.id,
      lessonId,
      lastPositionSeconds: data.lastPositionSeconds ?? 0,
      watchedPercent: data.watchedPercent ?? 0,
    },
    update: {
      lastPositionSeconds: data.lastPositionSeconds,
      watchedPercent: data.watchedPercent,
    },
  });

  return progress;
}
