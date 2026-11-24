'use server';
import { db } from '@/lib/db';
import { NotFoundError, ForbiddenError, ValidationError } from '@/lib/errors';
import { auth } from '@/lib/auth';
import { z } from 'zod';

const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  bio: z.string().max(500).optional(),
  locale: z.enum(['en', 'am']).optional(),
});

export async function updateProfile(input: unknown) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  const parsed = updateProfileSchema.safeParse(input);
  if (!parsed.success) {
    throw new ValidationError('Invalid input', parsed.error.flatten().fieldErrors as Record<string, string[]>);
  }

  const user = await db.user.findUnique({ where: { id: session.user.id } });
  if (!user) throw new NotFoundError('User not found');

  const updated = await db.user.update({
    where: { id: session.user.id },
    data: parsed.data,
  });

  return { success: true, user: updated };
}
