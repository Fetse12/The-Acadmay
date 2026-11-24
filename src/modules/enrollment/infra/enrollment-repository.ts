import { db } from '@/lib/db';

export const enrollmentRepository = {
  findByUserAndCourse(userId: string, courseId: string) {
    return db.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });
  },
  listActiveByUser(userId: string) {
    return db.enrollment.findMany({
      where: { userId, status: { in: ['active', 'completed'] } },
      include: { course: true },
      orderBy: { updatedAt: 'desc' },
    });
  },
};
