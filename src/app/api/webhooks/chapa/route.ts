import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { toApiError } from '@/lib/errors';
import { logger } from '@/lib/logger';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const webhookSecret = process.env.CHAPA_WEBHOOK_SECRET;

    if (webhookSecret) {
      const signature = request.headers.get('x-chapa-signature');
      if (!signature) {
        return NextResponse.json({ error: 'Missing signature' }, { status: 401 });
      }
    }

    const { event, data } = body;
    logger.info('Chapa webhook received', { event });

    if (event === 'charge.success') {
      const { tx_ref, status } = data;
      if (status === 'success' && tx_ref) {
        const order = await db.order.findUnique({ where: { txRef: tx_ref } });
        if (order && order.status === 'pending') {
          await db.$transaction(async (tx) => {
            await tx.order.update({ where: { txRef: tx_ref }, data: { status: 'paid' } });
            await tx.payment.upsert({
              where: { orderId: order.id },
              create: {
                orderId: order.id,
                provider: 'chapa',
                providerRef: data.chapa_transfer_id,
                rawPayload: body,
                status: 'verified',
                verifiedAt: new Date(),
              },
              update: {
                status: 'verified',
                verifiedAt: new Date(),
                rawPayload: body,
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
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    logger.error('Chapa webhook error', { error });
    return NextResponse.json(toApiError(error), { status: 500 });
  }
}
