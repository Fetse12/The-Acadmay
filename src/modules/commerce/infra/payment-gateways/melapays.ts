import { db } from '@/lib/db';
import { paymentAmountDecision } from '@/modules/commerce/domain/checkout-rules';

const MELAPAYS_BASE = 'https://melapays.com';

export async function initializeMelapaysPayment(params: {
  amount: number; // amount in minor units (cents / santim)
  currency: string; // 'ETB'
  txRef: string;
  callbackUrl: string; // webhook URL
  returnUrl: string;
  baseUrl?: string;
}) {
  const secretKey = process.env.MELAPAYS_SECRET_KEY;

  if (!secretKey) {
    const base = params.baseUrl || process.env.NEXTAUTH_URL || process.env.APP_URL || 'http://localhost:3000';
    return {
      checkoutUrl: `${base}/mock-checkout?tx_ref=${params.txRef}&gateway=melapays`,
      mock: true,
    };
  }

  const response = await fetch(`${MELAPAYS_BASE}/api/v1/payment/initialize`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      amount: (params.amount / 100).toString(), // convert santim -> birr
      currency: params.currency,
      tx_ref: params.txRef,
      callback_url: params.callbackUrl,
      return_url: params.returnUrl,
      session_expired: 86400, // 24 hours
    }),
  });

  const data = await response.json();

  const isSuccess = data.success === true || data.status === 'success';
  if (!isSuccess) {
    throw new Error(data.message || 'Melapays initialization failed');
  }

  const checkoutUrl: string =
    data.data?.checkout_url || data.data?.payment_url || data.checkout_url || data.payment_url;

  if (!checkoutUrl) {
    throw new Error('Melapays did not return a checkout URL');
  }

  return { checkoutUrl, mock: false };
}

/** Query Melapays verify endpoint directly for authoritative transaction state */
export async function verifyMelapaysPayment(txRef: string): Promise<{
  paid: boolean;
  status: string;
  melaReference?: string | null;
  raw?: any;
}> {
  const secretKey = process.env.MELAPAYS_SECRET_KEY;
  if (!secretKey) {
    return { paid: false, status: 'pending' };
  }

  try {
    const response = await fetch(
      `${MELAPAYS_BASE}/api/v1/payment/verify/${encodeURIComponent(txRef)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${secretKey}`,
          Accept: 'application/json',
        },
        cache: 'no-store',
      }
    );

    if (!response.ok) {
      return { paid: false, status: 'pending' };
    }

    const body = await response.json();
    const data = body?.data ?? body;
    const status = String(data?.status || 'pending').toLowerCase();
    const paid =
      ['paid', 'completed', 'success', 'succeeded'].includes(status) ||
      Boolean(data?.paid_at);

    return {
      paid,
      status,
      melaReference: data?.mela_reference || data?.transaction_id || null,
      raw: body,
    };
  } catch {
    return { paid: false, status: 'error' };
  }
}

/** Verify an HMAC-SHA256 webhook signature from Melapays */
export async function verifyMelapaysWebhook(
  rawBody: string,
  signature: string | null
): Promise<boolean> {
  const secret = process.env.MELAPAYS_WEBHOOK_SECRET;
  if (!secret) return true; // No webhook secret configured
  if (!signature) return false;

  const encoder = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const sigBuffer = await crypto.subtle.sign('HMAC', cryptoKey, encoder.encode(rawBody));
  const expected = Buffer.from(sigBuffer).toString('hex');

  return expected === signature || expected === signature.replace(/^sha256=/i, '');
}

/** Idempotently mark order paid, verify payment, and activate student enrollment */
export async function fulfillPaidOrder(params: {
  txRef: string;
  provider?: string;
  providerRef?: string | null;
  rawPayload?: any;
  paidAmount?: number | string | null;
  paidCurrency?: string | null;
}) {
  const order = await db.order.findUnique({
    where: { txRef: params.txRef },
    include: {
      course: {
        include: {
          modules: {
            orderBy: { position: 'asc' },
            include: { lessons: { orderBy: { position: 'asc' }, select: { id: true } } },
          },
        },
      },
    },
  });

  if (!order) return null;

  const firstLessonId = order.course?.modules?.[0]?.lessons?.[0]?.id || 'lesson-1';
  const summary: {
    order: typeof order;
    courseSlug?: string;
    firstLessonId?: string;
    alreadyPaid?: boolean;
    flagged?: boolean;
  } = {
    order,
    courseSlug: order.course?.slug,
    firstLessonId,
    flagged: false,
  };

  if (order.status === 'paid') return { ...summary, alreadyPaid: true };
  if (order.status !== 'pending') return { ...summary, flagged: true };

  const amountDecision = paymentAmountDecision({
    orderAmountMinor: order.amountMinor,
    orderCurrency: order.currency,
    paidAmount: params.paidAmount,
    paidCurrency: params.paidCurrency,
  });
  if (amountDecision === 'mismatch') {
    await db.order.update({
      where: { id: order.id },
      data: {
        flaggedForReview: true,
        flagReason: 'Payment amount or currency does not match the order',
      },
    });
    return { ...summary, flagged: true };
  }

  await db.$transaction(async (tx) => {
    const marked = await tx.order.updateMany({
      where: { id: order.id, status: 'pending' },
      data: { status: 'paid' },
    });
    if (marked.count === 0) return;

    await tx.payment.upsert({
      where: { orderId: order.id },
      create: {
        orderId: order.id,
        provider: params.provider || 'melapays',
        providerRef: params.providerRef || params.txRef,
        rawPayload: params.rawPayload || { verifiedVia: 'melapays' },
        status: 'verified',
        verifiedAt: new Date(),
      },
      update: {
        status: 'verified',
        verifiedAt: new Date(),
        ...(params.providerRef ? { providerRef: params.providerRef } : {}),
        ...(params.rawPayload ? { rawPayload: params.rawPayload } : {}),
      },
    });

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
        progressPercent: 0,
      },
      update: {
        status: 'active',
        orderId: order.id,
      },
    });
  });

  return summary;
}
