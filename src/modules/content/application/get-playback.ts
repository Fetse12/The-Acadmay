import { auth } from '@/lib/auth';
import { ForbiddenError, NotFoundError, UnauthorizedError } from '@/lib/errors';
import { resolveLessonAccess } from '@/modules/learning/application/resolve-lesson-access';
import { getVideoPlaybackInfo } from '../infra/video-providers';

export async function getPlayback(lessonId: string) {
  const session = await auth();
  const user = session?.user?.id
    ? {
        id: session.user.id,
        role: (session.user as { role?: string }).role ?? 'student',
        status: (session.user as { status?: string }).status ?? 'active',
      }
    : null;

  const resolved = await resolveLessonAccess(lessonId, user);
  if (!resolved.decision.allowed) {
    if (resolved.decision.status === 401) throw new UnauthorizedError('Sign in required');
    if (resolved.decision.status === 404) throw new NotFoundError('Lesson not found');
    throw new ForbiddenError(resolved.decision.reason);
  }

  const lesson = resolved.lesson;
  if (!lesson) throw new NotFoundError('Lesson not found');

  const progress = user
    ? await import('@/lib/db').then(({ db }) =>
        db.lessonProgress.findUnique({
          where: { userId_lessonId: { userId: user.id, lessonId } },
        }),
      )
    : null;

  if (lesson.type !== 'video' || !lesson.videoRef) {
    return {
      type: lesson.type,
      content: lesson.content,
      resumePositionSeconds: progress?.lastPositionSeconds ?? 0,
    };
  }

  const playback = await getVideoPlaybackInfo(lesson.videoProvider ?? 'youtube', lesson.videoRef);
  return {
    type: lesson.type,
    playback,
    durationSeconds: lesson.durationSeconds,
    resumePositionSeconds: progress?.lastPositionSeconds ?? 0,
  };
}
