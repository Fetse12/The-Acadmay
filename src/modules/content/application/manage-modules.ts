'use server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { ForbiddenError, NotFoundError } from '@/lib/errors';

export async function createModule(courseId: string, title: string) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  const course = await db.course.findUnique({ where: { id: courseId } });
  if (!course) throw new NotFoundError('Course not found');

  const count = await db.module.count({ where: { courseId } });
  return db.module.create({
    data: {
      courseId,
      title,
      position: count,
    },
  });
}

export async function updateModule(moduleId: string, title: string) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  return db.module.update({
    where: { id: moduleId },
    data: { title },
  });
}

export async function deleteModule(moduleId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  return db.module.delete({ where: { id: moduleId } });
}
