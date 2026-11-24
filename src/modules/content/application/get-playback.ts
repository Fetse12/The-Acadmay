import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { ForbiddenError, NotFoundError } from '@/lib/errors';
import { getVideoPlaybackInfo } from '../infra/video-providers';

export async function getPlayback(lessonId: string) {
  const session = await auth();
  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    include: { module: { include: { course: true } } },
  });

  if (!lesson) throw new NotFoundError('Lesson not found');

  if (!lesson.isPreview) {
    if (!session?.user?.id) throw new ForbiddenError('Login required');
    const role = (session.user as { role?: string }).role;
    if (role !== 'admin' && lesson.module.course.instructorId !== session.user.id) {
      const enrollment = await db.enrollment.findUnique({
        where: { userId_courseId: { userId: session.user.id, courseId: lesson.module.courseId } },
      });
      if (!enrollment || enrollment.status !== 'active') {
        throw new ForbiddenError('Active enrollment required');
      }
    }
  }

  if (lesson.type !== 'video' || !lesson.videoRef) {
    return { type: lesson.type, content: lesson.content };
  }

  const playback = await getVideoPlaybackInfo(lesson.videoProvider ?? 'youtube', lesson.videoRef);
  return {
    type: lesson.type,
    playback,
    durationSeconds: lesson.durationSeconds,
  };
}
