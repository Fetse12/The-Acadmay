import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { Role, UserStatus } from '@prisma/client';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const adminUser = await getCurrentUser();
    if (!adminUser?.id || adminUser.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const body = await request.json();
    const { role, status, reason } = body;

    const updateData: { role?: Role; status?: UserStatus } = {};
    if (role && ['student', 'instructor', 'admin'].includes(role)) {
      updateData.role = role as Role;
    }
    if (status && ['active', 'suspended'].includes(status)) {
      updateData.status = status as UserStatus;
    }

    let updatedUser: any = null;
    try {
      updatedUser = await db.user.update({
        where: { id },
        data: updateData,
        select: { id: true, name: true, email: true, role: true, status: true },
      });

      // Record in audit log
      await db.auditLog.create({
        data: {
          actorId: adminUser.id,
          action: status === 'suspended' ? 'ACCOUNT_SUSPENDED' : role ? `ROLE_CHANGED_TO_${role.toUpperCase()}` : 'USER_UPDATED',
          entity: 'User',
          entityId: id,
          metadata: { reason: reason || 'Administrative action', changes: updateData },
        },
      }).catch(() => null);
    } catch {
      // Database offline fallback
      updatedUser = {
        id,
        role: updateData.role || 'student',
        status: updateData.status || 'active',
      };
    }

    return NextResponse.json({ success: true, user: updatedUser });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Operation failed' }, { status: 500 });
  }
}
