import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyMelapaysWebhook } from '@/modules/commerce/infra/payment-gateways/melapays';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  let rawBody = '';
  try {
    rawBody = await request.text();
    const signature = request.headers.get('x-melapays-signature');

    // Verify webhook signature
    const valid = await verifyMelapaysWebhook(rawBody, signature);
    if (!valid) {
      logger.warn('Melapays webhook: invalid signature');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const body = JSON.parse(rawBody);
    const { event, data } = body;

    logger.info('Melapays webhook received', { event, ref: data?.reference });

    // payment.completed or charge.success
    const isSuccess =
      event === 'payment.completed' ||
      event === 'charge.success' ||
      (data?.status && ['COMPLETED', 'SUCCESS', 'success'].includes(data.status));

    if (isSuccess) {
      const txRef: string = data?.reference || data?.tx_ref || data?.order_reference;
      const transactionId: string = data?.transaction_id || data?.melapays_transfer_id || txRef;

      if (txRef) {
        const order = await db.order.findUnique({ where: { txRef } }).catch(() => null);

        if (order && order.status === 'pending') {
          await db.$transaction(async (tx) => {
            // Mark order paid
            await tx.order.update({ where: { txRef }, data: { status: 'paid' } });

            // Upsert payment record
            await tx.payment.upsert({
              where: { orderId: order.id },
              create: {
                orderId: order.id,
                provider: 'melapays',
                providerRef: transactionId,
                rawPayload: body,
                status: 'verified',
                verifiedAt: new Date(),
              },
              update: {
                status: 'verified',
                verifiedAt: new Date(),
                rawPayload: body,
                providerRef: transactionId,
              },
            });

            // Activate enrollment
            await tx.enrollment.upsert({
              where: {
                userId_courseId: { userId: order.userId, courseId: order.courseId },
              },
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

          logger.info('Melapays: enrollment activated', { txRef, userId: order.userId });
        } else if (order && order.status !== 'pending') {
          logger.info('Melapays: order already processed, skipping', { txRef, status: order.status });
        } else {
          logger.warn('Melapays: order not found', { txRef });
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    logger.error('Melapays webhook error', { error: error.message, body: rawBody.slice(0, 500) });
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
