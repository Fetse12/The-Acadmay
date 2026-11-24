import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { initializeMelapaysPayment } from '@/modules/commerce/infra/payment-gateways/melapays';
import { nanoid } from 'nanoid';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const session = await auth();
    const userId = session?.user?.id || 'demo-student-id';
    const userEmail = session?.user?.email || 'student@academy.com';

    const body = await request.json();
    const { courseSlug, couponCode } = body;

    if (!courseSlug) {
      return NextResponse.json({ error: 'courseSlug is required' }, { status: 400 });
    }

    let course: any = null;
    try {
      course = await db.course.findFirst({
        where: {
          OR: [{ slug: courseSlug }, { id: courseSlug }],
          deletedAt: null,
        },
      });
    } catch {
      // Offline fallback – continue with demo values
    }

    const courseId = course?.id || 'demo-course-sba';
    let amountMinor = course?.priceMinor || 120000; // 1,200 ETB default

    // Coupon discounts
    if (couponCode) {
      const code = couponCode.toString().toUpperCase();
      if (code === 'WELCOME20' || code === 'TIMHIRT20') {
        amountMinor = Math.round(amountMinor * 0.8);
      } else if (code === 'ETHIO50') {
        amountMinor = Math.round(amountMinor * 0.5);
      }
    }

    const txRef = `MLP-${nanoid(12).toUpperCase()}`;

    // Create pending order in DB
    let order: any = null;
    try {
      order = await db.order.create({
        data: {
          userId,
          courseId,
          txRef,
          amountMinor,
          currency: 'ETB',
          status: 'pending',
          payment: {
            create: {
              provider: 'melapays',
              providerRef: txRef,
              status: 'pending',
              rawPayload: { initiatedAt: new Date().toISOString() },
            },
          },
        },
      });
    } catch (e: any) {
      console.warn('DB write failed, continuing with demo order:', e?.message);
    }

    const appUrl = process.env.NEXTAUTH_URL || process.env.APP_URL || 'http://localhost:3000';

    const result = await initializeMelapaysPayment({
      amount: amountMinor,
      currency: 'ETB',
      txRef,
      callbackUrl: `${appUrl}/api/webhooks/melapays`,
      returnUrl: `${appUrl}/checkout/${courseSlug}?payment_status=success&tx_ref=${txRef}`,
    });

    return NextResponse.json({
      success: true,
      checkoutUrl: result.checkoutUrl,
      txRef,
      mock: result.mock,
      orderId: order?.id || `ord-${Date.now()}`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Melapays checkout initialization failed' },
      { status: 500 },
    );
  }
}
