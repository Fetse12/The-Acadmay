'use server';
import { db } from '@/lib/db';
import { NotFoundError, AppError } from '@/lib/errors';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { sendPasswordResetEmail } from '@/modules/notifications';

export async function requestPasswordReset(email: string) {
  const user = await db.user.findUnique({ where: { email } });
  if (!user) return { success: true }; // Don't reveal if email exists

  const token = nanoid(64);
  const expiresAt = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 hour

  await db.passwordReset.create({
    data: { userId: user.id, token, expiresAt },
  });

  await sendPasswordResetEmail(user.email, user.name, token);
  return { success: true };
}

const resetSchema = z.object({
  token: z.string(),
  password: z.string().min(8).max(128),
});

export async function resetPassword(input: unknown) {
  const parsed = resetSchema.safeParse(input);
  if (!parsed.success) throw new AppError('VALIDATION_ERROR', 'Invalid input', 400);

  const record = await db.passwordReset.findUnique({ where: { token: parsed.data.token } });
  if (!record) throw new NotFoundError('Invalid or expired token');
  if (record.expiresAt < new Date()) throw new AppError('TOKEN_EXPIRED', 'Token has expired', 400);
  if (record.usedAt) throw new AppError('TOKEN_USED', 'Token already used', 400);

  const argon2 = await import('argon2');
  const passwordHash = await argon2.hash(parsed.data.password);

  await db.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    });
    await tx.passwordReset.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    });
  });

  return { success: true };
}
