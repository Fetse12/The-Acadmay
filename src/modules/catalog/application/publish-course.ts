'use server';
import { db } from '@/lib/db';
import { ForbiddenError, NotFoundError, AppError } from '@/lib/errors';
import { auth } from '@/lib/auth';

export async function publishCourse(courseId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  const course = await db.course.findUnique({
    where: { id: courseId },
    include: { modules: { include: { lessons: true } } },
  });
  if (!course) throw new NotFoundError('Course not found');

  const userRole = (session.user as { role?: string }).role ?? '';
  if (course.instructorId !== session.user.id && userRole !== 'admin') {
    throw new ForbiddenError('Not your course');
  }

  if (course.modules.length === 0) {
    throw new AppError('VALIDATION_ERROR', 'Course must have at least one module', 400);
  }
  if (course.modules.every((m) => m.lessons.length === 0)) {
    throw new AppError('VALIDATION_ERROR', 'Course must have at least one lesson', 400);
  }

  const updated = await db.course.update({
    where: { id: courseId },
    data: {
      status: userRole === 'admin' ? 'published' : 'in_review',
      publishedAt: userRole === 'admin' ? new Date() : undefined,
    },
  });

  return { success: true, course: updated };
}
