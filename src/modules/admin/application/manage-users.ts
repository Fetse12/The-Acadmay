'use server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { ForbiddenError, NotFoundError } from '@/lib/errors';
import { UserStatus, Role } from '@prisma/client';
import { recordAuditLog } from './audit-log';

export async function setUserStatus(userId: string, status: UserStatus) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');
  const role = (session.user as { role?: string }).role;
  if (role !== 'admin') throw new ForbiddenError('Admin permission required');

  const user = await db.user.update({
    where: { id: userId },
    data: { status },
  });

  await recordAuditLog({
    actorId: session.user.id,
    action: `USER_STATUS_${status.toUpperCase()}`,
    entity: 'User',
    entityId: userId,
  });

  return { success: true, user };
}

export async function setUserRole(userId: string, newRole: Role) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');
  const role = (session.user as { role?: string }).role;
  if (role !== 'admin') throw new ForbiddenError('Admin permission required');

  const user = await db.user.update({
    where: { id: userId },
    data: { role: newRole },
  });

  await recordAuditLog({
    actorId: session.user.id,
    action: `USER_ROLE_${newRole.toUpperCase()}`,
    entity: 'User',
    entityId: userId,
  });

  return { success: true, user };
}
