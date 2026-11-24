'use server';
import { db } from '@/lib/db';
import { NotFoundError, AppError } from '@/lib/errors';

export async function verifyEmail(token: string) {
  const record = await db.verificationToken.findUnique({ where: { token } });

  if (!record) throw new NotFoundError('Invalid or expired token');
  if (record.expires < new Date()) throw new AppError('TOKEN_EXPIRED', 'Token has expired', 400);

  await db.$transaction(async (tx) => {
    await tx.user.update({
      where: { email: record.identifier },
      data: { emailVerifiedAt: new Date() },
    });
    await tx.verificationToken.delete({ where: { token } });
  });

  return { success: true };
}
