'use server';
import { db } from '@/lib/db';
import { ConflictError, ValidationError } from '@/lib/errors';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { sendVerificationEmail } from '@/modules/notifications';

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

export async function registerUser(input: unknown) {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    throw new ValidationError('Invalid input', parsed.error.flatten().fieldErrors as Record<string, string[]>);
  }

  const existing = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) throw new ConflictError('Email already registered');

  const argon2 = await import('argon2');
  const passwordHash = await argon2.hash(parsed.data.password);
  const token = nanoid(64);
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

  const user = await db.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash,
        role: 'student',
        status: 'active',
      },
    });

    await tx.verificationToken.create({
      data: {
        identifier: created.email,
        token,
        expires: expiresAt,
      },
    });

    return created;
  });

  await sendVerificationEmail(user.email, user.name, token);

  return { success: true, userId: user.id };
}
