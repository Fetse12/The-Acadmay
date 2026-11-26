import { NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'crypto';
import { db } from '@/lib/db';
import { logger } from '@/lib/logger';
import { fulfillPaidOrder } from '@/modules/commerce/infra/payment-gateways/melapays';

function signatureMatches(rawBody: string, signature: string, secret: string): boolean {
  const expected = createHmac('sha256', secret).update(rawBody).digest('hex');
  const given = signature.replace(/^sha256=/i, '');
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  try {
    const webhookSecret = process.env.CHAPA_WEBHOOK_SECRET;
    const signature = request.headers.get('x-chapa-signature');
    if (webhookSecret) {
      if (!signature || !signatureMatches(rawBody, signature, webhookSecret)) {
        return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
      }
    }

    const body = JSON.parse(rawBody);
    const data = body?.data ?? body;
    const event = String(body?.event || '');
    logger.info('Chapa webhook received', { event });

    const txRef: string | undefined = data?.tx_ref || body?.tx_ref;
    const status = String(data?.status || '').toLowerCase();
    if (event === 'charge.success' && status === 'success' && txRef) {
      await fulfillPaidOrder({
        txRef,
        provider: 'chapa',
        providerRef: data?.chapa_transfer_id || txRef,
        rawPayload: body,
        paidAmount: data?.amount,
        paidCurrency: data?.currency,
      });
    }

    if (txRef && ['failed', 'cancelled'].includes(status)) {
      await db.order.updateMany({
        where: { txRef, status: 'pending' },
        data: { status: 'failed' },
      });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    logger.error('Chapa webhook error', { error });
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
