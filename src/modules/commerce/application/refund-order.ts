'use server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { ForbiddenError, NotFoundError } from '@/lib/errors';

export async function refundOrder(orderId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');
  const role = (session.user as { role?: string }).role;
  if (role !== 'admin') throw new ForbiddenError('Admin permission required');

  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order) throw new NotFoundError('Order not found');

  await db.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: orderId },
      data: { status: 'refunded' },
    });

    await tx.enrollment.updateMany({
      where: { orderId },
      data: { status: 'revoked' },
    });
  });

  return { success: true };
}
