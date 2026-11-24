'use server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { ForbiddenError } from '@/lib/errors';

export async function getSetting(key: string): Promise<string | null> {
  const setting = await db.setting.findUnique({ where: { key } });
  return setting?.value ?? null;
}

export async function setSetting(key: string, value: string) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');
  const role = (session.user as { role?: string }).role;
  if (role !== 'admin') throw new ForbiddenError('Admin permission required');

  return db.setting.upsert({
    where: { key },
    create: { key, value },
    update: { value },
  });
}
