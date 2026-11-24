'use server';
import { db } from '@/lib/db';
import { ForbiddenError, NotFoundError, AppError } from '@/lib/errors';
import { auth } from '@/lib/auth';
import { nanoid } from 'nanoid';

export async function createOrder(courseId: string, couponCode?: string) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  const course = await db.course.findFirst({
    where: { id: courseId, status: 'published', deletedAt: null },
  });
  if (!course) throw new NotFoundError('Course not found');

  if (course.priceMinor === 0) {
    throw new AppError('VALIDATION_ERROR', 'This course is free - enroll directly', 400);
  }

  let discountMinor = 0;
  let couponId: string | undefined;

  if (couponCode) {
    const coupon = await db.coupon.findUnique({ where: { code: couponCode.toUpperCase() } });
    if (coupon) {
      const now = new Date();
      if (!coupon.expiresAt || coupon.expiresAt > now) {
        if (!coupon.maxUses || coupon.usedCount < coupon.maxUses) {
          couponId = coupon.id;
          if (coupon.type === 'percentage') {
            discountMinor = Math.round(course.priceMinor * (coupon.value / 100));
          } else {
            discountMinor = Math.min(coupon.value, course.priceMinor);
          }
        }
      }
    }
  }

  const amountMinor = course.priceMinor - discountMinor;
  const txRef = `ORD-${nanoid(16).toUpperCase()}`;

  const order = await db.order.create({
    data: {
      userId: session.user.id,
      courseId,
      txRef,
      amountMinor,
      currency: course.currency,
      couponId,
      discountMinor,
      status: 'pending',
    },
  });

  if (couponId) {
    await db.coupon.update({
      where: { id: couponId },
      data: { usedCount: { increment: 1 } },
    });
  }

  return { order, txRef, amountMinor };
}
