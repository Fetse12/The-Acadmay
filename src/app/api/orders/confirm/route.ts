import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyMelapaysPayment, fulfillPaidOrder } from '@/modules/commerce/infra/payment-gateways/melapays';

export const dynamic = 'force-dynamic';

/** Return-page poll. The browser does not grant access; only a verified payment does. */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const txRef = body?.txRef as string | undefined;
    if (!txRef) {
      return NextResponse.json({ error: 'txRef is required' }, { status: 400 });
    }

    const order = await db.order.findUnique({
      where: { txRef },
      include: { course: { select: { slug: true } } },
    });
    if (!order) {
      return NextResponse.json({ paid: false, status: 'not_found' }, { status: 404 });
    }
    if (order.status === 'paid') {
      return NextResponse.json({ success: true, paid: true, status: 'paid', courseSlug: order.course?.slug });
    }

    const verification = await verifyMelapaysPayment(txRef);
    if (!verification.paid) {
      return NextResponse.json({ success: false, paid: false, status: order.status });
    }

    const verifiedData = verification.raw?.data ?? verification.raw ?? {};
    const fulfilled = await fulfillPaidOrder({
      txRef,
      provider: 'melapays',
      providerRef: verification.melaReference || txRef,
      rawPayload: verification.raw,
      paidAmount: verifiedData.amount,
      paidCurrency: verifiedData.currency,
    });

    return NextResponse.json({
      success: !fulfilled?.flagged,
      paid: !fulfilled?.flagged,
      status: fulfilled?.flagged ? 'review' : 'paid',
      courseSlug: fulfilled?.courseSlug || order.course?.slug,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Payment confirmation failed' }, { status: 500 });
  }
}
