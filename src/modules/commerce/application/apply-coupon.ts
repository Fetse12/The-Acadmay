import { db } from '@/lib/db';
import { ValidationError, NotFoundError } from '@/lib/errors';

export async function applyCoupon(code: string, priceMinor: number) {
  const coupon = await db.coupon.findUnique({
    where: { code: code.trim().toUpperCase() },
  });

  if (!coupon) throw new NotFoundError('Coupon code not found');

  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    throw new ValidationError('Coupon has expired');
  }

  if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
    throw new ValidationError('Coupon usage limit reached');
  }

  let discountMinor = 0;
  if (coupon.type === 'percentage') {
    discountMinor = Math.round(priceMinor * (coupon.value / 100));
  } else {
    discountMinor = Math.min(coupon.value, priceMinor);
  }

  const finalAmountMinor = Math.max(0, priceMinor - discountMinor);

  return {
    valid: true,
    discountMinor,
    finalAmountMinor,
    couponId: coupon.id,
  };
}
