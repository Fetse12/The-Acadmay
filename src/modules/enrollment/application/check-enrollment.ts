import { db } from '@/lib/db';

export async function checkEnrollment(userId: string, courseId: string) {
  const enrollment = await db.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });
  return {
    enrolled: enrollment?.status === 'active' || enrollment?.status === 'completed',
    enrollment,
  };
}
