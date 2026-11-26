import { NextResponse } from 'next/server';
import {
  verifyMelapaysWebhook,
  fulfillPaidOrder,
  verifyMelapaysPayment,
} from '@/modules/commerce/infra/payment-gateways/melapays';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  let rawBody = '';
  try {
    rawBody = await request.text();
    const signature =
      request.headers.get('x-melapays-signature') ||
      request.headers.get('x-signature');

    const valid = await verifyMelapaysWebhook(rawBody, signature);
    if (!valid) {
      logger.warn('Melapays webhook: invalid signature');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const body = JSON.parse(rawBody);
    const data = body?.data ?? body;
    const event = String(body?.event || '').toLowerCase();
    const status = String(data?.status || body?.status || '').toLowerCase();

    const txRef: string | undefined =
      data?.tx_ref ||
      data?.reference ||
      data?.order_reference ||
      body?.tx_ref ||
      body?.reference;

    const providerRef: string =
      data?.mela_reference ||
      data?.transaction_id ||
      data?.melapays_transfer_id ||
      txRef ||
      'melapays';

    logger.info('Melapays webhook received', { event, status, txRef });

    const isSuccess =
      ['payment.completed', 'payment.paid', 'charge.success'].includes(event) ||
      ['paid', 'completed', 'success', 'succeeded'].includes(status) ||
      Boolean(data?.paid_at);

    if (isSuccess && txRef) {
      let paidAmount = data?.amount ?? body?.amount;
      let paidCurrency = data?.currency ?? body?.currency;
      if (process.env.MELAPAYS_SECRET_KEY) {
        const verified = await verifyMelapaysPayment(txRef);
        if (!verified.paid) {
          logger.warn('Melapays webhook: gateway verify did not confirm payment', { txRef });
          return NextResponse.json({ received: true, ignored: true });
        }
        const verifiedData = verified.raw?.data ?? verified.raw ?? {};
        paidAmount = paidAmount ?? verifiedData.amount;
        paidCurrency = paidCurrency ?? verifiedData.currency;
      }

      const fulfilled = await fulfillPaidOrder({
        txRef,
        provider: 'melapays',
        providerRef,
        rawPayload: body,
        paidAmount,
        paidCurrency,
      });

      if (fulfilled) {
        logger.info('Melapays webhook: order paid & enrollment activated', {
          txRef,
          userId: fulfilled.order.userId,
        });
      } else {
        logger.warn('Melapays webhook: order not found in DB', { txRef });
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    logger.error('Melapays webhook error', {
      error: error.message,
      body: rawBody.slice(0, 500),
    });
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
