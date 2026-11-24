import { db } from '@/lib/db';

export const progressRepository = {
  findUserProgress(userId: string, lessonId: string) {
    return db.lessonProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    });
  },
  listCourseProgress(userId: string, lessonIds: string[]) {
    return db.lessonProgress.findMany({
      where: { userId, lessonId: { in: lessonIds } },
    });
  },
};
