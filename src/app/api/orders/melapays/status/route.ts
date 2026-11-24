import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import {
  verifyMelapaysPayment,
  fulfillPaidOrder,
} from '@/modules/commerce/infra/payment-gateways/melapays';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const txRef = searchParams.get('txRef');

    if (!txRef) {
      return NextResponse.json({ error: 'txRef is required' }, { status: 400 });
    }

    const order = await db.order.findUnique({
      where: { txRef },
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

    if (!order) {
      return NextResponse.json({ paid: false, status: 'not_found' }, { status: 404 });
    }

    // 1. If already marked paid by webhook, ensure enrollment exists and return paid
    if (order.status === 'paid') {
      const fulfilled = await fulfillPaidOrder({ txRef });
      return NextResponse.json({
        paid: true,
        status: 'paid',
        txRef,
        courseSlug: fulfilled?.courseSlug || order.course?.slug,
        firstLessonId: fulfilled?.firstLessonId || 'lesson-1',
      });
    }

    // 2. Actively query Melapays verify API
    const verification = await verifyMelapaysPayment(txRef);

    if (verification.paid) {
      const fulfilled = await fulfillPaidOrder({
        txRef,
        provider: 'melapays',
        providerRef: verification.melaReference || txRef,
        rawPayload: verification.raw,
      });

      return NextResponse.json({
        paid: true,
        status: 'paid',
        txRef,
        courseSlug: fulfilled?.courseSlug || order.course?.slug,
        firstLessonId: fulfilled?.firstLessonId || 'lesson-1',
      });
    }

    return NextResponse.json({
      paid: false,
      status: verification.status || order.status,
      txRef,
    });
  } catch (error: any) {
    console.error('Melapays status check error:', error);
    return NextResponse.json(
      { error: error.message || 'Status check failed', paid: false },
      { status: 500 }
    );
  }
}
