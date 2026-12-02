'use server';
import { db } from '@/lib/db';
import { ForbiddenError, NotFoundError, ValidationError } from '@/lib/errors';
import { getCurrentUser } from '@/lib/auth';
import { z } from 'zod';

const updateCourseSchema = z.object({
  title: z.string().min(5).max(200).optional(),
  subtitle: z.string().max(300).nullable().optional(),
  description: z.string().min(20).optional(),
  language: z.string().optional(),
  level: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  priceMinor: z.number().int().min(0).optional(),
  currency: z.string().optional(),
  thumbnailUrl: z.string().nullable().optional(),
  outcomes: z.array(z.string()).optional(),
  prerequisites: z.array(z.string()).optional(),
});

export async function updateCourse(courseId: string, input: unknown) {
  const user = await getCurrentUser();
  if (!user?.id) throw new ForbiddenError('Not authenticated');

  const course = await db.course.findUnique({ where: { id: courseId } });
  if (!course) throw new NotFoundError('Course not found');

  const userRole = user.role ?? '';
  if (course.instructorId !== user.id && userRole !== 'admin') {
    throw new ForbiddenError('Not your course');
  }

  const parsed = updateCourseSchema.safeParse(input);
  if (!parsed.success) {
    throw new ValidationError(
      'Invalid input',
      parsed.error.flatten().fieldErrors as Record<string, string[]>,
    );
  }

  const updated = await db.course.update({
    where: { id: courseId },
    data: parsed.data,
  });

  return { success: true, course: updated };
}
