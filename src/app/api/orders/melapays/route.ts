import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { initializeMelapaysPayment } from '@/modules/commerce/infra/payment-gateways/melapays';
import { nanoid } from 'nanoid';
import { z } from 'zod';
import { rateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

const checkoutSchema = z.object({
  courseSlug: z.string().min(1, 'courseSlug is required'),
  couponCode: z.string().optional(),
});

function resolveOrigin(request: Request): string {
  const fwdHost = request.headers.get('x-forwarded-host');
  const host = fwdHost || request.headers.get('host');
  const proto =
    request.headers.get('x-forwarded-proto') ||
    (host && host.includes('localhost') ? 'http' : 'https');

  if (host) return `${proto}://${host}`;
  return process.env.NEXTAUTH_URL || process.env.APP_URL || 'http://localhost:3000';
}

export async function POST(request: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser?.id) {
      return NextResponse.json(
        { error: 'Please sign in before proceeding to payment.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid input' }, { status: 400 });
    }
    const { courseSlug, couponCode } = parsed.data;

    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || currentUser.id;
    const rl = rateLimit({ key: `checkout:${ip}`, limit: 10, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Too many checkout attempts. Please wait a moment.' },
        { status: 429, headers: { 'Retry-After': Math.ceil((rl.resetAt - Date.now()) / 1000).toString() } }
      );
    }

    // Ensure real user row exists in Postgres (supports demo users too)
    let dbUser = await db.user.findUnique({ where: { id: currentUser.id } });
    if (!dbUser && currentUser.email) {
      dbUser = await db.user.findUnique({ where: { email: currentUser.email } });
    }
    if (!dbUser) {
      dbUser = await db.user.create({
        data: {
          id: currentUser.id,
          email: currentUser.email || `${currentUser.id}@academy.com`,
          name: currentUser.name || 'Student',
          role: 'student',
          status: 'active',
        },
      });
    }

    // Look up course in Postgres
    const course = await db.course.findFirst({
      where: {
        OR: [{ slug: courseSlug }, { id: courseSlug }],
        deletedAt: null,
      },
    });

    if (!course) {
      return NextResponse.json(
        { error: 'Course record was not found in database. Please refresh and try again.' },
        { status: 404 }
      );
    }

    let amountMinor = course.priceMinor || 120000;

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

    // Persist pending order + payment in database
    const order = await db.order.create({
      data: {
        userId: dbUser.id,
        courseId: course.id,
        txRef,
        amountMinor,
        currency: course.currency || 'ETB',
        status: 'pending',
        payment: {
          create: {
            provider: 'melapays',
            providerRef: txRef,
            status: 'pending',
            rawPayload: {
              initiatedAt: new Date().toISOString(),
              courseSlug: course.slug,
              userEmail: dbUser.email,
            },
          },
        },
      },
    });

    const appUrl = resolveOrigin(request);

    const result = await initializeMelapaysPayment({
      amount: amountMinor,
      currency: course.currency || 'ETB',
      txRef,
      callbackUrl: `${appUrl}/api/webhooks/melapays`,
      returnUrl: `${appUrl}/checkout/${course.slug}?payment_status=success&tx_ref=${txRef}`,
      baseUrl: appUrl,
    });

    return NextResponse.json({
      success: true,
      checkoutUrl: result.checkoutUrl,
      txRef,
      mock: result.mock,
      orderId: order.id,
    });
  } catch (error: any) {
    console.error('Melapays checkout error:', error);
    return NextResponse.json(
      { error: error.message || 'Melapays checkout initialization failed' },
      { status: 500 }
    );
  }
}
