'use server';
import { db } from '@/lib/db';
import { ForbiddenError, NotFoundError, ValidationError } from '@/lib/errors';
import { auth } from '@/lib/auth';
import { z } from 'zod';
import { slugify } from '@/lib/utils';

const courseSchema = z.object({
  title: z.string().min(5).max(200),
  subtitle: z.string().max(300).optional(),
  description: z.string().min(20),
  language: z.string().default('en'),
  level: z.enum(['beginner', 'intermediate', 'advanced']).default('beginner'),
  priceMinor: z.number().int().min(0).default(0),
  currency: z.string().default('ETB'),
  categoryIds: z.array(z.string()).optional(),
});

export async function createCourse(input: unknown) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');
  if (!['instructor', 'admin'].includes((session.user as { role?: string }).role ?? '')) {
    throw new ForbiddenError('Only instructors can create courses');
  }

  const parsed = courseSchema.safeParse(input);
  if (!parsed.success) {
    throw new ValidationError('Invalid input', parsed.error.flatten().fieldErrors as Record<string, string[]>);
  }

  const slug = slugify(parsed.data.title) + '-' + Date.now().toString(36);

  const course = await db.course.create({
    data: {
      instructorId: session.user.id,
      slug,
      title: parsed.data.title,
      subtitle: parsed.data.subtitle,
      description: parsed.data.description,
      language: parsed.data.language,
      level: parsed.data.level,
      priceMinor: parsed.data.priceMinor,
      currency: parsed.data.currency,
      categories: parsed.data.categoryIds
        ? { create: parsed.data.categoryIds.map((id) => ({ categoryId: id })) }
        : undefined,
    },
  });

  return { success: true, course };
}

export async function updateCourse(courseId: string, input: unknown) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  const course = await db.course.findUnique({ where: { id: courseId } });
  if (!course) throw new NotFoundError('Course not found');

  const userRole = (session.user as { role?: string }).role ?? '';
  if (course.instructorId !== session.user.id && userRole !== 'admin') {
    throw new ForbiddenError('Not your course');
  }

  const parsed = courseSchema.partial().safeParse(input);
  if (!parsed.success) {
    throw new ValidationError('Invalid input', parsed.error.flatten().fieldErrors as Record<string, string[]>);
  }

  const updated = await db.course.update({
    where: { id: courseId },
    data: parsed.data,
  });

  return { success: true, course: updated };
}
