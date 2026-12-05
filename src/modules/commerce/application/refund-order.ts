'use server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { ForbiddenError, NotFoundError, UnauthorizedError } from '@/lib/errors';

export async function refundOrder(orderId: string) {
  const user = await getCurrentUser();
  if (!user?.id) throw new UnauthorizedError('Not authenticated');
  if (user.role !== 'admin') throw new ForbiddenError('Admin permission required');

  const order = await db.order.findUnique({
    where: { id: orderId },
    include: { course: { select: { slug: true } } },
  });
  if (!order) throw new NotFoundError('Order not found');

  await db.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: orderId },
      data: { status: 'refunded' },
    });

    await tx.enrollment.updateMany({
      where: { orderId },
      data: { status: 'revoked', revokedReason: 'Order refunded by administrator' },
    });

    await tx.auditLog
      .create({
        data: {
          actorId: user.id,
          action: 'ORDER_REFUNDED',
          entity: 'Order',
          entityId: orderId,
          metadata: { txRef: order.txRef, userId: order.userId, courseId: order.courseId },
        },
      })
      .catch(() => null);
  });

  return { success: true, courseSlug: order.course?.slug };
}
