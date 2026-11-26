const REUSE_WINDOW_MS = 30 * 60 * 1000;

export type CheckoutEnrollmentStatus = 'active' | 'completed' | 'revoked' | null;

export type CheckoutPendingOrder = {
  id: string;
  txRef: string;
  amountMinor: number;
  createdAt: Date;
};

export type CheckoutCoupon = {
  id: string;
  type: 'percentage' | 'fixed' | 'percent';
  value: number;
  maxUses: number | null;
  usedCount: number;
  expiresAt: Date | null;
  startsAt?: Date | null;
};

export type CheckoutPlan =
  | { kind: 'error'; status: number; message: string }
  | { kind: 'reuse'; order: CheckoutPendingOrder }
  | { kind: 'coupon_enroll'; couponId: string; discountMinor: number }
  | { kind: 'create'; amountMinor: number; discountMinor: number; couponId?: string; expireIds: string[] };

/** One pending checkout per student and course. Reuse it for 30 minutes, then expire it. */
export function planCheckout(input: {
  coursePublished: boolean;
  priceMinor: number;
  emailVerified: boolean;
  enrollmentStatus: CheckoutEnrollmentStatus;
  pendingOrders: CheckoutPendingOrder[];
  coupon?: CheckoutCoupon | null;
  now?: Date;
}): CheckoutPlan {
  if (!input.coursePublished) {
    return { kind: 'error', status: 404, message: 'Course not found' };
  }
  if (!input.emailVerified) {
    return { kind: 'error', status: 403, message: 'Verify your email before buying or enrolling' };
  }
  if (input.enrollmentStatus === 'active' || input.enrollmentStatus === 'completed') {
    return { kind: 'error', status: 409, message: 'You already have access to this course' };
  }
  if (input.priceMinor < 0) {
    return { kind: 'error', status: 400, message: 'Course price is invalid' };
  }
  if (input.priceMinor === 0 && !input.coupon) {
    return { kind: 'error', status: 400, message: 'This course is free. Enroll directly.' };
  }

  const now = input.now ?? new Date();
  let discountMinor = 0;
  let couponId: string | undefined;
  if (input.coupon) {
    if (input.coupon.startsAt && input.coupon.startsAt > now) {
      return { kind: 'error', status: 400, message: 'Coupon is not active yet' };
    }
    if (input.coupon.expiresAt && input.coupon.expiresAt <= now) {
      return { kind: 'error', status: 400, message: 'Coupon has expired' };
    }
    if (input.coupon.maxUses != null && input.coupon.usedCount >= input.coupon.maxUses) {
      return { kind: 'error', status: 409, message: 'Coupon usage limit reached' };
    }
    const priced = couponDiscount(input.priceMinor, input.coupon.type, input.coupon.value);
    discountMinor = priced.discountMinor;
    couponId = input.coupon.id;
    if (priced.amountDue === 0) {
      return { kind: 'coupon_enroll', couponId: input.coupon.id, discountMinor };
    }
  }

  const newest = [...input.pendingOrders].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
  if (newest && pendingOrderDecision(newest.createdAt, now) === 'reuse') {
    return { kind: 'reuse', order: newest };
  }

  return {
    kind: 'create',
    amountMinor: input.priceMinor - discountMinor,
    discountMinor,
    couponId,
    expireIds: input.pendingOrders.map((order) => order.id),
  };
}

export function couponDiscount(priceMinor: number, type: 'percentage' | 'fixed' | 'percent', value: number): { discountMinor: number; amountDue: number } {
  const normalized = type === 'fixed' ? 'fixed' : 'percent';
  const raw = normalized === 'percent' ? Math.floor((priceMinor * value) / 100) : value;
  const discountMinor = Math.min(Math.max(raw, 0), priceMinor);
  return { discountMinor, amountDue: priceMinor - discountMinor };
}

export function pendingOrderDecision(createdAt: Date, now = new Date()): 'reuse' | 'expire' {
  return now.getTime() - createdAt.getTime() < REUSE_WINDOW_MS ? 'reuse' : 'expire';
}

/**
 * Gateway amounts may arrive in minor units or major units (birr).
 * Missing amount is unknown, not a match. A present amount that is neither form is a mismatch.
 */
export function paymentAmountDecision(input: {
  orderAmountMinor: number;
  orderCurrency: string;
  paidAmount?: number | string | null;
  paidCurrency?: string | null;
}): 'match' | 'mismatch' | 'unknown' {
  const currency = input.paidCurrency?.trim();
  if (currency && currency.toUpperCase() !== input.orderCurrency.toUpperCase()) return 'mismatch';
  if (input.paidAmount == null || input.paidAmount === '') return 'unknown';
  const paid = Number(input.paidAmount);
  if (!Number.isFinite(paid)) return 'mismatch';
  if (paid === input.orderAmountMinor) return 'match';
  if (Math.round(paid * 100) === input.orderAmountMinor) return 'match';
  return 'mismatch';
}
