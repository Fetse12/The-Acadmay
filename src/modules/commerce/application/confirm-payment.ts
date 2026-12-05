import { db } from '@/lib/db';
import { NotFoundError } from '@/lib/errors';
import { sendPaymentReceiptEmail, sendEnrollmentConfirmationEmail } from '@/modules/notifications';
import { formatMoney } from '@/lib/utils';

export async function confirmPayment(
  txRef: string,
  rawPayload: Record<string, unknown>,
  provider = 'melapays',
) {
  const order = await db.order.findUnique({
    where: { txRef },
    include: { course: true, user: true },
  });

  if (!order) throw new NotFoundError('Order not found');
  if (order.status === 'paid') return { success: true, order };

  await db.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: order.id },
      data: { status: 'paid' },
    });

    await tx.payment.upsert({
      where: { orderId: order.id },
      create: {
        orderId: order.id,
        provider,
        rawPayload: rawPayload as any,
        status: 'verified',
        verifiedAt: new Date(),
      },
      update: {
        status: 'verified',
        verifiedAt: new Date(),
        rawPayload: rawPayload as any,
      },
    });

    await tx.enrollment.upsert({
      where: { userId_courseId: { userId: order.userId, courseId: order.courseId } },
      create: {
        userId: order.userId,
        courseId: order.courseId,
        status: 'active',
        source: 'purchase',
        orderId: order.id,
      },
      update: { status: 'active' },
    });
  });

  await sendPaymentReceiptEmail(
    order.user.email,
    order.user.name,
    order.course.title,
    formatMoney(order.amountMinor, order.currency),
    order.txRef,
  );

  await sendEnrollmentConfirmationEmail(
    order.user.email,
    order.user.name,
    order.course.title,
    order.course.slug,
  );

  return { success: true, orderId: order.id };
}
