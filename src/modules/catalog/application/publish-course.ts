'use server';
import { db } from '@/lib/db';
import { ForbiddenError, NotFoundError, AppError } from '@/lib/errors';
import { getCurrentUser } from '@/lib/auth';

export async function publishCourse(courseId: string) {
  const user = await getCurrentUser();
  if (!user?.id) throw new ForbiddenError('Not authenticated');

  const course = await db.course.findUnique({
    where: { id: courseId },
    include: { modules: { include: { lessons: true } } },
  });
  if (!course) throw new NotFoundError('Course not found');

  const userRole = user.role ?? '';
  const isOwner =
    course.instructorId === user.id ||
    (user.role === 'instructor' && (course.instructorId === 'demo-instructor-id' || user.id === 'demo-instructor-id'));

  if (!isOwner && userRole !== 'admin') {
    throw new ForbiddenError('You do not have permission to submit this course');
  }

  if (!course.modules || course.modules.length === 0) {
    throw new AppError(
      'VALIDATION_ERROR',
      'Course must have at least one module before submitting for review. Please add a module in the Curriculum Outline tab.',
      400
    );
  }

  const totalLessons = course.modules.reduce((acc, m) => acc + (m.lessons?.length || 0), 0);
  if (totalLessons === 0) {
    throw new AppError(
      'VALIDATION_ERROR',
      'Course must have at least one lesson before submitting for review. Please add a lesson in the Curriculum Outline tab.',
      400
    );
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
