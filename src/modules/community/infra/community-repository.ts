import { db } from '@/lib/db';

export const communityRepository = {
  listCourseReviews(courseId: string) {
    return db.review.findMany({
      where: { courseId, status: 'visible' },
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, name: true, avatarUrl: true } } },
    });
  },
  listLessonThreads(lessonId: string) {
    return db.thread.findMany({
      where: { lessonId },
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
        comments: {
          orderBy: { createdAt: 'asc' },
          include: { user: { select: { id: true, name: true, avatarUrl: true } } },
        },
      },
    });
  },
};
